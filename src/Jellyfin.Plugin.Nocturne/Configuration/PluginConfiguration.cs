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

    /// <summary>Gets or sets a value indicating whether trailers start (muted) in the hero after a few seconds.</summary>
    public bool HeroTrailers { get; set; } = true;

    /// <summary>Gets or sets a value indicating whether YouTube trailers may be used when there is no local trailer.</summary>
    public bool HeroYouTubeTrailers { get; set; } = true;

    /// <summary>Gets or sets a value indicating whether the "Continue watching" row (landscape, with progress) is shown.</summary>
    public bool ContinueEnabled { get; set; } = true;

    /// <summary>Gets or sets a value indicating whether the Top 10 row is shown.</summary>
    public bool Top10Enabled { get; set; } = true;

    /// <summary>Gets or sets what the Top 10 ranks: latest or rating.</summary>
    public string Top10Source { get; set; } = "latest";

    /// <summary>Gets or sets the item types in the Top 10 (comma separated).</summary>
    public string Top10ItemTypes { get; set; } = "Movie,Series";

    /// <summary>Gets or sets a value indicating whether the redesigned details page (big buttons, season tabs, episode list) is used.</summary>
    public bool DetailsEnabled { get; set; } = true;

    /// <summary>Gets or sets a value indicating whether the login page shows rotating backdrops from the library (visible before sign-in).</summary>
    public bool LoginBackdrops { get; set; } = true;

    /// <summary>Gets or sets a value indicating whether the navigation rail / bottom bar is shown.</summary>
    public bool NavEnabled { get; set; } = true;

    /// <summary>Gets or sets a value indicating whether the "My Media" row is hidden (the libraries are in the navigation).</summary>
    public bool HideMyMedia { get; set; } = true;

    /// <summary>Gets or sets a value indicating whether hero trailers also play on phones and small screens.</summary>
    public bool HeroTrailersMobile { get; set; }

    /// <summary>Gets or sets a value indicating whether the sleep timer button is shown in the player.</summary>
    public bool SleepTimerEnabled { get; set; } = true;

    /// <summary>Gets or sets a value indicating whether videos continue as sound only when a phone's screen is locked (experimental).</summary>
    public bool BackgroundAudio { get; set; }

    /// <summary>Gets or sets a value indicating whether the cinema player layout (title on top, big controls in the middle, labelled buttons) is used.</summary>
    public bool PlayerCinema { get; set; } = true;

    /// <summary>Gets or sets the default player layout on computers: cinema or classic. Phones and tablets always use the cinema layout.</summary>
    public string PlayerLayoutDesktop { get; set; } = "cinema";

    /// <summary>Gets or sets a value indicating whether double-tapping the left/right side of the video skips back/forward on touch screens.</summary>
    public bool DoubleTapSeek { get; set; } = true;

    /// <summary>Gets or sets a value indicating whether the thumbs rating (not for me / like / love) is shown in the player and on details pages.</summary>
    public bool RatingsEnabled { get; set; } = true;

    /// <summary>Gets or sets a value indicating whether intro/credits markers are fetched from theintrodb.org.</summary>
    public bool IntroDbEnabled { get; set; } = true;

    /// <summary>Gets or sets an optional TheIntroDB API key (higher rate limits).</summary>
    public string IntroDbApiKey { get; set; } = string.Empty;

    /// <summary>Gets or sets a value indicating whether intro segments are imported.</summary>
    public bool IntroDbIntro { get; set; } = true;

    /// <summary>Gets or sets a value indicating whether recap segments are imported.</summary>
    public bool IntroDbRecap { get; set; } = true;

    /// <summary>Gets or sets a value indicating whether credits segments are imported.</summary>
    public bool IntroDbCredits { get; set; } = true;

    /// <summary>Gets or sets a value indicating whether preview segments are imported.</summary>
    public bool IntroDbPreview { get; set; } = true;

    /// <summary>Gets or sets the accent color (#rrggbb).</summary>
    public string AccentColor { get; set; } = "#8d7dff";
}
