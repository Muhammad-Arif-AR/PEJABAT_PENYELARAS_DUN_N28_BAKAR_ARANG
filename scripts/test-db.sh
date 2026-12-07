#!/usr/bin/env bash
# Apply supabase/migrations to a throwaway local Postgres and run supabase/tests/db_test.sql.
# Needs Postgres 15+ binaries (initdb, pg_ctl, psql). Run from the repo root.
set -euo pipefail
PGBIN=${PGBIN:-$(ls -d /usr/lib/postgresql/*/bin 2>/dev/null | sort -V | tail -1)}
ROOT=$(pwd)
TMP=$(mktemp -d)
AS=""
if [ "$(id -u)" = "0" ]; then chown postgres "$TMP"; AS="su postgres -c"; fi
run() { if [ -n "$AS" ]; then su postgres -c "$*"; else bash -c "$*"; fi; }
trap 'run "$PGBIN/pg_ctl -D $TMP/data stop -m fast" >/dev/null 2>&1 || true; rm -rf "$TMP"' EXIT
run "$PGBIN/initdb -D $TMP/data -A trust" >/dev/null
run "$PGBIN/pg_ctl -D $TMP/data -o '-p 5498 -k $TMP' -l $TMP/log start" >/dev/null
run "$PGBIN/createdb -h $TMP -p 5498 t"
cp -r "$ROOT/supabase" "$TMP/supabase"; [ -n "$AS" ] && chown -R postgres "$TMP/supabase"
PSQL="$PGBIN/psql -h $TMP -p 5498 -U postgres -d t -q -X -v ON_ERROR_STOP=1"
run "cd $TMP && $PSQL -f supabase/tests/auth_stub.sql $(for f in "$ROOT"/supabase/migrations/*.sql; do printf -- '-f supabase/migrations/%s ' "$(basename "$f")"; done)"
OUT=$(run "cd $TMP && $PSQL -t -A -f supabase/tests/db_test.sql" 2>&1)
echo "$OUT"
if echo "$OUT" | grep -qE '^f$|FAIL|ERROR'; then echo "DB TESTS FAILED"; exit 1; fi
echo "DB TESTS PASSED"
