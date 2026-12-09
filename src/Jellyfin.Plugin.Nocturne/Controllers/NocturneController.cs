using System.Collections.Concurrent;
using System.Reflection;
using System.Text;
using Jellyfin.Data.Enums;
using Jellyfin.Database.Implementations.Enums;
using MediaBrowser.Controller.Dto;
using MediaBrowser.Controller.Entities;
using MediaBrowser.Controller.Library;
using MediaBrowser.Model.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Jellyfin.Plugin.Nocturne.Controllers;

/// <summary>
/// Serves the theme's web assets (embedded in this assembly) and its client configuration.
/// These endpoints are public on purpose: the files are loaded by index.html before anyone signs in.
/// </summary>
[ApiController]
[Route("Nocturne")]
public class NocturneController : ControllerBase
{
    private static readonly object TopLock = new();
    private static (DateTime At, string Key, string[] Ids) _topCache = (DateTime.MinValue, string.Empty, Array.Empty<string>());

    private readonly ILibraryManager _libraryManager;
    private readonly IUserManager _userManager;
    private readonly IUserDataManager _userDataManager;

    /// <summary>Initializes a new instance of the <see cref="NocturneController"/> class.</summary>
    /// <param name="libraryManager">The library manager.</param>
    /// <param name="userManager">The user manager.</param>
    /// <param name="userDataManager">The user data manager.</param>
    public NocturneController(ILibraryManager libraryManager, IUserManager userManager, IUserDataManager userDataManager)
    {
        _libraryManager = libraryManager;
        _userManager = userManager;
        _userDataManager = userDataManager;
    }

    private const string ResourcePrefix = "Nocturne.Web/";

    private static readonly ConcurrentDictionary<string, byte[]> Cache = new();

    private static readonly Lazy<Dictionary<string, string>> Resources = new(() =>
        typeof(NocturnePlugin).Assembly.GetManifestResourceNames()
            .Where(n => n.StartsWith(ResourcePrefix, StringComparison.Ordinal))
            .ToDictionary(n => n[ResourcePrefix.Length..].Replace('\\', '/'), n => n, StringComparer.OrdinalIgnoreCase));

    /// <summary>Gets the settings the web client needs.</summary>
    [HttpGet("Config")]
    [Produces("application/json")]
    public ActionResult<object> GetConfig()
    {
        var c = NocturnePlugin.Instance?.Configuration;
        if (c is null)
        {
            return NotFound();
        }

        Response.Headers.CacheControl = "no-store";
        return Ok(new
        {
            Version = NocturnePlugin.AssetVersion,
            c.HeroEnabled,
            c.HeroSource,
            c.HeroCollectionName,
            c.HeroItemTypes,
            c.HeroMaxItems,
            c.HeroInterval,
            c.HeroHideWatched,
            c.HeroTrailers,
            c.HeroYouTubeTrailers,
            c.ContinueEnabled,
            c.Top10Enabled,
            c.Top10Source,
            c.Top10ItemTypes,
            c.DetailsEnabled,
            c.LoginBackdrops,
            c.HeroTrailersMobile,
            c.SleepTimerEnabled,
            c.BackgroundAudio,
            c.PlayerCinema,
            c.PlayerLayoutDesktop,
            c.DoubleTapSeek,
            c.RatingsEnabled,
            c.NavEnabled,
            c.HideMyMedia,
            c.AccentColor
        });
    }

    /// <summary>
    /// Gets a few random backdrops for the login page (only when enabled in the settings).
    /// Returns image ids only – the images themselves are public in Jellyfin anyway.
    /// </summary>
    [HttpGet("LoginBackdrops")]
    [Produces("application/json")]
    public ActionResult<object> GetLoginBackdrops()
    {
        var c = NocturnePlugin.Instance?.Configuration;
        Response.Headers.CacheControl = "no-store";
        if (c is null || !c.Enabled || !c.LoginBackdrops)
        {
            return Ok(Array.Empty<object>());
        }

        var items = _libraryManager.GetItemList(new InternalItemsQuery
        {
            IncludeItemTypes = new[] { BaseItemKind.Movie, BaseItemKind.Series },
            Recursive = true,
            ImageTypes = new[] { ImageType.Backdrop },
            OrderBy = new[] { (ItemSortBy.Random, SortOrder.Ascending) },
            Limit = 12,
            DtoOptions = new DtoOptions(false)
        });

        return Ok(items
            .Select(i => new { Id = i.Id.ToString("N"), Tag = i.GetImageInfo(ImageType.Backdrop, 0)?.DateModified.Ticks.ToString(System.Globalization.CultureInfo.InvariantCulture) })
            .ToArray());
    }

