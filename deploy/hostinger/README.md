# Ručni Hostinger deploy

Cilj je **`srv2138321` (`srv2138321.hstgr.cloud`)**, `/srv/webshop`, Compose projekat `webshop-prod`, domen `shop.thesmartflow.net`. SQL Server, Redis i jsreport su interni. Cloudflare Tunnel ide na `http://nginx:80`. Projekat nema objavljene Docker portove.

Supabase, `cloudflared-studio`, njegove mreže, volumene i DNS rute tretiraj kao zaštićenu produkciju. Radi samo nad `webshop-prod`. Izbegni globalni Docker prune, `down -v`, restart daemona i restore celog VPS-a. Uporedi status, ID-eve i restart brojače postojećih kontejnera i proveri njihov javni servis pre i posle svake faze. Pri degradaciji zaustavi samo webshop. Ostavi minimum 20 GiB slobodno na Docker particiji. Skripta proverava `MemAvailable` u KiB: prepare 4.500.000, data 4.300.000, migrate 1.500.000, app 3.000.000, publish 1.700.000. Tokom rada prati RAM, disk, SQL log, Redis AOF i slike.

## Pristup i konfiguracija

Pristupi autorizovanim SSH nalogom sa pristupom Dockeru (postojeći VPS koristi `root`). Pre prve veze potvrdi ED25519 otisak sa `ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub` u već pouzdanoj VPS/hPanel sesiji. Privremeni javni ključ dodaj samo za ovaj posao i ukloni samo taj ključ po otisku posle završetka. Lozinke, privatne ključeve, backup i token ne šalji u Git ili logove.

Staging i VPS raspored je isti: `compose.hostinger.yml`, `webshop-compose.sh`, `compose.env`, `api.env`, `nginx/hostinger.conf.template`, opciono `tunnel.token`. Na prvom deploy-u napravi `/srv/webshop` sa dozvolom `0700`. Primere koristi za nova `compose.env` i `api.env` sa `0600`. Na postojećem VPS-u sačuvaj konfiguraciju i promeni samo potrebne vrednosti. Generiši svaku lozinku zasebno, npr. prefiks `Ws1` plus `openssl rand -hex 16`, i zadrži ih kroz redeploy. Token novog tunela drži u `tunnel.token` sa vlasnikom `65532:65532` i dozvolom `0400`. Shell skripta mora imati LF.

| `compose.env` | Uloga |
|---|---|
| `WEBSHOP_HOSTNAME` | Tačan novi hostname bez šeme, upotrebljen i u Cloudflare ruti. |
| `WEBSHOP_API_IMAGE`, `WEBSHOP_FRONTEND_IMAGE` | Verzionisani Linux image-i za ovaj release. |
| `WEBSHOP_SQL_SA_PASSWORD` | SQL administrator samo za SQL i migrator. |
| `WEBSHOP_APP_DB_PASSWORD` | Zaseban runtime login `webshop_app`. |
| `WEBSHOP_REDIS_PASSWORD` | Lozinka internog Redis-a. |
| `WEBSHOP_PROXY_SUBNET`, `WEBSHOP_PROXY_DYNAMIC_RANGE`, `WEBSHOP_PROXY_IP` | Opcioni IP opseg i statički nginx IP van dinamičkog raspona. Proveri preklapanja sa `ip -4 route show table all` i `docker network inspect` pre prvog starta. |
| `WEBSHOP_SQL_IMAGE`, `WEBSHOP_REDIS_IMAGE`, `WEBSHOP_JSREPORT_IMAGE`, `WEBSHOP_NGINX_IMAGE`, `WEBSHOP_TUNNEL_IMAGE` | Opcioni override pinovanih image-a iz Compose fajla. |

| `api.env` | Uloga |
|---|---|
| `UseMockPaymentService` | Testno plaćanje za internu probu. |
| `StripeSettings__PublishableKey`, `StripeSettings__SecretKey`, `StripeSettings__WhSecret` | Stripe ključevi i potpis webhook-a. Uključiti stvarnu naplatu tek posle odvojene verifikacije. |
| `Google__ClientId`, `Google__ClientSecret` | Opcioni Google OAuth, callback `/signin-google`. |
| `MailjetSettings__ApiKey`, `MailjetSettings__ApiSecret`, `MailjetSettings__SenderEmail`, `EmailSettings__AdminEmail` | Opcioni Mailjet pristup, pošiljalac i adresat admin poruka. |

