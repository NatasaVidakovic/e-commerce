# Lokalni administrator i modeli za štampu

Lokalni sajt: `http://localhost:4201`. Baza: `NoliLocal` na lokalnom `SQLEXPRESS` serveru.

Nalog `natasa.vidakovic97@gmail.com` ima ulogu **Admin** i podešen je s lozinkom koju je vlasnik naveo u razgovoru. Prijava, osvježavanje zaštićene stranice i odjava provjereni su lokalno. Lozinka nije upisana u izvorni kod; u bazi se čuva Identity hash.

## Pregled modela

- Admin: **Administracija → Katalog → detalji proizvoda → Model za štampu**. Ista kontrola dostupna je u „Materijal i dizajn“ na javnoj stranici proizvoda kada je prijavljen admin.
- Kupac i gost: opis, potvrđene mjere odnosno njihov status, cijena, boje i slike ostaju dostupni. Link za model i kontrola za njegovo preuzimanje nisu prikazani.
- `GET /api/admin/products/{id}/print-model` provjerava serversku ulogu Admin. Gost dobija 401, običan korisnik 403, admin 200. Odgovor se ne kešira.
- URL-ovi modela više nisu dio javnog `nana-product-data.ts` fajla ili frontend paketa. Generišu se u privatni API resurs `Infrastructure/Data/SeedData/nana-print-models.json` iz izvornog kataloga.

## Jednokratno podešavanje naloga

API ima eksplicitnu komandu `dotnet API.dll --provision-admin`. Traži `ADMIN_USER_EMAIL` i `ADMIN_USER_PASSWORD` kroz okruženje i koristi trenutno podešenu konekciju baze. Komanda kreira nalog ako nedostaje ili podešava traženu lozinku i Admin ulogu postojećem nalogu iste adrese. Čuva njegov ID, profil i druge uloge. Normalno pokretanje aplikacije ne izvršava ovu komandu i ne resetuje lozinke.

Nalog iz lokalne baze **ne prenosi se Git pushom ili objavom aplikacije**. Za drugu bazu nalog treba zasebno podesiti tom komandom uz odgovarajuću konekciju i privremeno proslijeđene podatke. Komanda nije javni HTTP endpoint i ne ispisuje lozinku.

## Katalog nakon pregleda

Aktivno je **78 proizvoda**. Sedam dodatno povučenih proizvoda i razlozi nalaze se u [reviewed-withdrawals-2026-12-08.json](../production/nana/reviewed-withdrawals-2026-12-08.json). Poslije pregleda fotografija povučena je i zidna kuka (185), jer je proizvod zaklonjen na svim dostupnim slikama. Odabir slika i novi tekstovi primijenjeni su lokalno pomoću [skripta za tekstove i galerije](../production/nana/sql/2026-12-09-copy-and-images.sql). ID-jevi, cijene i zalihe aktivnih proizvoda, istorija narudžbi i izvorne datoteke ostaju sačuvani.

Za postojeću bazu pri kasnijoj objavi redom primijeniti skripte koji još nisu primijenjeni: dodavanje držača fotografija, dodavanje sitnica, prvobitnih 18 povlačenja, sedam povlačenja nakon pregleda i na kraju `2026-12-09-copy-and-images.sql`. Svi su u `production/nana/sql`. Sam deploy aplikacije ne ažurira postojeći katalog. Završni skript traži svih 78 aktivnih proizvoda i zidnu kuku, prepoznaje stare i nove nazive, a u slučaju nepotpunog podudaranja prekida cijelu transakciju.

Potvrđene mjere nakon povlačenja postoje za 10 aktivnih proizvoda, pet od njih djelimično. Za 68 proizvoda još nedostaju originalni modeli ili potpune specifikacije. Brojke se ne procjenjuju iz slika. Spisak je u [Dimenzije-proizvoda.md](../production/nana/Dimenzije-proizvoda.md).
