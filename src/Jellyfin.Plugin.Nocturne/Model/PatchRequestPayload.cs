using System.Text.Json.Serialization;

namespace Jellyfin.Plugin.Nocturne.Model;

/// <summary>Payload File Transformation hands to our callback.</summary>
public class PatchRequestPayload
{
    [JsonPropertyName("contents")]
    public string? Contents { get; set; }
}
