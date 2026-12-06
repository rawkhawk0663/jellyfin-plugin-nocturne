using System.Collections.Concurrent;
using System.Globalization;
using System.Net;
using System.Net.Http.Headers;
using System.Text.Json;
using Jellyfin.Database.Implementations.Enums;
using MediaBrowser.Controller.Entities;
using MediaBrowser.Controller.Entities.Movies;
using MediaBrowser.Controller.Entities.TV;
using MediaBrowser.Controller.Library;
using MediaBrowser.Controller.MediaSegments;
using MediaBrowser.Model;
using MediaBrowser.Model.Entities;
using MediaBrowser.Model.MediaSegments;
using Microsoft.Extensions.Logging;

namespace Jellyfin.Plugin.Nocturne.Segments;

/// <summary>
/// Fills Jellyfin's media segments (intro, recap, credits, preview) from the community database at theintrodb.org.
/// Jellyfin asks for segments during library scans and the "Media Segment Scan" task, not on play.
/// </summary>
public class IntroDbSegmentProvider : IMediaSegmentProvider
{
    private const string BaseUrl = "https://api.theintrodb.org/v4/media";

    // Anonymous rate limit is 30 requests per 10 seconds; stay well below it.
    private static readonly TimeSpan MinGap = TimeSpan.FromMilliseconds(400);
    private static readonly SemaphoreSlim Gate = new(1, 1);
    private static readonly ConcurrentDictionary<string, DateTime> Misses = new();
    private static DateTime _lastRequest = DateTime.MinValue;

    private readonly ILibraryManager _libraryManager;
    private readonly IHttpClientFactory _httpClientFactory;
    private readonly ILogger<IntroDbSegmentProvider> _logger;

    public IntroDbSegmentProvider(ILibraryManager libraryManager, IHttpClientFactory httpClientFactory, ILogger<IntroDbSegmentProvider> logger)
    {
        _libraryManager = libraryManager;
        _httpClientFactory = httpClientFactory;
        _logger = logger;
    }

    public string Name => "Nocturne (TheIntroDB)";

    private static Configuration.PluginConfiguration? Config => NocturnePlugin.Instance?.Configuration;

    public ValueTask<bool> Supports(BaseItem item)
        => ValueTask.FromResult(Config?.IntroDbEnabled == true && item is Episode or Movie);

    public Task CleanupExtractedData(Guid itemId, CancellationToken cancellationToken) => Task.CompletedTask;

    public async Task<IReadOnlyList<MediaSegmentDto>> GetMediaSegments(MediaSegmentGenerationRequest request, CancellationToken cancellationToken)
    {
        var config = Config;
        if (config is null || !config.IntroDbEnabled)
        {
            return Array.Empty<MediaSegmentDto>();
        }

        var item = _libraryManager.GetItemById(request.ItemId);
        var query = item is null ? null : BuildQuery(item);
        if (item is null || query is null)
        {
            return Array.Empty<MediaSegmentDto>();
        }

        if (Misses.TryGetValue(query, out var missedAt) && DateTime.UtcNow - missedAt < TimeSpan.FromHours(12))
        {
            return Array.Empty<MediaSegmentDto>();
        }

        JsonDocument? doc;
        try
        {
            doc = await FetchAsync(query, config.IntroDbApiKey, cancellationToken).ConfigureAwait(false);
        }
        catch (Exception e) when (e is HttpRequestException or TaskCanceledException or JsonException)
        {
            _logger.LogWarning("TheIntroDB lookup failed for {Name}: {Message}", item.Name, e.Message);
            return Array.Empty<MediaSegmentDto>();
        }

        if (doc is null)
        {
            Misses[query] = DateTime.UtcNow;
            return Array.Empty<MediaSegmentDto>();
        }

        using (doc)
        {
            var runTimeMs = item.RunTimeTicks is > 0 ? item.RunTimeTicks.Value / TimeSpan.TicksPerMillisecond : (long?)null;
            var segments = new List<MediaSegmentDto>();
            if (config.IntroDbIntro)
            {
                Add(doc.RootElement, "intro", MediaSegmentType.Intro, true);
            }

            if (config.IntroDbRecap)
            {
                Add(doc.RootElement, "recap", MediaSegmentType.Recap, true);
            }

            if (config.IntroDbCredits)
            {
                Add(doc.RootElement, "credits", MediaSegmentType.Outro, false);
            }

            if (config.IntroDbPreview)
            {
                Add(doc.RootElement, "preview", MediaSegmentType.Preview, false);
            }

            _logger.LogDebug("TheIntroDB: {Count} segments for {Name}", segments.Count, item.Name);
            return segments;

            void Add(JsonElement root, string key, MediaSegmentType type, bool needsEnd)
            {
                if (!root.TryGetProperty(key, out var list) || list.ValueKind != JsonValueKind.Array)
                {
                    return;
                }

                foreach (var s in list.EnumerateArray())
                {
                    long start = ReadMs(s, "start_ms") ?? 0;
                    long? end = ReadMs(s, "end_ms");
                    if (end is null or <= 0)
                    {
                        if (needsEnd || runTimeMs is null)
                        {
                            continue;
                        }

                        end = runTimeMs;
                    }

                    if (runTimeMs is not null)
                    {
                        end = Math.Min(end.Value, runTimeMs.Value);
                    }

                    if (end <= start)
                    {
                        continue;
                    }

                    segments.Add(new MediaSegmentDto
                    {
                        Id = Guid.NewGuid(),
                        ItemId = request.ItemId,
                        Type = type,
                        StartTicks = start * TimeSpan.TicksPerMillisecond,
                        EndTicks = end.Value * TimeSpan.TicksPerMillisecond,
                    });
                }
            }
        }
    }

