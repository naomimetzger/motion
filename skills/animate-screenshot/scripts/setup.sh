#!/usr/bin/env bash
# Checks for the two things this skill needs, Node and a Chrome browser. Changes nothing unless you add --install.
#   bash setup.sh             says what is here and what is missing
#   bash setup.sh --install   puts a private copy of Node in ~/.animate-screenshot (no password, nothing else on the computer changes)
here="$(cd "$(dirname "$0")" && pwd)"
case "$(uname -s)" in MINGW*|MSYS*|CYGWIN*) exec powershell.exe -NoProfile -ExecutionPolicy Bypass -File "$(cygpath -w "$here/setup.ps1")" "$@" ;; esac
home="${ANIMATE_SCREENSHOT_HOME:-$HOME/.animate-screenshot}"; dist="${ANIMATE_SCREENSHOT_NODE_SITE:-https://nodejs.org/dist/latest-v24.x}"; own="$home/node/bin/node"
new_enough() { [ -x "$1" ] && v="$("$1" -p 'process.versions.node.split(".")[0]' 2>/dev/null)" && [ "${v:-0}" -ge 22 ] 2>/dev/null; }
find_node() {
  new_enough "$own" && { echo "$own"; return; }
  [ -n "$ANIMATE_SCREENSHOT_ONLY_OWN_NODE" ] && return 1
  for n in "$(command -v node 2>/dev/null)" /opt/homebrew/bin/node /usr/local/bin/node /usr/bin/node "$HOME/.volta/bin/node" $(ls -d "$HOME"/.nvm/versions/node/*/bin/node "$HOME"/.local/share/fnm/node-versions/*/installation/bin/node "$HOME/Library/Application Support/fnm/node-versions"/*/installation/bin/node 2>/dev/null | sort -rV | tr ' ' '?'); do new_enough "$n" && { echo "$n"; return; }; done; return 1
}
find_chrome() {
  for c in "$CHROME_PATH" "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" "$HOME/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge" "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser" /usr/bin/google-chrome /usr/bin/google-chrome-stable /opt/google/chrome/chrome /usr/bin/microsoft-edge; do [ -n "$c" ] && [ -x "$c" ] && { echo "$c"; return; }; done; return 1
}
install_node() {
  case "$(uname -s)-$(uname -m)" in Darwin-arm64) k=darwin-arm64 ;; Darwin-x86_64) k=darwin-x64 ;; Linux-x86_64) k=linux-x64 ;; Linux-aarch64|Linux-arm64) k=linux-arm64 ;; *) echo "PROBLEM: no ready-made Node for this computer. Get it from https://nodejs.org"; return 1 ;; esac
  tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
  line="$(curl -fsSL "$dist/SHASUMS256.txt" | grep -E "  node-v[0-9.]+-$k\.tar\.gz$" | head -1)"; want="${line%% *}"; name="${line##* }"
  [ -n "$name" ] || { echo "PROBLEM: could not reach nodejs.org. Check the internet connection and try again."; return 1; }
  echo "Downloading Node from nodejs.org (about 50 MB)"; curl -fsSL "$dist/$name" -o "$tmp/node.tar.gz" || { echo "PROBLEM: the download stopped. Try again."; return 1; }
  if command -v shasum >/dev/null; then got="$(shasum -a 256 "$tmp/node.tar.gz")"; else got="$(sha256sum "$tmp/node.tar.gz")"; fi
  [ "${got%% *}" = "$want" ] || { echo "PROBLEM: the download does not match what nodejs.org published, so it was thrown away. Try again."; return 1; }
  mkdir -p "$home" "$tmp/node" && tar -xzf "$tmp/node.tar.gz" -C "$tmp/node" --strip-components=1 && new_enough "$tmp/node/bin/node" || { echo "PROBLEM: the downloaded Node does not run on this computer. Get it from https://nodejs.org"; return 1; }
  [ -e "$home/node" ] && mv "$home/node" "$tmp/old"; mv "$tmp/node" "$home/node"; echo "Node is in $home/node. To remove it, delete that folder."
}
node="$(find_node)"; [ -z "$node" ] && [ "$1" = "--install" ] && { install_node || exit 1; node="$(find_node)"; }
chrome="$(find_chrome)"; ok=0
if [ -n "$node" ]; then echo "NODE: $node"; else ok=1; echo "NODE: MISSING. Node is a small free program that runs this skill. Ask the person, then run: bash \"$here/setup.sh\" --install"; fi
if [ -n "$chrome" ]; then echo "CHROME: $chrome"; else ok=1; echo "CHROME: MISSING. The skill films inside Google Chrome. It is free: https://www.google.com/chrome"; fi
[ $ok = 0 ] && echo "READY"; exit $ok
