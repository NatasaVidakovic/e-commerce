# Provjera prodavnice · 08.12.2026.

Provjeren lokalni frontend na `http://localhost:4201` i API na `https://localhost:5001`, uz postojeću lokalnu SQL Server bazu. Produkcija nije mijenjana ovim pregledom. Sirovi rezultati mjerenja rasporeda su u [viewport-checks.json](viewport-checks.json).

## Prikaz na različitim ekranima

| Širina | Početna | Prodavnica | Detalji | Personalizacija | Naša priča | Prazna korpa |
|---|---|---|---|---|---|---|
| 320 px | prolazi | prolazi | prolazi | prolazi | prolazi | prolazi |
| 360 px | prolazi | prolazi | prolazi | prolazi | prolazi | prolazi |
| 390 px | prolazi | prolazi | prolazi | prolazi | prolazi | prolazi |
| 768 px | prolazi | prolazi | prolazi | prolazi | prolazi | prolazi |
| 1024 px | prolazi | prolazi | prolazi | prolazi | prolazi | prolazi |
| 1440 px | prolazi | prolazi | prolazi | prolazi | prolazi | prolazi |
| 1920 px | prolazi | prolazi | prolazi | prolazi | prolazi | prolazi |

Prolazi znači: nema horizontalnog prelijevanja stranice, preklapanja provjerenih naslova sa dugmadima, odsječenih oznaka mjera ili polja za personalizaciju. Ovo je provjera u desktop pregledaču uz promjenu veličine prozora, a ne test na svakom fizičkom uređaju ili operativnom sistemu.

## Labele, opisi i dugmad

- Ispravljeni odsječeni nazivi kategorija u filteru na 320 px. Dugim nazivima omogućen je prelazak u dva reda; donje dugme filtera ostaje dostupno, a sadržaj se zasebno skroluje.
- Dugmad kartica imaju visinu najmanje 44 px do 1023 px širine; zadržana je poravnatost kartica po redovima. Na širokim ekranima zadržan je postojeći diskretni stil od 36 px.
- Dugme početne galerije vidljivo je i bez prelaska mišem na telefonima. Postojeće pravilo za uređaje bez hovera ostaje aktivno.
- Dugme na detaljima proizvoda visoko je 48 px na svim provjerenim širinama. Mobilna traka ostaje pri dnu; količina, naziv dugmeta i srce staju i na 320 px.
- Personalizacija: prazan naziv onemogućava dodavanje; nakon upisa „Aleksandra“ dugme postaje dostupno, boja „Maslinasta“ može se izabrati, a količina povećati na 2. Polje i pomoćni tekst ne izlaze iz rasporeda.

## Slike i povučeni proizvodi

Provjerene su sve **186 jedinstvene naslovne i galerijske slike 86 aktivnih lokalnih proizvoda**: HTTP zahtjev uspijeva i dekodiranje slike prolazi. Galerija lampe otvara se u uvećanom prikazu, prelazi sa slike 1 na sliku 2 i zatvara se. U provjerenim prikazima nema slomljenih slika.

Sva **18 povučena proizvoda** vraćaju HTTP 404 na javnom endpointu detalja. Iz „Naše priče“ uklonjena je fotografija povučene zidne saksije i zamijenjena aktivnom mačka saksijom. Arhiviranje čuva ID-jeve, slike i istoriju narudžbi.

## Fontovi i ikonice

Zadržan je par brenda: Delius za glavne naslove, Nunito Sans za tekst, forme i kontrole. Navigacija, kartice, dugmad za korpu, boje i koraci priče koriste postojeće maslinaste SVG ikonice sa tankom linijom. Nisu uočeni neispravni znakovi ili zamijenjeni fontovi u provjerenim prikazima.

## Naša priča

Srpski tekst sada glasi **„Spakujemo ga u kutiju.“** Engleski prevod je usklađen. Potvrđeno u prikazu na svih sedam širina.

## Precizne dimenzije

Unesene su potvrđene mjere za **13 proizvoda**: osam ima potvrđene spoljašnje mjere, pet ima djelimične podatke. Tri proizvoda provjerena su direktnim mjerenjem granica originalnih STL fajlova iz foldera koji je vlasnik naveo; sačuvani su SHA-256 otisci. Ostale mjere preuzete su iz specifikacija autora.

Visina, širina, dubina i spoljašnji prečnik imaju zasebne oznake i jedinicu mm. Unutrašnji otvor saksije i sjenilo lampe označeni su izričito; nisu prikazani kao ukupne mjere proizvoda. Dimenzije se odnose na originalni model pri potvrđenih 100% skale. Za **73 proizvoda** još nema dovoljno podataka; detalji jasno navode da tačne mjere nisu potvrđene. Potpun spisak i izvori su u [Dimenzije-proizvoda.md](../../../production/nana/Dimenzije-proizvoda.md).

## Korpa i ograničenja provjere

Prazna korpa prikazuje poruku i dugme za nastavak kupovine na svim širinama. Lokalni Redis servis na portu 6381 nije dostupan, pa zahtjev za dodavanje vraća 503. Popunjena korpa i uspješno čuvanje stavke nisu potvrđeni. Nije poslata narudžba niti izvršeno plaćanje. Nakon završetka zahtjeva poruka prazne korpe osvježila se bez dodatnog klika; nije potvrđen zaseban problem Angular osvježavanja.

## Automatske provjere

- 26 ciljanih backend testova kataloga prolazi, uključujući nove slučajeve povlačenja 146, 149 i 99.
- Dva postojeća Jasmine testa paginacije prolaze preko Node adaptera za stvarne TS fajlove. Pun Karma paket nije izvršen u ovom prolazu zbog nedostatka prostora na C disku.
- `python production/nana/verify_dimensions.py` potvrđuje izvore, pozitivne vrijednosti, SHA-256 i slaganje objavljenih mjera sa tri originalna STL modela.
- Angular development build prolazi sa izlazom na D disku.
- Angular production build prolazi. Postojeći prag upozorenja za početni bundle od 1,20 MB prekoračen je za 412 bajtova; prag greške nije prekoračen.
- `git diff --check` prolazi.

## Snimci prikaza

- [Početna, desktop](screenshots/home-desktop.jpg)
- [Prodavnica, telefon](screenshots/shop-mobile.jpg)
- [Filter, telefon](screenshots/filters-mobile.jpg)
- [Dimenzije, telefon](screenshots/dimensions-mobile.jpg)
- [Personalizacija, telefon](screenshots/personalization-mobile.jpg)
- [Naša priča, telefon](screenshots/about-mobile.jpg)

Za produkciju su i dalje potrebni isporuka aplikacije/slika i primjena pripremljenog SQL skripta za povučene proizvode. Push grane sam po sebi ne mijenja objavljenu prodavnicu.
