#!/usr/bin/env bash
set -euo pipefail

# CI and publish both build explicitly before packing.
tarball=$(npm pack --ignore-scripts --silent)
mv "$tarball" package.tgz
tar -tzf package.tgz | LC_ALL=C sort | diff -u test/package/files.txt -
