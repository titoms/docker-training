-- Équivalent de Security/conn_ff3e.sql (exclu du dacpac), rendu idempotent
IF USER_ID('conn_ff3e') IS NULL
    CREATE USER [conn_ff3e] FOR LOGIN [conn_ff3e];
GO
GRANT CONNECT TO [conn_ff3e];
GRANT SELECT, INSERT, UPDATE ON SCHEMA::[dbo] TO [conn_ff3e];
GRANT SELECT ON SCHEMA::[rpl_datamart_v2] TO [conn_ff3e];
GRANT SELECT ON SCHEMA::[import] TO [conn_ff3e];
GRANT VIEW DEFINITION ON SCHEMA::[dbo] TO [conn_ff3e];
GRANT VIEW DEFINITION ON SCHEMA::[rpl_datamart_v2] TO [conn_ff3e];
GRANT VIEW DEFINITION ON SCHEMA::[import] TO [conn_ff3e];
GO
