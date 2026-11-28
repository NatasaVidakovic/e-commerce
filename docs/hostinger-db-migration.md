# Prenos WebShop baze sa drugog laptopa na Hostinger

Runbook za agenta. Cilj je samo **MSSQL na `srv2138321` → `webshop-prod` → servis `sql` → baza `WebShop`**. Supabase, Postgres, `cloudflared-studio` i ostale projekte ostavi netaknute. Bez `WITH REPLACE`, uzastopnih migracija u paraleli, brisanja baza ili volumena i globalnih Docker operacija.

## 1. Sačuvaj izvor

- Identifikuj SQL Server instancu i webshop bazu na drugom laptopu. Ako izvor nije jasan, stani. Potvrdi verziju izvora i cilja. Cilj je SQL Server 2022 Express (16.x, limit 10 GB podataka po bazi). Backup sa novije glavne verzije ili sa nepodržanim funkcijama ne uvozi.
- Ako izvor prima upise, zaustavi ih pre finalnog backupa. Zabeleži UTC vreme, broj redova u `dbo.Products`, `dbo.Orders`, `dbo.AspNetUsers` i sortirane ID-eve iz `dbo.__EFMigrationsHistory`.
- Koristi novu putanju dostupnu SQL servisu. Ako je odobreni full `.bak` već spreman, proveri njegovo poreklo i vreme.

```sql
BACKUP DATABASE [IZVORNA_BAZA]
TO DISK = N'PUTANJA_DO_NOVOG_WEBSHOP_BACKUPA.bak'
WITH COPY_ONLY, CHECKSUM, STATS = 5;
```

Zabeleži SHA-256 na laptopu (`Get-FileHash -Algorithm SHA256`). Backup s podacima korisnika drži van Git-a i javnih foldera. Slike se prenose odvojeno.

## 2. Obnovi u odvojenu bazu

Potvrdi SSH fingerprint iz pouzdanog izvora pre prve veze. Sledeće pomoćne komande koristi u istoj Bash sesiji na VPS-u. Pokreći SQL sa `sql < upit.sql` i stani na nenultom izlazu. Lozinka ostaje unutar SQL kontejnera.

```bash
test "$(hostname -s)" = srv2138321 || exit 1
cd /srv/webshop || exit 1
exec 9>/srv/webshop/.db-migration.lock
flock -n 9 || exit 1
d() { env -u DOCKER_HOST -u DOCKER_CONTEXT docker --host unix:///var/run/docker.sock "$@"; }
c() { d compose -p webshop-prod --project-directory /srv/webshop \
  --env-file /srv/webshop/compose.env -f /srv/webshop/compose.hostinger.yml "$@"; }
ws() { bash /srv/webshop/webshop-compose.sh "$@"; }
SQL="$(c ps -q sql)" || exit 1
test -n "$SQL" || exit 1
test "$(d inspect --format '{{index .Config.Labels "com.docker.compose.project"}}/{{index .Config.Labels "com.docker.compose.service"}}' "$SQL")" = 'webshop-prod/sql' || exit 1
sql() {
  d exec -i "$SQL" sh -ec 'export SQLCMDPASSWORD="$MSSQL_SA_PASSWORD"; exec /opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -C -b -d master'
}
```

- Zabeleži dostupnost, ID-eve, početak rada i restart brojače postojećih Supabase kontejnera. Radi van vršnog opterećenja. Na Docker particiji ostavi najmanje 20 GiB slobodno nakon kopija i obnove svih fajlova. Prati `MemAvailable` i dostupnost postojećeg servisa. Stani ako RAM rezerva padne ispod 1,5 GiB, disk ispod 20 GiB ili postojeći servis degradira. Tek posle provere prostora prenesi `.bak` kroz SCP/SFTP u privatni direktorijum na VPS-u i uporedi `sha256sum` sa hashom sa laptopa.
- Odaberi jedinstveni UTC `ID`, npr. `20261128_153000`. Zameni oznake u primerima. Potvrdi da baze i fizički fajlovi sa tim ID-em još ne postoje. U SQL kontejneru napravi `/var/opt/mssql/backup/webshop-ID` (dozvola `0700`) i kopiraj `.bak` kao `source.bak` pomoću `d cp`. Direktorijum i fajl moraju biti u vlasništvu `mssql`, a fajl mora imati dozvolu `0600`. Proveri SHA-256 i u kontejneru.
- Izvrši `RESTORE HEADERONLY` i proveri naziv izvora, full backup, datum i `Position`. Iz `RESTORE FILELISTONLY` uzmi sva logička imena i veličine i potvrdi rezervu diska pre restore-a. Pokreni `RESTORE VERIFYONLY` sa istim `FILE`, `CHECKSUM` i svim `MOVE` opcijama, pa restore:

