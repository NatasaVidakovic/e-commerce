# Ručna objava webshopa na srv2138321

Webshop radi na istom Hostinger VPS-u kao postojeća produkcija. Obuhvat je Compose projekat `webshop-prod` u `/srv/webshop`, sa zasebnim mrežama, volumenima i tunelom. Aplikacija kreće sa praznim katalogom. Koristiti odvojeni novi Cloudflare hostname i token. Postojeći tunel i Supabase nisu deo ove objave.

## Priprema van VPS-a

1. Zabeleži trenutne ID-eve, statuse i restart brojače postojećih kontejnera, dostupnost postojećeg servisa, `free -h` i slobodan disk. Ponovi poređenje posle svake faze. Ako status postojećeg servisa odstupa, zaustavi webshop komandom `bash /srv/webshop/webshop-compose.sh stop`.
2. Proveri da `10.203.212.0/28` ne preklapa postojeće rute, VPN ili Docker mreže. Ako se preklapa, izaberi slobodan subnet, dinamički raspon i statičku nginx adresu van tog raspona. Podesi sve tri promenljive iz primera.
3. Ako imaš gotov `webshop-images.tar` za ovaj release, preskoči build. Inače iz korena repozitorijuma izgradi image-e van Hostinger VPS-a. Tagovi moraju odgovarati podešavanjima u `compose.env`.

```bash
docker build --platform linux/amd64 -f dockerfile.api -t webshop-api:first .
docker build --platform linux/amd64 -f dockerfile.frontend -t webshop-frontend:first .
docker save -o webshop-images.tar webshop-api:first webshop-frontend:first
```

4. Prenesi tar, `compose.hostinger.yml`, `nginx/hostinger.conf.template` i `deploy/hostinger/webshop-compose.sh` u odgovarajuća mesta pod `/srv/webshop`. Koristi folder vlasništva admin naloga i pristup samo njemu. Na VPS-u učitaj release image-e komandom `docker load -i /srv/webshop/webshop-images.tar`.
5. Pripremi `/srv/webshop/compose.env` i `/srv/webshop/api.env` po primerima iz `deploy/hostinger`, sa dozvolama `0600`. Za svaku lozinku koristi novu vrednost iz generatora, npr. prefiks `Ws1` plus 32 heks znaka iz `openssl rand -hex 16`. Takve vrednosti bezbedno prolaze Compose interpolaciju i SQL connection string. Čuvaj isti SA i app password kroz redeploy. Postojeći login se ne rotira pri pokretanju migratora. Prva interna proba koristi testni režim plaćanja iz primera.

## Faze na VPS-u

Izvrši komande ispod redom, uz proveru stare produkcije između njih. `prepare` samo povlači zavisne image-e. `data` čeka SQL i Redis. `migrate` primenjuje EF migracije i proverava namenski SQL login za API. `app` podiže API, Angular, nginx i jsreport i čeka HTTP proveru iz nginx kontejnera.

```bash
cd /srv/webshop
bash webshop-compose.sh check
bash webshop-compose.sh prepare
bash webshop-compose.sh data
bash webshop-compose.sh migrate
bash webshop-compose.sh app
bash webshop-compose.sh status
```

Proveri da je stvarna rezerva hosta dovoljna tokom rada SQL-a i PDF rendera. Zaustavi webshop ako stara produkcija degradira, ima neuobičajene restarte, host prijavi OOM, raspoloživa RAM memorija se spusti ispod približno 1,5 GiB ili raspoloživ disk za Docker ispod 20 GiB. Webshop kontejneri u radu imaju zbirni plafon od 4 GiB i 1,5 vCPU. Migrator se pokreće zasebno i koristi dodatne resurse samo dok radi. Nadgledaj rast SQL loga, Redis AOF-a i slika. Čuvaj backup webshopa van VPS-a.

## Provera tunela i kasniji unos podataka

- Dok su podaci prazni i checkout testni, koristi poseban Cloudflare Access za testni hostname. Napravi novi tunel i rutu sa `shop.example.com → http://nginx:80` uz stvarni webshop hostname. Sačuvaj token u `/srv/webshop/tunnel.token` u vlasništvu UID/GID `65532:65532` i sa dozvolom `0400`, pa pokreni `bash webshop-compose.sh publish`. `unpublish` gasi samo connector webshopa.
- Pre javne prodaje uvezi odobrenu SQL kopiju i slike, uz zaustavljene webshop upise i kopiju postojećeg webshop stanja. Ako ručno kreiraš ili vraćaš bazu, proveri mapiranje logina `webshop_app` na korisnika u vraćenoj bazi i stanje EF istorije pre naredne migracije. Testiraj lokalne putanje slika, prijavu, kupovinu, Stripe webhook i generisanje PDF-a. Prvi start ne unosi demo korisnike, proizvode ni opcije dostave.
- Rollback: ugasi webshop rutu ili samo webshop, koristi prethodne image-e ako su kompatibilni sa šemom i čuvaj volumene. Komanda `stop` ne uklanja podatke. Ne koristi host restore, globalno čišćenje, restart Docker servisa ni brisanje volumena u ovoj proceduri.
- Kada ručni proces bude stabilan, GitHub Actions može da izađe sa verzionisanim Linux image-ima i artefaktom. Na deljenom VPS-u zadrži ručni deploy ili eksplicitno izoluj pristup. Članstvo u Docker grupi daje pristup celom hostu.
