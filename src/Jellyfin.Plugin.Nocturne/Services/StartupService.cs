using System.Runtime.Loader;
using Jellyfin.Plugin.Nocturne.Helpers;
using MediaBrowser.Model.Tasks;
using Microsoft.Extensions.Logging;
using Newtonsoft.Json.Linq;

namespace Jellyfin.Plugin.Nocturne.Services;

/// <summary>
/// Registers the index.html transformation with the File Transformation plugin when the server starts.
/// </summary>
public class StartupService : IScheduledTask
{
    private static readonly Guid TransformationId = Guid.Parse("3d6ad002-eeff-47de-925d-3ad98c5b5daf");

    private readonly ILogger<StartupService> _logger;

    public StartupService(ILogger<StartupService> logger)
    {
        _logger = logger;
    }

    public string Name => "Nocturne Theme Startup";

    public string Key => "Jellyfin.Plugin.Nocturne.Startup";

    public string Description => "Registers the Nocturne theme with the File Transformation plugin.";

    public string Category => "Startup Services";

    public Task ExecuteAsync(IProgress<double> progress, CancellationToken cancellationToken)
    {
        var payload = new JObject
        {
            { "id", TransformationId.ToString() },
            { "fileNamePattern", "index.html" },
            { "callbackAssembly", GetType().Assembly.FullName },
            { "callbackClass", typeof(Transformations).FullName },
            { "callbackMethod", nameof(Transformations.IndexHtml) }
        };

        var fileTransformation = AssemblyLoadContext.All
            .SelectMany(c => c.Assemblies)
            .FirstOrDefault(a => a.FullName?.Contains(".FileTransformation", StringComparison.Ordinal) ?? false);

        var register = fileTransformation?
            .GetType("Jellyfin.Plugin.FileTransformation.PluginInterface")?
            .GetMethod("RegisterTransformation");

        if (register is null)
        {
            _logger.LogError("Nocturne: the 'File Transformation' plugin is not installed – the theme cannot be added to the web client.");
            return Task.CompletedTask;
        }

        register.Invoke(null, new object?[] { payload });
        _logger.LogInformation("Nocturne: theme registered with File Transformation (v{Version}).", NocturnePlugin.AssetVersion);
        return Task.CompletedTask;
    }

    public IEnumerable<TaskTriggerInfo> GetDefaultTriggers()
    {
        yield return new TaskTriggerInfo { Type = TaskTriggerInfoType.StartupTrigger };
    }
}
