#!/usr/bin/env bash
# Builds the Nocturne plugin and packs it as a zip that can be dropped into Jellyfin's plugin folder.
# Usage: ./build.sh [version]     (needs the .NET 10 SDK; DOTNET=/path/to/dotnet to override)
set -euo pipefail

VERSION="${1:-1.0.0.0}"
ROOT="$(cd "$(dirname "$0")" && pwd)"
DOTNET="${DOTNET:-dotnet}"
OUT="$ROOT/dist"
STAGE="$OUT/stage"

rm -rf "$STAGE"
mkdir -p "$STAGE"

export DOTNET_CLI_TELEMETRY_OPTOUT=1 DOTNET_NOLOGO=1
"$DOTNET" build "$ROOT/src/Jellyfin.Plugin.Nocturne/Jellyfin.Plugin.Nocturne.csproj" \
    -c Release -o "$OUT/bin" \
    -p:Version="$VERSION" -p:AssemblyVersion="$VERSION" -p:FileVersion="$VERSION"

cp "$OUT/bin/Jellyfin.Plugin.Nocturne.dll" "$STAGE/"

cat > "$STAGE/meta.json" <<EOF
{
  "category": "General",
  "changelog": "",
  "description": "Kinoreifes Theme für den Jellyfin-Webclient: Navigationsleiste, Hero-Bereich und ein dunkler, moderner Look. Benötigt File Transformation.",
  "guid": "09a337a9-3962-401b-af8f-0d485b1146e7",
  "name": "Nocturne Theme",
  "overview": "Kinoreifes Theme für Jellyfin 12",
  "owner": "${OWNER:-rawkhawk0663}",
  "targetAbi": "12.0.0.0",
  "timestamp": "$(date -u +%Y-%m-%dT%H:%M:%S.0000000Z)",
  "version": "$VERSION",
  "status": "Active",
  "autoUpdate": false,
  "assemblies": []
}
EOF

ZIP="$OUT/nocturne-theme_${VERSION}.zip"
rm -f "$ZIP"
(cd "$STAGE" && zip -q -X "$ZIP" Jellyfin.Plugin.Nocturne.dll meta.json)
rm -rf "$STAGE"

echo "Built $ZIP"
echo "md5: $(md5sum "$ZIP" | cut -d' ' -f1)"
