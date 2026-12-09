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

Broj aktivnih proizvoda: **39**. Prvobitna povlačenja, naknadni pregled, [odabir sa slika](../production/nana/withdrawn-from-screenshots-2026-12-09.json), [tamni proizvodi](../production/nana/withdrawn-dark-products-2026-12-09.json) i [pet vizuelno sličnih modela](../production/nana/withdrawn-similar-products-2026-12-09.json) primijenjeni su lokalno. Svih pet aktivnih držača za fotografije je sačuvano bez izmjena podataka ili galerija. ID-jevi, cijene i zalihe ostalih aktivnih proizvoda, istorija narudžbi i izvorne datoteke ostaju sačuvani.

Nova verzija API-ja pri pokretanju automatski primjenjuje svaku odobrenu reviziju kataloga jednom, uključujući produkciju u kojoj su demo seed i automatske migracije isključeni. Postupak radi samo nad postojećom Nana prodavnicom i poznatim Nana putanjama slika. Stari nazivi služe za očuvanje ID-jeva, jedanaest novih sitnica dodaje se ako nedostaje, a odbačeni proizvodi dobijaju arhivski status. Cijene i zalihe zadržanih proizvoda ostaju iste. Revidirani opisi i galerije usklađuju se s katalogom, uz očuvane zasebne administratorske fotografije. Revizija se zapisuje u `NanaCatalogAppliedRevision` u istoj transakciji; kasnija pokretanja ne prepisuju administratorske izmjene. Ručno arhivirani proizvodi se ne vraćaju.

Raniji SQL skripti u `production/nana/sql` ostaju istorija i ručna alternativa za starije izdanje API-ja. Ne treba ih pokretati poslije automatskog usklađivanja: skript za tekstove očekuje stanje prije povlačenja. Novi postupak ne zahtijeva promjenu šeme ni ručnu SSH prijavu.

Potvrđene mjere nakon povlačenja postoje za četiri aktivna proizvoda, tri od njih djelimično. Za 35 proizvoda još nedostaju originalni modeli ili potpune specifikacije. Brojke se ne procjenjuju iz slika. Spisak je u [Dimenzije-proizvoda.md](../production/nana/Dimenzije-proizvoda.md).
