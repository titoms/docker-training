FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
RUN apt-get update && apt-get install -y --no-install-recommends unzip \
 && curl -fsSL https://aka.ms/sqlpackage-linux -o /tmp/sqlpackage.zip \
 && unzip -q /tmp/sqlpackage.zip -d /opt/sqlpackage && chmod +x /opt/sqlpackage/sqlpackage
WORKDIR /src
COPY db_ff3e/ .
COPY docker/ /docker/
RUN cp /docker/db_fond_de_formation.sqlproj . && dotnet build -c Release -o /out \
 && sed -i 's/\r$//' /docker/*.sh /docker/*.sql && chmod +x /docker/*.sh

FROM mcr.microsoft.com/mssql/server:2022-latest
ENV ACCEPT_EULA=Y MSSQL_PID=Developer DB_NAME=db_fond_de_formation
COPY --from=build /opt/sqlpackage /opt/sqlpackage
COPY --from=build /docker /docker
COPY --from=build /out/db_fond_de_formation.dacpac /out/Serveur_sql.dacpac /docker/
ENTRYPOINT ["/docker/entrypoint.sh"]
