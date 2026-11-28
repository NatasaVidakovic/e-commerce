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

## Nadogradnja, rollback i podaci

- Sačuvaj prethodne tagove, konfiguraciju i SQL backup van VPS-a. Ako se šema menja, prvo ugasi webshop tunel i API upise. Učitaj nove image-e, promeni dva taga, izvrši `ws check`, `ws migrate`, `ws app` i provere. Vrati tunel tek posle prolaza.
- Pri rollbacku vrati prethodne tagove samo ako mogu da rade sa trenutnom šemom. Ako ne mogu, zaustavi upise i primeni proveren forward fix ili restore u odvojenu bazu. Uskladi eventualne upise nastale nakon backupa.
- Posle ručnog restore-a u ciljnoj bazi mapiraj postojeći SQL login sa `ALTER USER [webshop_app] WITH LOGIN = [webshop_app]`. Ako korisnik nedostaje, kreiraj ga sa `CREATE USER [webshop_app] FOR LOGIN [webshop_app]`. Migrator dodeljuje `db_datareader` i `db_datawriter` i proverava vezu. Čuvaj posebni SQL admin credential; runtime nalog nema DDL prava.
- Slike su u webshop volumenu `images` na `/app/wwwroot/images`. U pauzi webshop upisa napravi zaseban arhiv volumena. Kopiraj sadržaj kroz potvrđeni webshop API kontejner u njegov mount, obnovi vlasništvo prema UID-u procesa i proveri relativne URL-ove, uključujući galeriju. Uvezi u postojeći volume uz backup, bez zamene drugih mountova. Volume `identity-keys` na `/app/data-protection` čuva prijavu i ne prepisuje se slikama.
- Zaseban prenos baze je u [runbooku migracije](../../docs/hostinger-db-migration.md). [Poreklo ovog deploya](../../docs/hostinger-deploy-missing-code.md) beleži razliku između starih `:first` image-a i nove verzije. GitHub Actions workflow za generički stack je ručno pokretljiv. Za ovaj Hostinger koristi gornji postupak.
