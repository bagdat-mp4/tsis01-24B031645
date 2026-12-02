#!/usr/bin/env bash
# Upload src/ to InfinityFree htdocs over FTP with TLS (T8).
# Usage:  ./scripts/deploy-ftp.sh
# The FTP username and password are asked interactively and are never stored in the repository,
# in shell history or in the process list (they are passed to curl through a temporary netrc stream).
# Set PLAIN_FTP=1 only if the server refuses TLS.
set -euo pipefail

HOST="${FTP_HOST:-ftpupload.net}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC="$ROOT/src"
TLS_FLAG="--ssl-reqd"
[ "${PLAIN_FTP:-0}" = "1" ] && TLS_FLAG="--ssl"

read -rp "InfinityFree FTP username (if0_...): " FTP_USER
read -rsp "InfinityFree FTP password (hidden): " FTP_PASS
echo

netrc() { printf 'machine %s login %s password %s\n' "$HOST" "$FTP_USER" "$FTP_PASS"; }

cd "$SRC"
count=0
while IFS= read -r f; do
  f="${f#./}"
  printf 'Uploading %-28s ' "$f"
  curl --silent --show-error $TLS_FLAG --ftp-create-dirs --netrc-file <(netrc) \
       -T "$f" "ftp://$HOST/htdocs/$f"
  echo "ok"
  count=$((count + 1))
done < <(find . -type f ! -name '.DS_Store' | sort)

echo "Done: $count files uploaded to /htdocs on $HOST"
echo "Listing of /htdocs:"
curl --silent --show-error $TLS_FLAG --list-only --netrc-file <(netrc) "ftp://$HOST/htdocs/"
unset FTP_PASS