## Izgradi i prenesi

Iz korena čistog klona. Kod za ovu objavu koristi tag `hostinger-20261128.2`, a za svaku novu objavu dodeli novi tag. Hostinger koristi `linux/amd64`. Pripremi staging van repoa ili u njegovom ignorisanom `.local` direktorijumu.

```bash
set -e
tag=hostinger-20261128.2
stage="$(mktemp -d)"
mkdir -p "$stage/nginx"
cp deploy/hostinger/{compose.hostinger.yml,webshop-compose.sh,compose.env.example,api.env.example} "$stage/"
cp nginx/hostinger.conf.template "$stage/nginx/"
docker build --platform linux/amd64 -f dockerfile.api -t "webshop-api:$tag" .
docker build --platform linux/amd64 -f dockerfile.frontend -t "webshop-frontend:$tag" .
docker save --platform linux/amd64 -o "$stage/webshop-images.tar" "webshop-api:$tag" "webshop-frontend:$tag"
(
  cd "$stage"
  tar -czf webshop-config.tar.gz compose.hostinger.yml webshop-compose.sh compose.env.example api.env.example nginx
  sha256sum webshop-images.tar webshop-config.tar.gz > SHA256SUMS
)
printf 'Prenesi pakete iz %s\n' "$stage"
```

Prenesi `webshop-images.tar`, `webshop-config.tar.gz` i `SHA256SUMS` preko SCP/SFTP u privatni direktorijum na VPS-u. Tamo pokreni `sha256sum -c SHA256SUMS` i `docker load -i webshop-images.tar`. Na prvom deploy-u raspakuj konfiguraciju u `/srv/webshop`. Na postojećem deploy-u raspakuj je odvojeno, pregledaj razlike i prenesi samo odobrene fajlove bez prepisivanja tajni. U `compose.env` upiši iste tagove koje si učitao. Njihov commit i digest zabeleži uz release.

## Faze

Na VPS-u definiši `ws() { bash /srv/webshop/webshop-compose.sh "$@"; }`. Izvrši redom `ws check`, `ws prepare`, `ws data`, `ws migrate`, `ws app`, uz proveru postojeće produkcije između komandi. Stani na grešci.

| Komanda | Uloga |
|---|---|
| `ws check` | Učitava i validira Compose i env bez ispisa tajni. |
| `ws prepare` | Povlači pinovane zavisne image-e. |
| `ws data` | Pokreće SQL i Redis i čeka healthcheck. |
| `ws migrate` | Pokreće jednokratni API sa `--migrate-webshop`. Proverava cilj `sql,1433/WebShop`, izvršava EF migracije sa SA nalogom i potvrđuje runtime login. |
| `ws app` | Pokreće API, frontend, jsreport i nginx. Lokalno čeka `/health/ready` i naslovnu stranu. |
| `ws publish` | Pokreće samo konektor webshop tunela. |
| `ws unpublish` | Zaustavlja samo webshop konektor. |
| `ws stop` | Zaustavlja webshop i zadržava volumene. |
| `ws status`, `ws logs` | Status i poslednji logovi samo webshopa. |

Za prvi pristup iz browsera napravi poseban Cloudflare Tunnel i Access pravilo dok je konfiguracija testna. Ruta mora pokazivati na `http://nginx:80` i ista DNS oznaka mora koristiti UUID tog tunela. Posle uspešne interne provere pokreni `ws publish`. Postojeći tunel i DNS drugog servisa ostaju odvojeni.

```bash
docker exec webshop-prod-nginx-1 wget -q -T 25 -O - \
  '--header=Host: shop.thesmartflow.net' http://127.0.0.1/api/products
```

Proveri očekivani katalog, javni HTTPS, prijavu, Google login ako je podešen i generisanje PDF-a sa testnim podacima. `/health/ready` je interna nginx provera. Potvrdi da nema host portova, da su stari servisi dostupni i da nema novih restartova.

## Objava na postojećem Hostinger VPS-u u pet koraka

### 1. Provjerite aktivnu verziju

