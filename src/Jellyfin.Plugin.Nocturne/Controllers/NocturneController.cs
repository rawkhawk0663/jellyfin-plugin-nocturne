using System.Collections.Concurrent;
using System.Reflection;
using System.Text;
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
            c.HeroEnabled,
            c.HeroSource,
            c.HeroCollectionName,
            c.HeroItemTypes,
            c.HeroMaxItems,
            c.HeroInterval,
            c.HeroHideWatched,
            c.NavEnabled,
            c.HideMyMedia,
            c.AccentColor
        });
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
        Response.Headers.CacheControl = "public, max-age=86400";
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
