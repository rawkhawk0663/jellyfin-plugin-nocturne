#!/usr/bin/env python3
"""Adds (or replaces) one version of the plugin in manifest.json, newest first."""
import argparse
import json
from datetime import datetime, timezone

GUID = "09a337a9-3962-401b-af8f-0d485b1146e7"
TARGET_ABI = "12.0.0.0"


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--manifest", required=True)
    p.add_argument("--version", required=True)
    p.add_argument("--checksum", required=True)
    p.add_argument("--url", required=True)
    p.add_argument("--changelog", default="")
    a = p.parse_args()

    with open(a.manifest, encoding="utf-8") as f:
        manifest = json.load(f)

    plugin = next((x for x in manifest if x.get("guid") == GUID), None)
    if plugin is None:
        raise SystemExit(f"plugin {GUID} not found in {a.manifest}")

    entry = {
        "version": a.version,
        "changelog": a.changelog,
        "targetAbi": TARGET_ABI,
        "sourceUrl": a.url,
        "checksum": a.checksum,
        "timestamp": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
    }

    def key(v):
        return tuple(int(n) for n in v["version"].split("."))

    versions = [v for v in plugin.get("versions", []) if v.get("version") != a.version]
    versions.append(entry)
    plugin["versions"] = sorted(versions, key=key, reverse=True)

    with open(a.manifest, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2, ensure_ascii=False)
        f.write("\n")

    print(f"manifest: {a.version} added ({len(versions)} versions)")


if __name__ == "__main__":
    main()