Ovaj blok samo čita stanje i šalje dva javna GET zahtjeva. Pokrenite ga na VPS-u.

```bash
cd /srv/webshop
hostname -s
grep -E '^WEBSHOP_(HOSTNAME|API_IMAGE|FRONTEND_IMAGE)=' compose.env
docker ps -a --filter label=com.docker.compose.project=webshop-prod \
  --format 'table {{.Names}}\t{{.Image}}\t{{.Status}}'
docker ps -q --filter label=com.docker.compose.project=webshop-prod |
  xargs -r docker inspect --format '{{.Name}} tag={{.Config.Image}} image_id={{.Image}} started={{.State.StartedAt}} restarts={{.RestartCount}}'
for path in / /api/products; do
  curl -fsS -o /dev/null -w "$path HTTP %{http_code}\n" "https://shop.thesmartflow.net$path"
done
```

Na provjeri 8. decembra 2026. aktivni su bili `webshop-api:hostinger-20261128.8` i `webshop-frontend:hostinger-20261129.1`. Oba URL-a vratila su HTTP 200. Za svaku objavu ponovite provjeru i zabilježite tagove za povratak. Tag i ID image-a identifikuju artefakt. Git commit možete očitati iz oznake `org.opencontainers.image.revision` ako je prisutna.

### 2. Izgradite i prenesite image

Za izmjenu samo frontenda, poput brenda Kreativni svijet u `cab7a56`, koristite sljedeći primjer za PowerShell 7.4 ili noviji iz korijena repozitorijuma. Postavite željeni commit i SSH adresu. Za objavu koja uključuje API ili deploy konfiguraciju koristite postupak iz odjeljka **Izgradi i prenesi**, uz odgovarajući tag.

```powershell
$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $true
$commit = git rev-parse --verify 'cab7a56^{commit}'
$tag = "hostinger-$($commit.Substring(0, 7))"
$target = 'root@srv2138321.hstgr.cloud'
$stage = Join-Path $env:TEMP "webshop-$([guid]::NewGuid())"
$src = Join-Path $stage 'src'
New-Item -ItemType Directory -Path $src | Out-Null
git archive --format=tar -o "$stage/source.tar" $commit
tar -xf "$stage/source.tar" -C $src
docker build --platform linux/amd64 --label "org.opencontainers.image.revision=$commit" -f "$src/dockerfile.frontend" -t "webshop-frontend:$tag" $src
docker save -o "$stage/webshop-frontend.tar" "webshop-frontend:$tag"
$hash = (Get-FileHash "$stage/webshop-frontend.tar" -Algorithm SHA256).Hash.ToLowerInvariant()
[IO.File]::WriteAllText("$stage/SHA256SUMS", "$hash  webshop-frontend.tar" + [char]10)
ssh $target "umask 077 && mkdir -p /srv/webshop/releases/$tag"
scp "$stage/webshop-frontend.tar" "$stage/SHA256SUMS" "${target}:/srv/webshop/releases/$tag/"
```

### 3. Provjerite i učitajte paket na VPS

Nastavite u istoj Bash sesiji kroz korake 3–5. Za objavu oba image-a koristite `webshop-images.tar` iz paketa. Ako paket sadrži konfiguraciju, raspakujte je odvojeno i pregledajte razlike prije zamjene fajlova. Sačuvajte postojeće tajne i kopije svih konfiguracionih fajlova koje mijenjate.

```bash
set -euo pipefail
umask 077
test "$(hostname -s)" = srv2138321
cd /srv/webshop
tag=hostinger-cab7a56
release="/srv/webshop/releases/$tag"
d() { docker --host unix:///var/run/docker.sock "$@"; }
c() {
  d compose -p webshop-prod --project-directory /srv/webshop \
    --env-file /srv/webshop/compose.env -f /srv/webshop/compose.hostinger.yml "$@"
}
ws() { bash /srv/webshop/webshop-compose.sh "$@"; }
df -h "$(d info --format '{{.DockerRootDir}}')"
(cd "$release" && sha256sum -c SHA256SUMS)
d load -i "$release/webshop-frontend.tar"
```

### 4. Aktivirajte izdanje

Za objavu samo frontenda promijenite njegov tag i pokrenite samo servis `frontend`.

