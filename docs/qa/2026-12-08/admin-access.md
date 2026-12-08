# Lokalna provjera admina, prijave i kataloga

Izvršeno 08.12.2026. nad `http://localhost:4201`, lokalnim API-jem i bazom `NoliLocal`. Po završnoj instrukciji vlasnika nije izvršeno povezivanje na SSH niti objava izmjena na server.

## Uklanjanje neodgovarajućih proizvoda

Pregledane su naslovne slike svih 86 tada aktivnih proizvoda. Dodatno je povučeno sedam:

| Proizvod | Razlog |
|---|---|
| ZARA vaza | Donji dio proizvoda odsječen je na naslovnoj slici. |
| Saksija od užeta | Biljka dominira slikom; donji dio saksije izlazi iz kadra. |
| Lampa od listića | Više prstenova, nosećih šipki i redova listića; sklapanje i E27 sklop. |
| Saksije na drvenoj šipki | Dodatna šipka od 32 mm i montaža sistema. |
| Zidni nosač za drvene šipke | Dodatne drvene šipke i zidna montaža. |
| Duga rebrasta saksija | Originalna širina 290 mm prelazi navedenu ploču 220 × 220 mm pri 100% veličine. |
| Rebrasta zdjela | Originalni prečnik 250 mm prelazi navedenu ploču 220 × 220 mm pri 100% veličine. |

Katalog sada ima 79 aktivnih proizvoda. Svih 170 jedinstvenih slika aktivnih proizvoda uspješno je preuzeto i dekodirano u lokalnom pregledu. Svih 25 proizvoda povučenih tokom ovog razgovora vraća 404 na javnom endpointu detalja.

## Prijava i odjava

- Navedeni vlasnički nalog lokalno ima Admin ulogu i prolazi prijavu kroz formu.
- Pogrešna lozinka vraća 401. Ispravna lozinka nakon toga vraća uspješnu prijavu.
- Učitavanje profila vraća sve uloge, pa korisnik s više uloga zadržava Admin ovlašćenje.
- Povratak sa prijave na `/admin/catalog/79` radi. Osvježavanje te stranice zadržava prijavljeni nalog i dozvoljeni prikaz.
- Odjava prekida sesiju i briše administratorsko stanje klijenta. Privatni model nakon odjave vraća 401.
- Ispravljen SignalR pregovor: počinje poslije autentifikovanog učitavanja profila i šalje odgovarajući XSRF header. U pregledaču je potvrđena uspostavljena WebSocket veza; nakon ispravke nema novih grešaka u konzoli tokom provjerenog ciklusa prijave.
- Privremeni lokalni nalog kupca korišten je za provjeru zabrane administratorskog pristupa i uklonjen nakon testiranja.

## Vidljivost modela

| Nalog | Kontrola/link u prikazu | Direktni API zahtjev |
|---|---|---|
| Gost | Nisu prikazani | 401 |
| Prijavljen kupac | Nisu prikazani | 403 |
| Admin | Dostupni u detaljima i admin katalogu | 200, `Cache-Control: no-store` |
| Odjavljen admin | Nisu dostupni | 401 |

Kupac ima opis, dimenzije/status mjera, cijenu, četiri boje i galeriju. Posjetom admin URL-u vraća se u prodavnicu. Javna metadata i javni JSON proizvoda nemaju URL modela. Zaštita nije zasnovana samo na skrivanju dugmeta.

## Responsivnost

Kontrola modela provjerena na 320, 390, 768 i 1440 px. Ispravljeno preklapanje naslova i akcija na uskom ekranu administratorskih detalja: akcije sada prelaze u nove redove. Širina stranice ostaje u granicama ekrana.

## Automatske provjere

- Kompletan backend paket: **127/127 prolazi**.
- Ciljani frontend testovi prijave, uloga, odjave, XSRF-a, SignalR-a i privatnih modela: **11/11 prolazi**.
- Kompletan frontend paket: **79/79 prolazi**. U dva ranija testa omiljenih proizvoda usklađen je mock naloga s postojećom metodom `isLoggedIn`; ponašanje favorita nije mijenjano.
- Produkcijski Angular build prolazi. Početni bundle prekoračuje prag upozorenja od 1,20 MB za 548 bajtova; prag greške nije prekoračen.
- Provjera originalnih STL dimenzija i odsustva model URL-ova iz javne metadate prolazi.
- Pri Karma testiranju privremeno je isključeno kopiranje produktnih slika zbog ograničenog C diska. Originalni `angular.json` vraćen je bez sadržajnih izmjena. Slike su nezavisno provjerene HTTP zahtjevima i dekodiranjem.

Nije izvršena narudžba ili plaćanje. Provjera se odnosi na lokalnu prijavu, ovlašćenja, modele i prikaz kataloga; lokalni Redis za čuvanje korpe ostaje van ovog prolaza.

Uputstvo za nalog i kasniju objavu: [local-admin-and-print-models.md](../../local-admin-and-print-models.md).

![Admin model na telefonu](screenshots/admin-model-mobile.jpg)
