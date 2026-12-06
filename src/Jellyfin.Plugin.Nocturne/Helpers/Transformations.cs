using Jellyfin.Plugin.Nocturne.Model;

namespace Jellyfin.Plugin.Nocturne.Helpers;

/// <summary>Callbacks invoked by the File Transformation plugin.</summary>
public static class Transformations
{
    private const string Marker = "<!-- nocturne-theme -->";

    /// <summary>Adds the theme's stylesheet and script to the web client's index.html.</summary>
    public static string IndexHtml(PatchRequestPayload payload)
    {
        string contents = payload.Contents ?? string.Empty;

        if (NocturnePlugin.Instance?.Configuration.Enabled != true || contents.Contains(Marker, StringComparison.Ordinal))
        {
            return contents;
        }

        string v = Uri.EscapeDataString(NocturnePlugin.AssetVersion);

        // Paths are relative to /web/ so servers running under a base URL keep working.
        string tags = $"{Marker}<link rel=\"stylesheet\" href=\"../Nocturne/nocturne-icons.css?v={v}\" />"
            + $"<link rel=\"stylesheet\" href=\"../Nocturne/nocturne.css?v={v}\" />"
            + $"<script defer src=\"../Nocturne/nocturne.js?v={v}\"></script>";

        int idx = contents.LastIndexOf("</head>", StringComparison.OrdinalIgnoreCase);
        return idx < 0 ? contents : contents.Insert(idx, tags);
    }
}
