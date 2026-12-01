#!/usr/bin/env bash
# Stores (or rotates) the Vercel token GitHub Actions deploys with, as the
# `VERCEL_TOKEN` secret of the `production` and `preview` environments of every
# app. The token is read from stdin so it never lands in shell history:
#
#   scripts/set-vercel-token.sh            # paste the token, then Ctrl-D
#
# Create it at https://vercel.com/account/settings/tokens, scoped to the team
# only, with an expiration; revoke the previous one after this runs.
set -euo pipefail

REPOS=(fluxi imovil oilio focusely gabar-web cbrl.dev)
OWNER=kaycabral

token=$(cat)
token=${token//[$'\r\n ']/}
if [ -z "$token" ]; then
  echo "No token on stdin." >&2
  exit 1
fi

for repo in "${REPOS[@]}"; do
  for env in production preview; do
    gh secret set VERCEL_TOKEN -R "$OWNER/$repo" -e "$env" --body "$token"
  done
  echo "$repo: production + preview"
done