```bash
backup="$(mktemp -d "$release/before.XXXXXX")"
cp -p compose.env "$backup/"
printf 'Kopija prethodne konfiguracije: %s\n' "$backup"
test "$(grep -c '^WEBSHOP_FRONTEND_IMAGE=' compose.env)" -eq 1
sed -i "s|^WEBSHOP_FRONTEND_IMAGE=.*|WEBSHOP_FRONTEND_IMAGE=webshop-frontend:$tag|" compose.env
chmod 600 compose.env
ws check
c up -d --no-deps --pull never frontend
```

Za objavu API-ja i frontenda ažurirajte odgovarajuće tagove. Ako provjera verzija potvrdi da su sve migracije već primijenjene, pokrenite `ws check` i `ws app`. Ako izdanje uvodi migracije ili zateknete starije izdanje poput `:first`, prvo napravite provjeren SQL backup, zatim pokrenite `ws unpublish`, `c stop api`, `ws check`, `ws migrate` i `ws app`. Za nove zavisnosti prethodno pokrenite `ws prepare`, a za inicijalni start SQL-a i Redisa `ws data`. Vratite tunel pomoću `ws publish` nakon interne provjere aplikacije i kataloga.

### 5. Potvrdite objavu ili vratite prethodnu verziju

```bash
ws status
container="$(c ps -q frontend)"
test -n "$container"
d image inspect "$(d inspect --format '{{.Image}}' "$container")" \
  --format '{{.Id}} commit={{index .Config.Labels "org.opencontainers.image.revision"}}'
for path in / /api/products; do
  curl -fsS -o /dev/null -w "$path HTTP %{http_code}\n" "https://shop.thesmartflow.net$path"
done
```

Za izdanje koje mijenja API provjerite i image servisa `api` istim postupkom. Otvorite naslovnu i provjerite očekivani izgled i slike proizvoda.

Ako objava samo frontenda ne prođe, u istoj sesiji vratite konfiguraciju iz koraka 4 i ponovo pokrenite frontend.

```bash
cp -p "$backup/compose.env" /srv/webshop/compose.env
ws check
c up -d --no-deps --pull never frontend
```

Za povratak cijelog izdanja vrijede uslovi kompatibilnosti baze iz narednog odjeljka.

## Nadogradnja, rollback i podaci

- Sačuvaj prethodne tagove, konfiguraciju i SQL backup van VPS-a. Ako se šema menja, prvo ugasi webshop tunel i API upise. Učitaj nove image-e, promeni dva taga, izvrši `ws check`, `ws migrate`, `ws app` i provere. Vrati tunel tek posle prolaza.
- Pri rollbacku vrati prethodne tagove samo ako mogu da rade sa trenutnom šemom. Ako ne mogu, zaustavi upise i primeni proveren forward fix ili restore u odvojenu bazu. Uskladi eventualne upise nastale nakon backupa.
- Posle ručnog restore-a u ciljnoj bazi mapiraj postojeći SQL login sa `ALTER USER [webshop_app] WITH LOGIN = [webshop_app]`. Ako korisnik nedostaje, kreiraj ga sa `CREATE USER [webshop_app] FOR LOGIN [webshop_app]`. Migrator dodeljuje `db_datareader` i `db_datawriter` i proverava vezu. Čuvaj posebni SQL admin credential; runtime nalog nema DDL prava.
- Slike su u webshop volumenu `images` na `/app/wwwroot/images`. U pauzi webshop upisa napravi zaseban arhiv volumena. Kopiraj sadržaj kroz potvrđeni webshop API kontejner u njegov mount, obnovi vlasništvo prema UID-u procesa i proveri relativne URL-ove, uključujući galeriju. Uvezi u postojeći volume uz backup, bez zamene drugih mountova. Volume `identity-keys` na `/app/data-protection` čuva prijavu i ne prepisuje se slikama.
- Zaseban prenos baze je u [runbooku migracije](../../docs/hostinger-db-migration.md). [Poreklo ovog deploya](../../docs/hostinger-deploy-missing-code.md) beleži razliku između starih `:first` image-a i nove verzije. GitHub Actions workflow za generički stack je ručno pokretljiv. Za ovaj Hostinger koristi gornji postupak.
