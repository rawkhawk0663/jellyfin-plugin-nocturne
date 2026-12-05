using MediaBrowser.Model.Plugins;

namespace Jellyfin.Plugin.Nocturne.Configuration;

public class PluginConfiguration : BasePluginConfiguration
{
    /// <summary>Gets or sets a value indicating whether the theme is injected into the web client at all.</summary>
    public bool Enabled { get; set; } = true;

    /// <summary>Gets or sets a value indicating whether the hero spotlight is shown on the home page.</summary>
    public bool HeroEnabled { get; set; } = true;

    /// <summary>Gets or sets where hero items come from: random, latest, favorites or collection.</summary>
    public string HeroSource { get; set; } = "random";

    /// <summary>Gets or sets the collection name used when <see cref="HeroSource"/> is "collection".</summary>
    public string HeroCollectionName { get; set; } = string.Empty;

    /// <summary>Gets or sets the item types shown in the hero (comma separated).</summary>
    public string HeroItemTypes { get; set; } = "Movie,Series";

    /// <summary>Gets or sets how many items the hero rotates through.</summary>
    public int HeroMaxItems { get; set; } = 8;

    /// <summary>Gets or sets the seconds per slide.</summary>
    public int HeroInterval { get; set; } = 9;

    /// <summary>Gets or sets a value indicating whether watched items are left out of the hero.</summary>
    public bool HeroHideWatched { get; set; }

    /// <summary>Gets or sets a value indicating whether the navigation rail / bottom bar is shown.</summary>
    public bool NavEnabled { get; set; } = true;

    /// <summary>Gets or sets a value indicating whether the "My Media" row is hidden (the libraries are in the navigation).</summary>
    public bool HideMyMedia { get; set; } = true;

    /// <summary>Gets or sets the accent color (#rrggbb).</summary>
    public string AccentColor { get; set; } = "#8d7dff";
}