```sql
RESTORE DATABASE [WebShop_import_ID]
FROM DISK = N'/var/opt/mssql/backup/webshop-ID/source.bak'
WITH FILE = BROJ_BACKUP_SETA, CHECKSUM, RECOVERY,
  MOVE N'LOGICKI_DATA' TO N'/var/opt/mssql/data/WebShop_import_ID.mdf',
  MOVE N'LOGICKI_LOG'  TO N'/var/opt/mssql/data/WebShop_import_ID_log.ldf';
-- U klauzulu WITH dodaj po jedan MOVE za svaki drugi fajl iz FILELISTONLY.
```

Pokreni `DBCC CHECKDB ([WebShop_import_ID]) WITH PHYSICAL_ONLY, NO_INFOMSGS`. Potvrdi očekivane brojeve redova. Popunjena, sortirana EF istorija obnovljene baze mora biti tačan prefiks sortirane istorije sadašnje `WebShop` baze. Stani ako istorija nedostaje, ima rupa ili nepoznate migracije. U obnovljenoj bazi mapiraj postojeći login sa `ALTER USER [webshop_app] WITH LOGIN = [webshop_app]`, ili `CREATE USER [webshop_app] FOR LOGIN [webshop_app]` ako korisnik nedostaje. Ako nedostaju, dodeli samo `db_datareader` i `db_datawriter` pomoću `ALTER ROLE ... ADD MEMBER [webshop_app]`. Zaustavi prebacivanje ako nalog ima `db_owner` ili šire privilegije. Proveri čitanje kroz `EXECUTE AS LOGIN = 'webshop_app'`, zatim `REVERT`.

## 3. Prebaci, proveri, zadrži povratak

1. Zabeleži da li webshop tunel radi. U terminu za prebacivanje pokreni `ws unpublish` i `c stop api`. Potvrdi mirovanje upisa. Napravi zaseban `COPY_ONLY, CHECKSUM` backup trenutne baze `WebShop`, proveri ga i kopiraj van VPS-a. Ponovo proveri postojeći servis.
2. U jednoj SQL sesiji iz `master` preimenuj `WebShop` u `WebShop_pre_ID`, zatim `WebShop_import_ID` u `WebShop`. Za svaku zamenu izvrši `ALTER DATABASE [staro] SET SINGLE_USER WITH ROLLBACK IMMEDIATE`, `ALTER DATABASE [staro] MODIFY NAME = [novo]`, pa `ALTER DATABASE [novo] SET MULTI_USER`. Ako je `AUTO_UPDATE_STATISTICS_ASYNC` uključen, isključi ga pre preimenovanja i vrati vrednost posle. Posle svake zamene proveri imena i statuse u `sys.databases`. Postavi `ALTER LOGIN [webshop_app] WITH DEFAULT_DATABASE = [WebShop]`.
3. Pokreni `ws migrate` pa `ws app`. Potvrdi EF istoriju, broj redova i katalog bez upisa. Za proveru kataloga:

```bash
c exec -T nginx wget -q -T 25 -O - '--header=Host: shop.thesmartflow.net' \
  http://127.0.0.1/api/products
```

4. Kad potvrdiš webshop i postojeći servis, vrati prethodno stanje webshop tunela (`ws publish` samo ako je ranije radio) i proveri javni HTTPS i prijavu. Prijavi stvarne rezultate i eventualne putanje slika koje treba popraviti. Naplata se podešava odvojeno.
5. Ako provera padne **pre otvaranja upisa**, ostavi tunel ugašen, zaustavi API i iz `sys.databases` proveri koja zamena je zaista izvršena. Novi `WebShop`, ako je već preimenovan, pomeri u slobodan `WebShop_failed_ID`. Vrati `WebShop_pre_ID` u `WebShop` istim redosledom, potvrdi `MULTI_USER` i login, pa vrati API i prethodno stanje tunela. Ako stari `WebShop` nije preimenovan, samo potvrdi `MULTI_USER` pre starta. Posle novih upisa, prvo ih zaustavi, sačuvaj novi backup i uskladi podatke pre vraćanja. Zadrži staru bazu i backup do potvrde vlasnika.

[Restore sa MOVE](https://learn.microsoft.com/en-us/sql/relational-databases/backup-restore/restore-a-database-to-a-new-location-sql-server?view=sql-server-ver16) · [Preimenovanje baze](https://learn.microsoft.com/en-us/sql/relational-databases/databases/rename-a-database?view=sql-server-ver16) · [SQL Server 2022 Express limiti](https://learn.microsoft.com/en-us/sql/linux/sql-server-linux-editions-and-components-2022?view=sql-server-ver16)
