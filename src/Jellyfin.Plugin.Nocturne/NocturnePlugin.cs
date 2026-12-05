using Jellyfin.Plugin.Nocturne.Configuration;
using MediaBrowser.Common.Configuration;
using MediaBrowser.Common.Plugins;
using MediaBrowser.Model.Plugins;
using MediaBrowser.Model.Serialization;

namespace Jellyfin.Plugin.Nocturne;

/// <summary>
/// Nocturne – a cinematic theme for the Jellyfin web client.
/// </summary>
public class NocturnePlugin : BasePlugin<PluginConfiguration>, IHasWebPages
{
    public NocturnePlugin(IApplicationPaths applicationPaths, IXmlSerializer xmlSerializer)
        : base(applicationPaths, xmlSerializer)
    {
        Instance = this;
    }

    public static NocturnePlugin? Instance { get; private set; }

    public override string Name => "Nocturne Theme";

    public override string Description => "A cinematic theme for the Jellyfin web client: navigation rail, hero spotlight and a dark, modern look.";

    public override Guid Id => Guid.Parse("09a337a9-3962-401b-af8f-0d485b1146e7");

    /// <summary>Gets the version string used for cache busting the web assets.</summary>
    public static string AssetVersion => typeof(NocturnePlugin).Assembly.GetName().Version?.ToString() ?? "1";

    public IEnumerable<PluginPageInfo> GetPages()
    {
        yield return new PluginPageInfo
        {
            Name = "Nocturne",
            DisplayName = "Nocturne Theme",
            EmbeddedResourcePath = "Nocturne.config.html",
            EnableInMainMenu = true,
            MenuIcon = "palette"
        };
    }
}
