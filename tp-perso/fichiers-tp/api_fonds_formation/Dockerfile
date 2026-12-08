FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
ARG NUGET_FEED_URL
WORKDIR /src
COPY Lopcommerce.FondsFormation/ .
RUN --mount=type=secret,id=nuget_pat,required=true \
    dotnet nuget add source "$NUGET_FEED_URL" -n private \
 && NuGetPackageSourceCredentials_private="Username=docker;Password=$(cat /run/secrets/nuget_pat)" DOTNET_ROLL_FORWARD=Major \
    dotnet publish Lopcommerce.FondsFormation.WebAPI -c Release -o /app

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /app .
USER $APP_UID
CMD ["dotnet", "Lopcommerce.FondsFormation.WebAPI.dll"]
