# Odabir proizvoda i prikaz materijala

Izmjene su primijenjene lokalno, u bazi `NoliLocal`, na grani `popravke`. Lokalni pregled: <http://localhost:4201/shop?pageSize=100>.

## Prikaz materijala

Gost i prijavljeni kupac vide običan red teksta, na primjer **PLA · Boja po tvom izboru**. U njihovom prikazu nema sklopivog odjeljka „Materijal i dizajn“, oznake „Dizajn:“ niti kontrole za model. Administrator zadržava odjeljak s dizajnerom i kontrolom za privatni model.

Provjereno je stvarno iscrtavanje šablona za sve tri uloge, uz očuvan izbor četiri boje za kupce. U pregledaču je potvrđen običan tekst materijala, bez sklopivog odjeljka i dizajnerske oznake. Provjereni su prikazi na telefonu i računaru. [Mobilni prikaz](material-mobile.jpg) i [prikaz na računaru](material-desktop.jpg) bilježe rezultat.

## Uklonjeni proizvodi

Sa svih poslatih slika prepoznata su **22 različita proizvoda**. Japandi rebrasti pladanj poslat je dvaput i obrađen je jednom. U javnoj ponudi ostaje **56 proizvoda**. [Spisak](../../../production/nana/withdrawn-from-screenshots-2026-12-09.json) čuva nazive, lokalne ID-jeve i oznake slika.

Proizvodi su arhivirani uz očuvane ID-jeve, datoteke i istoriju narudžbi. Njihove zastavice preporuka su isključene, a zaliha postavljena na nulu. ID-jevi, cijene i zalihe svih preostalih proizvoda su očuvani. Fotografije povučenih proizvoda Zephyr vaza, Polica s kukicama za ključeve i Kutija s uzorkom zamijenjene su aktivnim proizvodima u „Našoj priči“. Natpisi novih fotografija nisu odsječeni ni na širinama 320 i 390 px.

## Provjere

- **152 serverska testa** prolaze, uključujući arhiviranje svakog od 22 odabrana proizvoda.
- **85 testova interfejsa** prolazi, uključujući zasebne prikaze za gosta, kupca i administratora.
- Produkcijski Angular build prolazi. Postojeće upozorenje za početni paket ostaje oko 2,17 kB iznad upozoravajućeg praga od 1,20 MB.
- HTTP provjera: svih **48** proizvoda povučenih kroz dosadašnje izbore i pregled vraća 404 za javne detalje i galerije.
- Svih **112** slika preostalih galerija uspješno je preuzeto i dekodirano.
- Katalog u pregledaču s opcijom 100 proizvoda po stranici prikazuje **56** proizvoda.
- `verify_dimensions.py` potvrđuje osam aktivnih proizvoda s izvorima mjera; četiri imaju djelimične mjere. Za 48 proizvoda još nedostaju originalni modeli ili jasne specifikacije.

## Kasnija objava

[2026-12-09-withdraw-screenshots.sql](../../../production/nana/sql/2026-12-09-withdraw-screenshots.sql) primijenjen je lokalno. Skript prepoznaje proizvode po nazivu i putanji izvorne slike, provjerava svih 22 podudaranja i može se ponoviti. Pri objavi ga primijeniti **poslije** ranijih skripti i `2026-12-09-copy-and-images.sql`. Skript za tekstove očekuje stanje prije ovih najnovijih povlačenja i ne pokreće se ponovo poslije njih.

Preostala uputstva i postupak lokalnog administratorskog naloga nalaze se u [uputstvu za admina](../../local-admin-and-print-models.md).
