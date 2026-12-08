#!/bin/bash
set -euo pipefail

: "${MSSQL_SA_PASSWORD:?MSSQL_SA_PASSWORD est obligatoire}"
: "${CONN_FF3E_PASSWORD:?CONN_FF3E_PASSWORD est obligatoire}"

rm -f /tmp/db-ready
/opt/mssql/bin/sqlservr &
SQL_PID=$!

SQLCMD=(/opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -P "$MSSQL_SA_PASSWORD" -C -b)

echo ">> Attente du démarrage de SQL Server..."
until "${SQLCMD[@]}" -Q "SELECT 1" >/dev/null 2>&1; do
    kill -0 "$SQL_PID" 2>/dev/null || { echo "SQL Server s'est arrêté"; exit 1; }
    sleep 2
done

echo ">> Création des logins"
"${SQLCMD[@]}" -i /docker/logins.sql \
    -v CONN_FF3E_PASSWORD="$CONN_FF3E_PASSWORD" \
       UNUSED_PASSWORD="$(cat /proc/sys/kernel/random/uuid)aA1!"

# Idempotent : sqlpackage ne fait que le différentiel, la base existante (volume) est conservée
echo ">> Publication du dacpac"
/opt/sqlpackage/sqlpackage \
    /Action:Publish \
    /SourceFile:/docker/db_fond_de_formation.dacpac \
    /TargetServerName:localhost \
    /TargetDatabaseName:"$DB_NAME" \
    /TargetUser:sa /TargetPassword:"$MSSQL_SA_PASSWORD" \
    /TargetTrustServerCertificate:True \
    /v:Serveur_sql=master

echo ">> Utilisateur conn_ff3e"
"${SQLCMD[@]}" -d "$DB_NAME" -i /docker/conn_ff3e.sql

if [ "${SEED_DEV_DATA:-false}" = "true" ]; then
    echo ">> Données de test"
    "${SQLCMD[@]}" -d "$DB_NAME" -i /docker/seed-dev.sql
fi

touch /tmp/db-ready
echo ">> Base $DB_NAME prête"
wait "$SQL_PID"
