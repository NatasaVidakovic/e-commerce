# Lokalni administrator i modeli za štampu

Lokalni sajt: `http://localhost:4201`. Baza: `NoliLocal` na lokalnom `SQLEXPRESS` serveru.

Nalog `natasa.vidakovic97@gmail.com` ima ulogu **Admin** i podešen je s lozinkom koju je vlasnik naveo u razgovoru. Prijava, osvježavanje zaštićene stranice i odjava provjereni su lokalno. Lozinka nije upisana u izvorni kod; u bazi se čuva Identity hash.

## Pregled modela

- Admin: **Administracija → Katalog → detalji proizvoda → Model za štampu**. Ista kontrola dostupna je u „Materijal i dizajn“ na javnoj stranici proizvoda kada je prijavljen admin.
- Kupac i gost: opis, potvrđene mjere odnosno njihov status, cijena, boje i slike ostaju dostupni. Materijal je prikazan kao običan tekst, na primjer „PLA · Boja po tvom izboru“. Nema sklopivog odjeljka, oznake „Dizajn:“ ni kontrole za preuzimanje modela.
- `GET /api/admin/products/{id}/print-model` provjerava serversku ulogu Admin. Gost dobija 401, običan korisnik 403, admin 200. Odgovor se ne kešira.
- URL-ovi modela više nisu dio javnog `nana-product-data.ts` fajla ili frontend paketa. Generišu se u privatni API resurs `Infrastructure/Data/SeedData/nana-print-models.json` iz izvornog kataloga.

## Jednokratno podešavanje naloga

API ima eksplicitnu komandu `dotnet API.dll --provision-admin`. Traži `ADMIN_USER_EMAIL` i `ADMIN_USER_PASSWORD` kroz okruženje i koristi trenutno podešenu konekciju baze. Komanda kreira nalog ako nedostaje ili podešava traženu lozinku i Admin ulogu postojećem nalogu iste adrese. Čuva njegov ID, profil i druge uloge. Normalno pokretanje aplikacije ne izvršava ovu komandu i ne resetuje lozinke.

Nalog iz lokalne baze **ne prenosi se Git pushom ili objavom aplikacije**. Za drugu bazu nalog treba zasebno podesiti tom komandom uz odgovarajuću konekciju i privremeno proslijeđene podatke. Komanda nije javni HTTP endpoint i ne ispisuje lozinku.

## Katalog nakon pregleda

Aktivno je **49 proizvoda**. Prvobitna povlačenja, naknadni pregled, [odabir 22 proizvoda sa slika](../production/nana/withdrawn-from-screenshots-2026-12-09.json) i [sedam crnih ili tamnih proizvoda](../production/nana/withdrawn-dark-products-2026-12-09.json) primijenjeni su lokalno. ID-jevi, cijene i zalihe aktivnih proizvoda, istorija narudžbi i izvorne datoteke ostaju sačuvani. Fotografije povučenih proizvoda zamijenjene su i u statičnim odjeljcima sajta.

Za postojeću bazu pri kasnijoj objavi redom primijeniti skripte koji još nisu primijenjeni: dodavanje držača fotografija, dodavanje sitnica, prvobitnih 18 povlačenja, sedam povlačenja nakon pregleda, `2026-12-09-copy-and-images.sql`, [2026-12-09-withdraw-screenshots.sql](../production/nana/sql/2026-12-09-withdraw-screenshots.sql) i [2026-12-09-withdraw-dark-products.sql](../production/nana/sql/2026-12-09-withdraw-dark-products.sql). Svi su u `production/nana/sql`. Sam deploy aplikacije ne ažurira postojeći katalog. Skript za tekstove očekuje stanje prije najnovijih povlačenja, pa redoslijed mora biti očuvan. Skripti u slučaju nepotpunog podudaranja prekidaju cijelu transakciju. Završni skripti povlačenja mogu se ponoviti.

Potvrđene mjere nakon povlačenja postoje za osam aktivnih proizvoda, četiri od njih djelimično. Za 41 proizvod još nedostaju originalni modeli ili potpune specifikacije. Brojke se ne procjenjuju iz slika. Spisak je u [Dimenzije-proizvoda.md](../production/nana/Dimenzije-proizvoda.md).
