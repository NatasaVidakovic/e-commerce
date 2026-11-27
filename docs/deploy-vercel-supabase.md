# Objava testne radnje: Supabase, Render i Vercel

Testni sajt Nana radnje na besplatnim planovima. Nije za stvarnu prodaju: plaćanje je simulirano.

## Arhitektura

| Dio | Gdje | Zašto |
|---|---|---|
| Angular frontend (`client/`) | **Vercel** | Statičke datoteke; `client/vercel.json` prosljeđuje `/api/*` i `/hub/*` na API |
| .NET 9 API (`dockerfile.api`) | **Render**, besplatna web usluga | Vercel ne pokreće ASP.NET Core |
| Redis za korpe | **Render Key Value**, besplatno | API ga traži za korpu i keš |
| Baza | **Supabase PostgreSQL** | API radi s `Database:Provider = Postgres` |
| Slike koje admin učita | **Supabase Storage**, bucket `product-images` | Već podržano (`ImageStorage:Provider = supabase`) |

Preglednik razgovara samo s Vercel domenom. Vercel prosljeđuje API pozive na Render, pa su kolačići za prijavu i antiforgery kolačići na istom domenu kao sajt. CORS i kolačići trećih strana zato nisu potrebni.

Pri pokretanju API sam napravi tabele u Supabase bazi (`Database:MigrateOnStartup`). Zatim doda dostavne metode, korisnike `admin@test.com` i `buyer@test.com` i 98 Nana proizvoda.

## 1. Supabase

1. Prijavi se na [supabase.com](https://supabase.com) i napravi projekat `nana-shop`, regija **Central EU (Frankfurt)**. Lozinku baze sačuvaj u menadžeru lozinki.
2. **Connect** → **Session pooler** (radi preko IPv4; direktna veza je samo IPv6 i Render je ne može koristiti). Iz prikazanih podataka sastavi vezu u Npgsql obliku:

   ```text
   Host=aws-0-eu-central-1.pooler.supabase.com;Port=5432;Database=postgres;Username=postgres.<project-ref>;Password=<lozinka baze>;SSL Mode=Require;Maximum Pool Size=10
   ```

   Host i `<project-ref>` prepiši tačno kako ih Supabase prikaže. `Maximum Pool Size=10` drži API ispod limita konekcija besplatnog poolera.
3. **Storage** → **New bucket** → `product-images`, označi **Public bucket**.
4. **Project Settings → API**: zapiši **Project URL** i **service_role** ključ. Ključ je tajna: unosi se samo na Renderu, nikad u frontend.

## 2. Kod na GitHubu

Render gradi API iz GitHub repozitorija `NatasaVidakovic/e-commerce`. Grana s ovim izmjenama mora biti pushana; u Render se upisuje njeno ime.

## 3. Render (API i Redis)

1. Prijavi se na [render.com](https://render.com) → **New → Blueprint** → izaberi repozitorij i granu. Render pročita `render.yaml` i ponudi `nana-shop-api` i `nana-shop-redis`.
2. Upiši vrijednosti koje traži (u `render.yaml` označene sa `sync: false`):

   | Varijabla | Vrijednost |
   |---|---|
   | `ConnectionStrings__DefaultConnection` | veza iz koraka 1.2 |
   | `ADMIN_USER_PASSWORD` | nova lozinka za `admin@test.com` i `buyer@test.com`, najmanje 8 znakova |
   | `AppSettings__FrontendUrl` | adresa sa Vercela, npr. `https://nana-shop.vercel.app` |
   | `AppSettings__ApiUrl` | ista Vercel adresa (API se vidi kroz nju) |
   | `Cors__AllowedOrigins__0` | ista Vercel adresa |
   | `Supabase__ProjectUrl` | Project URL iz koraka 1.4 |
   | `Supabase__ServiceRoleKey` | service_role ključ iz koraka 1.4 |

3. Prvi build traje 5–10 minuta. Provjera: `https://nana-shop-api.onrender.com/api/appearance` vraća `{"brand":"nana"}`.
4. Ako Render da drugo ime (npr. `nana-shop-api-x1y2.onrender.com`), zamijeni adresu u dva pravila u `client/vercel.json`.

## 4. Vercel (frontend)

1. Prijavi se na [vercel.com](https://vercel.com) → **Add New → Project** → uvezi repozitorij. **Root Directory: `client`**. Ostalo čita iz `client/vercel.json`. Ime projekta `nana-shop` daje adresu `https://nana-shop.vercel.app`.
2. Druga mogućnost, iz terminala, bez GitHuba:

   ```powershell
   cd client; npx vercel --prod
   ```

3. Ako je adresa drugačija od one upisane na Renderu, ispravi tri varijable iz koraka 3.2 i ponovo pokreni API (**Manual Deploy → Restart**).

## 5. Provjera

- Otvori Vercel adresu. Prvi zahtjev nakon pauze može trajati do minute: besplatni Render uspava API nakon 15 minuta bez prometa.
- Prijava kao administrator: `admin@test.com` i `ADMIN_USER_PASSWORD`.
- Korpa, registracija, prijava i narudžba rade; plaćanje je simulirano (`UseMockPaymentService=true`).

## Ograničenja besplatnih planova

- **Render free:** uspavljivanje nakon 15 minuta, 750 sati mjesečno. Key Value nema trajno čuvanje, pa se korpe gube kad se Redis restartuje. Narudžbe su u bazi i ostaju.
- **Supabase free:** projekat se pauzira nakon 7 dana bez aktivnosti (ponovo se pokreće iz kontrolne table); 500 MB baze i 1 GB prostora za datoteke.
- **Vercel Hobby:** samo za nekomercijalnu upotrebu. Testni sajt to ispunjava, a za prodaju treba Pro plan.
- **Obavijesti u realnom vremenu** (SignalR, `/hub/notifications`) prolaze kroz Vercel rewrite bez WebSocketa. Mogu kasniti ili se prekidati; ostatak sajta to ne pogađa.
- **E-mail** (Mailjet) nije podešen: reset lozinke i potvrde narudžbi se ne šalju.
- **Google prijava** je isključena dok se ne postave `Google__ClientId` i `Google__ClientSecret`.

## Za developere

- `Database:Provider = Postgres` koristi `Infrastructure/Data/PostgresStoreContext.cs` i migracije u `Infrastructure/Migrations/Postgres`. Bez te postavke API radi sa SQL Serverom kao i do sada (lokalno, Azure).
- Pri promjeni modela treba napraviti migraciju za oba providera:

  ```powershell
  dotnet ef migrations add <Naziv> --context StoreContext --project Infrastructure --startup-project API
  ```

  ```powershell
  dotnet ef migrations add <Naziv> --context PostgresStoreContext --project Infrastructure --startup-project API --output-dir Migrations/Postgres
  ```

- `ConnectionStrings:Redis` prima i `host:port,...` i `redis://` / `rediss://` URL-ove (Render Key Value, Upstash).
- `ForwardedHeaders:ForwardLimit` (Render: 2) određuje koliko proxy skokova unazad je adresa klijenta, što koristi ograničavanje broja zahtjeva.
- Provjereno lokalno 27.11.2026. na PostgreSQL 16 u produkcijskom načinu iza simuliranog HTTPS proxyja. Prošlo je 18 od 18 provjera: izgled, 98 proizvoda, pretraga bez obzira na velika i mala slova, detalji proizvoda, korpa u Redisu, registracija, prijava, antiforgery, adresa, administrator, dostava, simulirano plaćanje i narudžba s bojom.
