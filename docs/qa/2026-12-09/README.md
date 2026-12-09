# Provjera teksta i fotografija

Sve izmjene primijenjene su lokalno, na grani `popravke`, uz bazu `NoliLocal` i sajt <http://localhost:4201>. Objavu obavlja vlasnica.

## Jezik

Pregledano je 1.869 tekstualnih poruka interfejsa. Ispravljeno je 580 poruka: srpska ijekavica, pravopis, interpunkcija, navodnici, velika slova, dosljedno obraćanje i jednostavnije formulacije. Ključevi srpskog i engleskog prevoda su usklađeni; oznake promjenljivih vrijednosti su očuvane.

Prepravljeni su opisi tadašnjih 79 aktivnih proizvoda, a 24 naziva su pojednostavljena. Zidna kuka je zatim povučena, pa je ostalo 78 aktivnih proizvoda. Stari nazivi ostaju kao interni podaci za prepoznavanje postojećih zapisa, uz očuvanje ID-jeva.

Cijene koriste decimalni zarez u srpskom prikazu i razmak ispred oznake KM. Datumi i birač datuma koriste srpski latinični lokalitet za BiH. Lokalizovane su preostale oznake dostupnosti i početnog učitavanja, a oznaka „OFF“ uklonjena je uz procenat popusta. U „Našoj priči“ piše „Spakujemo ga u kutiju“. Kraći natpis „Saksija“ staje u okvir fotografije na telefonu, uz puni naziv u opisu slike.

## Fotografije

Vizuelno je pregledano 237 različitih izvornih i prethodno korišćenih slika. Iz galerija je uklonjen 31 slab sekundarni prikaz i 43 stara studijska prikaza. Promijenjene su dvije naslovne fotografije: Japandi jelka i stalak za gumice u obliku balerine. Fotografija ranije povučene saksije na početnoj stranici zamijenjena je mini vazom s magnetom.

Zidna kuka (185) povučena je jer je zaklonjena odjećom na svim dostupnim fotografijama. Ukupno je javno povučeno 26 proizvoda iz odabira vlasnice i naknadnog pregleda. Arhiviranje čuva istoriju narudžbi i datoteke. [Odabir slika](../../../production/nana/image-quality-review-2026-12-09.json) bilježi uklonjene prikaze.

Svih 159 slika u aktivnim galerijama preuzeto je s lokalnog sajta i uspješno dekodirano. Javni detalji i galerije svih 26 povučenih proizvoda vraćaju 404. Odabrane slike i redoslijed odgovaraju izvornom katalogu. Prikaz glavnih slika koristi `contain`, da cijeli proizvod ostane vidljiv.

## Prikaz na ekranima

Provjereni su prikazi na širinama 320, 390, 768 i 1.440 px: katalog, filteri, detalji, dugački nazivi, opis, izbor boje, dugme „Dodaj u korpu“ i „Naša priča“. Nije uočeno preklapanje teksta ili vodoravno širenje stranice. Dugme za korpu i izbor boje ostaju dostupni na uskom ekranu. [Mobilni katalog](catalog-mobile.jpg) prikazuje rezultat provjere.

## Prijava i administratorski modeli

Postojeći lokalni admin ostaje podešen. Provjereni su učitavanje administratorskih detalja i privatnog linka nakon preimenovanja proizvoda (Talasasta lampa, 83), te odjava i uklanjanje privatnog linka iz javnog prikaza. Autorizacija je dodatno pokrivena postojećim serverskim i komponentnim testovima. [Uputstvo za admina](../../local-admin-and-print-models.md) objašnjava postupak kasnije objave.

## Provjere i objava

- Serverski testovi: **130 uspješnih**, bez preskočenih.
- Testovi korisničkog interfejsa: **82 uspješna**, uključujući format cijene i promjenu jezika.
- Produkcijski Angular build: uspješan. Postojeće upozorenje za početni paket iznosi oko 2,17 kB preko upozoravajućeg praga od 1,20 MB; prag za grešku nije prekoračen.
- Ponovljena primjena SQL skripta ne dodaje duple slike i ne briše dodatne reference.
- Potvrđeno je očuvanje ID-jeva, cijena i zaliha svih 78 aktivnih proizvoda.
- `verify_dimensions.py`: provjereno 10 proizvoda s izvorima mjera. Za 68 još trebaju originalni modeli ili specifikacije; pet od deset izmjerenih ima djelimično potvrđene mjere. Dimenzije se ne zaključuju iz fotografija.
- Javni podaci kataloga ne sadrže URL-ove za preuzimanje modela.

Za postojeću bazu, poslije ranijih skripti kataloga, primijeniti [2026-12-09-copy-and-images.sql](../../../production/nana/sql/2026-12-09-copy-and-images.sql). Skript je provjeren lokalno; čuva zalihe i cijene aktivnih proizvoda i prepoznaje stare i nove nazive. U slučaju nepotpunog podudaranja prekida cijelu transakciju. Objavljivanje koda samo po sebi ne mijenja postojeću bazu niti prenosi lokalni admin nalog.
