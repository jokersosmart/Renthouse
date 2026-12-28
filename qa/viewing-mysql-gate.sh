#!/usr/bin/env bash
# Run only against a new temporary MySQL 8.4; never use an application database.
set -euo pipefail
umask 077
cd "$(dirname "$0")/.."
: "${MYSQL_BASEDIR:?Set MYSQL_BASEDIR to the extracted local MySQL distribution}"
[[ -z "${DATABASE_URL:-}" ]] || { echo "Refusing inherited DATABASE_URL"; exit 2; }
base=$(cd "$MYSQL_BASEDIR" && pwd -P)
mysqld="$base/sbin/mysqld"
[[ -x "$mysqld" ]] || mysqld="$base/bin/mysqld"
[[ -x "$mysqld" ]] || { echo "mysqld unavailable"; exit 2; }
export LD_LIBRARY_PATH="$base/lib/x86_64-linux-gnu:$base/lib/mysql/private:${LD_LIBRARY_PATH:-}"
D=$(mktemp -d /tmp/renthouse-gate.XXXXXXXX)
pid=''
cleanup() {
  if [[ -n "$pid" ]]; then kill -TERM "$pid" 2>/dev/null || true; wait "$pid" || true; fi
  rm -rf -- "$D"
  echo "Disposable server and data cleaned"
}
trap cleanup EXIT
mkdir -m 700 "$D/data" "$D/tmp"
PORT=$(node --input-type=module -e 'import net from "node:net"; const s=net.createServer(); s.listen(0,"127.0.0.1",()=>{console.log(s.address().port);s.close()});')
secret() { node -e 'console.log(require("node:crypto").randomBytes(30).toString("hex"))'; }
admin_pass=$(secret); app_pass=$(secret); root_pass=$(secret)
# All accounts are local to the new instance. Root is randomized at startup.
cat >"$D/init.sql" <<SQL
ALTER USER 'root'@'localhost' IDENTIFIED BY '$root_pass';
CREATE USER 'gate_admin'@'127.0.0.1' IDENTIFIED BY '$admin_pass';
CREATE USER 'gate_app'@'127.0.0.1' IDENTIFIED BY '$app_pass';
GRANT SELECT,INSERT,UPDATE,CREATE ON renthouse_gate.* TO 'gate_admin'@'127.0.0.1';
GRANT SELECT ON performance_schema.* TO 'gate_admin'@'127.0.0.1';
GRANT SYSTEM_VARIABLES_ADMIN,PROCESS ON *.* TO 'gate_admin'@'127.0.0.1';
GRANT SELECT,INSERT,UPDATE ON renthouse_gate.* TO 'gate_app'@'127.0.0.1';
SQL
args=(--no-defaults "--basedir=$base" "--datadir=$D/data" "--tmpdir=$D/tmp" "--log-error=$D/error.log" --secure-file-priv=NULL)
[[ ! -d "$base/share/mysql-8.4" ]] || args+=("--lc-messages-dir=$base/share/mysql-8.4")
"$mysqld" "${args[@]}" --initialize-insecure
"$mysqld" "${args[@]}" "--pid-file=$D/server.pid" --bind-address=127.0.0.1 "--port=$PORT" --socket= --mysqlx=OFF --skip-name-resolve --local-infile=OFF --skip-log-bin "--init-file=$D/init.sql" --performance-schema=ON --innodb-buffer-pool-size=64M &
pid=$!
for _ in {1..200}; do
  grep -q "ready for connections" "$D/error.log" && break
  kill -0 "$pid" 2>/dev/null || { echo "Disposable server failed to start"; grep -oE "\[MY-[0-9]+\]" "$D/error.log" | tail -8; exit 1; }
  sleep 0.1
done
grep -q "ready for connections" "$D/error.log"
RENT_QA_DATADIR="$D/data" RENT_QA_PORT="$PORT" RENT_QA_ADMIN="$admin_pass" RENT_QA_APP="$app_pass" TZ=UTC node --import tsx qa/viewing-mysql-gate.ts
