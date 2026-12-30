#!/bin/zsh
set -eu
dir="dist/失重钟楼·牵引.app"
mkdir -p "$dir/Contents/MacOS" "$dir/Contents/Resources"
cp Info.plist "$dir/Contents/"
cp CloudPost.icns "$dir/Contents/Resources/"
cp -R post "$dir/Contents/Resources/"
if [[ ! -e "$dir/Contents/MacOS/CloudPost" || "app.swift" -nt "$dir/Contents/MacOS/CloudPost" ]]; then
 swiftc -module-cache-path "$PWD/dist/modulecache" -parse-as-library -target arm64-apple-macos14.0 app.swift -o "$dir/Contents/MacOS/CloudPost"
fi
codesign -f -s - "$dir"
codesign --verify --deep --strict --verbose=2 "$dir"
plutil -lint "$dir/Contents/Info.plist"
cp browser-template.txt 'dist/失重钟楼·牵引·浏览器备用.command'
chmod +x 'dist/失重钟楼·牵引·浏览器备用.command'
