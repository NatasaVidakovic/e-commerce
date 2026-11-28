# Nana radnja na vlastitom serveru (Docker Compose + Cloudflare Tunnel)

Cijela aplikacija radi na tvom serveru, bez Vercela i Supabasea: korpa, nalozi, narudžbe, plaćanje, e-mail, admin panel i PDF fakture.

> **Hostinger (`srv2138321`, projekat `webshop-prod`)** koristi zaseban stack iz [`deploy/hostinger`](../deploy/hostinger/hostinger-deploy.md). Dio koda za taj image još nije u repou, vidi [hostinger-deploy-missing-code.md](hostinger-deploy-missing-code.md). Prenos baze: [hostinger-db-migration.md](hostinger-db-migration.md).

## Šta se pokreće

```text
Internet → Cloudflare Tunnel → cloudflared → nginx:80 ─┬→ frontend:80  (Angular, izgrađen Node-om, služi ga nginx)
                                                       └→ api:8080     (.NET 9) ─┬→ sql      (SQL Server 2022 Express)
                                                                                 ├→ redis    (korpe i keš)
                                                                                 └→ jsreport (PDF fakture)
```

| Kontejner | Uloga | Dostupan izvana |
|---|---|---|
| `cloudflared` | tunel do Cloudflarea, bez otvaranja portova na ruteru | ne (samo izlazna veza) |
| `nginx` | jedini ulaz: `/api` i `/hub` na API, sve ostalo na frontend | samo kroz tunel i `127.0.0.1:8080` na serveru |
| `frontend` | Angular aplikacija | ne |
| `api` | .NET backend | ne |
| `sql`, `redis`, `jsreport` | baza, keš, fakture | ne |

Podaci su u Docker volumenima i ostaju kroz restarte i nadogradnje: `sql-data` (baza), `product-images` (slike koje učitaš u adminu), `dataprotection-keys` (ključevi prijave; bez njih bi restart odjavio sve kupce), `redis-data`, `jsreport-data`.

## Šta treba na serveru

- Linux na **x86-64** (Intel/AMD). SQL Server ne radi na ARM-u, npr. Raspberry Pi.
- **Docker** s **Compose v2.20+** (`docker compose version`).
- Najmanje **4 GB RAM** (SQL Server traži 2 GB) i oko 10 GB diska.
- Cloudflare nalog s domenom (besplatni plan je dovoljan).

## 1. Kod na server

```bash
git clone https://github.com/NatasaVidakovic/e-commerce.git nana-shop
cd nana-shop
git checkout popravke   # ili main, kad se grana spoji
```

## 2. Cloudflare Tunnel