    private static long? ReadMs(JsonElement s, string key)
        => s.TryGetProperty(key, out var v) && v.ValueKind == JsonValueKind.Number && v.TryGetInt64(out var n) ? n : null;

    /// <summary>Builds the query string, or null when the item can't be looked up.</summary>
    internal static string? BuildQuery(BaseItem item)
    {
        var args = new List<string>();
        if (item is Movie movie)
        {
            if (!AddId(args, movie))
            {
                return null;
            }
        }
        else if (item is Episode ep)
        {
            var series = ep.Series;
            if (series is null || ep.ParentIndexNumber is null || ep.IndexNumber is null)
            {
                return null;
            }

            var hasTvdb = AddId(args, series);
            if (args.Count == 0)
            {
                return null;
            }

            // Only TVDB lookups understand other episode orders (DVD, absolute, …); skip those without TVDB.
            var order = MapOrder(series.DisplayOrder);
            if (order == "?" || (order is not null && !hasTvdb))
            {
                return null;
            }

            args.Add("season=" + ep.ParentIndexNumber.Value.ToString(CultureInfo.InvariantCulture));
            args.Add("episode=" + ep.IndexNumber.Value.ToString(CultureInfo.InvariantCulture));
            if (order is not null)
            {
                args.Add("mapping=" + order);
            }

            if (hasTvdb && long.TryParse(ep.GetProviderId(MetadataProvider.Tvdb), out var tvdbEp) && tvdbEp > 0)
            {
                args.Add("tvdb_episode_id=" + tvdbEp.ToString(CultureInfo.InvariantCulture));
            }
        }
        else
        {
            return null;
        }

        if (item.RunTimeTicks is > 0)
        {
            args.Add("duration_ms=" + (item.RunTimeTicks.Value / TimeSpan.TicksPerMillisecond).ToString(CultureInfo.InvariantCulture));
        }

        return "?" + string.Join('&', args);
    }

    /// <returns>True when a TVDB id was used.</returns>
    private static bool AddId(List<string> args, BaseItem item)
    {
        if (int.TryParse(item.GetProviderId(MetadataProvider.Tvdb), out var tvdb) && tvdb > 0)
        {
            args.Add("tvdb_id=" + tvdb.ToString(CultureInfo.InvariantCulture));
            return true;
        }

        if (int.TryParse(item.GetProviderId(MetadataProvider.Tmdb), out var tmdb) && tmdb > 0)
        {
            args.Add("tmdb_id=" + tmdb.ToString(CultureInfo.InvariantCulture));
            return false;
        }

        var imdb = item.GetProviderId(MetadataProvider.Imdb);
        if (!string.IsNullOrWhiteSpace(imdb) && imdb.StartsWith("tt", StringComparison.Ordinal))
        {
            args.Add("imdb_id=" + Uri.EscapeDataString(imdb));
        }

        return false;
    }

    /// <returns>null for the default order, the API's name for others, "?" when unknown.</returns>
    private static string? MapOrder(string? displayOrder)
    {
        var key = (displayOrder ?? string.Empty).Replace(" ", string.Empty, StringComparison.Ordinal).ToLowerInvariant();
        return key switch
        {
            "" or "aired" or "airdate" or "default" or "official" => null,
            "dvd" => "dvd",
            "absolute" => "absolute",
            "alternate" => "alternate",
            "regional" => "regional",
            "altdvd" => "altdvd",
            _ => "?",
        };
    }

    private async Task<JsonDocument?> FetchAsync(string query, string? apiKey, CancellationToken ct)
    {
        await Gate.WaitAsync(ct).ConfigureAwait(false);
        try
        {
            var wait = _lastRequest + MinGap - DateTime.UtcNow;
            if (wait > TimeSpan.Zero)
            {
                await Task.Delay(wait, ct).ConfigureAwait(false);
            }

            for (var attempt = 0; attempt < 3; attempt++)
            {
                using var req = new HttpRequestMessage(HttpMethod.Get, BaseUrl + query);
                req.Headers.UserAgent.ParseAdd("Nocturne-Jellyfin/" + NocturnePlugin.AssetVersion);
                if (!string.IsNullOrWhiteSpace(apiKey))
                {
                    req.Headers.Authorization = new AuthenticationHeaderValue("Bearer", apiKey.Trim());
                }

                using var client = _httpClientFactory.CreateClient();
                client.Timeout = TimeSpan.FromSeconds(15);
                using var res = await client.SendAsync(req, ct).ConfigureAwait(false);
                _lastRequest = DateTime.UtcNow;

                if (res.StatusCode == HttpStatusCode.TooManyRequests)
                {
                    var retry = res.Headers.RetryAfter?.Delta ?? TimeSpan.FromSeconds(10);
                    await Task.Delay(retry > TimeSpan.FromSeconds(60) ? TimeSpan.FromSeconds(60) : retry, ct).ConfigureAwait(false);
                    continue;
                }

                if (res.StatusCode is HttpStatusCode.NotFound or HttpStatusCode.BadRequest)
                {
                    return null;
                }

                res.EnsureSuccessStatusCode();
                var stream = await res.Content.ReadAsStreamAsync(ct).ConfigureAwait(false);
                await using (stream.ConfigureAwait(false))
                {
                    return await JsonDocument.ParseAsync(stream, cancellationToken: ct).ConfigureAwait(false);
                }
            }

            throw new HttpRequestException("rate limited");
        }
        finally
        {
            Gate.Release();
        }
    }
}