    /// <summary>
    /// Gets the ids of the most watched movies / series across all users (play counts summed up,
    /// episodes count for their series). The client loads the items itself, so library access rules still apply.
    /// </summary>
    /// <param name="types">Movie, Series or both (comma separated).</param>
    [HttpGet("TopPlayed")]
    [Authorize]
    [Produces("application/json")]
    public ActionResult<string[]> GetTopPlayed([FromQuery] string? types)
    {
        bool movies = types is null || types.Contains("Movie", StringComparison.OrdinalIgnoreCase);
        bool series = types is null || types.Contains("Series", StringComparison.OrdinalIgnoreCase);
        string key = $"{movies}{series}";

        lock (TopLock)
        {
            if (_topCache.Key == key && DateTime.UtcNow - _topCache.At < TimeSpan.FromMinutes(10))
            {
                return Ok(_topCache.Ids);
            }
        }

        var kinds = new List<BaseItemKind>();
        if (movies)
        {
            kinds.Add(BaseItemKind.Movie);
        }

        if (series)
        {
            kinds.Add(BaseItemKind.Episode);
        }

        var items = _libraryManager.GetItemList(new InternalItemsQuery
        {
            IncludeItemTypes = kinds.ToArray(),
            Recursive = true,
            DtoOptions = new DtoOptions(false)
        });

        var score = new Dictionary<Guid, (int Plays, DateTime Last)>();
        foreach (var user in _userManager.GetUsers())
        {
            foreach (var item in items)
            {
                var data = _userDataManager.GetUserData(user, item);
                if (data is null || (data.PlayCount <= 0 && !data.Played))
                {
                    continue;
                }

                Guid target = item is MediaBrowser.Controller.Entities.TV.Episode ep ? ep.SeriesId : item.Id;
                if (target == Guid.Empty)
                {
                    continue;
                }

                score.TryGetValue(target, out var cur);
                var last = data.LastPlayedDate ?? DateTime.MinValue;
                score[target] = (cur.Plays + Math.Max(1, data.PlayCount), last > cur.Last ? last : cur.Last);
            }
        }

        string[] ids = score
            .OrderByDescending(kv => kv.Value.Plays)
            .ThenByDescending(kv => kv.Value.Last)
            .Take(30)
            .Select(kv => kv.Key.ToString("N"))
            .ToArray();

        lock (TopLock)
        {
            _topCache = (DateTime.UtcNow, key, ids);
        }

        return Ok(ids);
    }

    /// <summary>
    /// Gets how all users rated an item with Jellyfin's own per-user rating (0–10):
    /// below 6.5 counts as "not for me", up to 9.5 as "like", above as "love".
    /// Only the counts leave the server, never who rated what.
    /// </summary>
    /// <param name="itemId">The item id.</param>
    [HttpGet("Ratings/{itemId}")]
    [Authorize]
    [Produces("application/json")]
    public ActionResult<object> GetRatings([FromRoute] Guid itemId)
    {
        var item = _libraryManager.GetItemById(itemId);
        if (item is null)
        {
            return NotFound();
        }

        int down = 0, up = 0, love = 0;
        foreach (var user in _userManager.GetUsers())
        {
            var rating = _userDataManager.GetUserData(user, item)?.Rating;
            if (rating is null)
            {
                continue;
            }

            if (rating < 6.5)
            {
                down++;
            }
            else if (rating < 9.5)
            {
                up++;
            }
            else
            {
                love++;
            }
        }

        Response.Headers.CacheControl = "no-store";
        return Ok(new { Down = down, Up = up, Love = love, Total = down + up + love });
    }

    /// <summary>Gets an embedded asset (css, js, fonts).</summary>
    [HttpGet("{**path}")]
    public ActionResult GetAsset([FromRoute] string path)
    {
        if (string.IsNullOrEmpty(path) || path.Contains("..", StringComparison.Ordinal)
            || !Resources.Value.TryGetValue(path, out string? resourceName))
        {
            return NotFound();
        }

        byte[] bytes = Cache.GetOrAdd(resourceName, Load);
        // Addresses carry ?v=<version>, so a file never changes under the same address
        Response.Headers.CacheControl = Request.Query.ContainsKey("v")
            ? "public, max-age=31536000, immutable"
            : "public, max-age=86400";
        return File(bytes, ContentType(path));
    }

    private static byte[] Load(string resourceName)
    {
        using Stream stream = Assembly.GetExecutingAssembly().GetManifestResourceStream(resourceName)!;
        using var ms = new MemoryStream();
        stream.CopyTo(ms);
        byte[] bytes = ms.ToArray();

        if (resourceName.EndsWith(".js", StringComparison.OrdinalIgnoreCase))
        {
            string text = Encoding.UTF8.GetString(bytes).Replace("__NOCTURNE_VERSION__", NocturnePlugin.AssetVersion, StringComparison.Ordinal);
            bytes = Encoding.UTF8.GetBytes(text);
        }

        return bytes;
    }

    private static string ContentType(string path) => Path.GetExtension(path).ToLowerInvariant() switch
    {
        ".css" => "text/css; charset=utf-8",
        ".js" => "text/javascript; charset=utf-8",
        ".woff2" => "font/woff2",
        ".svg" => "image/svg+xml",
        ".png" => "image/png",
        _ => "application/octet-stream"
    };
}