1. [one.dash.cloudflare.com](https://one.dash.cloudflare.com) → **Networks → Tunnels → Create a tunnel** → **Cloudflared** → ime, npr. `nana-shop`.
2. Na ekranu s naredbom za instalaciju kopiraj **token** (dugi niz iza `--token`) u `.env` kao `CLOUDFLARE_TUNNEL_TOKEN`. Token već sadrži ID tunela. Za postojeći tunel token daje `cloudflared tunnel token <ID-tunela>` ili isti ekran pod **Configure**. Ništa ne instaliraš ručno: cloudflared je servis u compose-u.
3. **Public Hostname → Add a public hostname**:

   | Polje | Vrijednost |
   |---|---|
   | Subdomain | npr. `shop` (ili prazno za glavnu domenu) |
   | Domain | tvoja domena na Cloudflareu |
   | Path | prazno |
   | Service → Type | `HTTP` |
   | Service → URL | `nginx:80` |

   Ostale postavke (Additional application settings) ostavi kako jesu. `Subdomain.Domain` je isto što i `PUBLIC_HOST` u `.env`.

   Ruta gađa **`nginx`**, jedini ulaz, a ne `frontend` ili `api`: nginx dijeli `/api` i `/hub` na API, a sve ostalo na Angular. Ne upisuj `localhost` ni `127.0.0.1:8080`, jer je unutar cloudflared kontejnera `localhost` sam taj kontejner. `nginx` radi zato što su cloudflared i nginx na istoj compose mreži (`nana-shop_edge`).
4. Ako si cloudflared već pokrenula zasebno (`docker run ... cloudflare/cloudflared ...`), zaustavi taj kontejner. U suprotnom rade dva konektora, a samostalni je na drugoj mreži i ne vidi `nginx`.

## 3. Postavke (`.env`)

```bash
cp .env.production.example .env
nano .env
```

Obavezno popuni:

| Varijabla | Šta |
|---|---|
| `PUBLIC_HOST` | adresa radnje bez `https://`, npr. `shop.tvojadomena.com` |
| `CLOUDFLARE_TUNNEL_TOKEN` | token iz koraka 2 |
| `MSSQL_SA_PASSWORD`, `REDIS_PASSWORD` | nove, jake lozinke (velika i mala slova i broj; bez `;`, navodnika i razmaka) |
| `ADMIN_USER_EMAIL`, `ADMIN_USER_PASSWORD` | tvoj administratorski nalog, pravi se pri prvom pokretanju |

Za prodaju popuni još:

- **Plaćanje karticom (Stripe):** `STRIPE_PUBLISHABLE_KEY`, `STRIPE_SECRET_KEY`. U Stripeu dodaj webhook `https://PUBLIC_HOST/api/payments/webhook` i upiši njegov `STRIPE_WEBHOOK_SECRET`. Ako primaš samo pouzeće ili uplatu na račun, ključevi ostaju prazni, a kartice isključiš u adminu.
- **E-mail (Mailjet):** `MAILJET_API_KEY`, `MAILJET_API_SECRET`, `MAIL_SENDER_EMAIL` (adresa ili domena potvrđena u Mailjetu). Bez toga se ne šalju potvrde narudžbi ni reset lozinke.
- **Google prijava** (neobavezno): `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; redirect URI `https://PUBLIC_HOST/signin-google`.

`.env` sadrži tajne i ne ide u git (već je u `.gitignore`).

## 4. Pokretanje

```bash
docker compose -f docker-compose.production.yml up -d --build
```

Prvo pokretanje traje 5–15 minuta: preuzimaju se imagei, grade API i Angular, pa API napravi tabele, administratora, načine dostave i 98 Nana proizvoda. Provjera:

```bash
docker compose -f docker-compose.production.yml ps
curl -s http://127.0.0.1:8080/api/appearance      # {"brand":"nana"}
docker compose -f docker-compose.production.yml logs -f api
```

Svi servisi trebaju biti `running`, a `sql`, `redis` i `api` i `healthy`. Zatim otvori `https://PUBLIC_HOST`.

## 5. Prvi koraci u radnji

1. Prijavi se s `ADMIN_USER_EMAIL` i `ADMIN_USER_PASSWORD`.
2. U administraciji podesi načine plaćanja, dostavu i cijene, kontakt podatke i društvene mreže.
3. Napravi probnu narudžbu kao kupac (novi nalog) i provjeri e-mail i fakturu.

Katalog se puni samo u praznu radnju (`NanaDemo__OnlyIntoEmptyStore`), pa izmjene cijena i opisa iz admina ostaju i nakon restarta i nadogradnje.

## Nadogradnja

```bash
git pull
docker compose -f docker-compose.production.yml up -d --build
```

Nove migracije baze se primijene same pri pokretanju API-ja. Podaci ostaju u volumenima.

## Rezervna kopija

```bash
set -a; . ./.env; set +a
mkdir -p backups
docker compose -f docker-compose.production.yml exec sql /opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -P "$MSSQL_SA_PASSWORD" -C \
  -Q "BACKUP DATABASE [${DB_NAME:-NanaShop}] TO DISK='/var/opt/mssql/data/nana-backup.bak' WITH INIT"
docker compose -f docker-compose.production.yml cp sql:/var/opt/mssql/data/nana-backup.bak "backups/nana-$(date +%F).bak"
docker run --rm -v nana-shop_product-images:/data -v "$PWD/backups":/backup alpine tar czf "/backup/images-$(date +%F).tgz" -C /data .
```

Kopije čuvaj i van servera. Pokreni to npr. svake noći preko `cron`-a.

## Korisne naredbe

```bash
docker compose -f docker-compose.production.yml logs --tail 200 api      # greške API-ja
docker compose -f docker-compose.production.yml restart api
docker compose -f docker-compose.production.yml down                     # zaustavlja; podaci ostaju
```

`docker compose down -v` briše i volumene, dakle bazu i slike. Ne koristi to na radnji koja radi.

Obični `docker compose up -d --build` (bez `-f`) radi isto, jer `docker-compose.yml` uključuje `docker-compose.production.yml`. Stariji `docker-compose.yml` imao je druge volumene: ako si njega pokretala na serveru, nova postavka počinje s praznom bazom.

## Automatska objava preko GitHub Actions (neobavezno)

`.github/workflows/e-commerce-docker-cloudflared.yml` na push u `main` testira aplikaciju, gradi imageove u GHCR i na serveru (self-hosted runner) radi `pull` i `up -d` s `docker-compose.production.yml`. Treba: self-hosted runner s oznakom `linux` na serveru, secret `ECOMMERCE_DEPLOY_PATH` (folder s ovim repozitorijem i `.env`) i environment `production`. Workflow ne radi `git pull`, pa nove verzije `docker-compose.production.yml` i `nginx/nginx.conf` moraš sama povući u taj folder.

## Prije stvarne prodaje

- **Licence dizajna:** većina besplatnih modela u katalogu ima licencu samo za ličnu upotrebu (Standard Digital File, MakerWorld Exclusive, CC BY-NC). Za prodaju odštampanih komada i korištenje autorovih fotografija treba komercijalna dozvola autora. Spisak licenci je u `docs/nana-decor-katalog.md`.
- Za kartice koristi Stripe **live** ključeve tek kad probna narudžba prođe s test ključevima.
- Uslovi kupovine, politika privatnosti i podaci o prodavcu moraju biti na sajtu prema propisima tvoje zemlje.
