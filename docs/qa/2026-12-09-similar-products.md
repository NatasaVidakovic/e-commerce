# Pregled vizuelno sličnih proizvoda

Po zahtjevu vlasnice pregledana je preostala ponuda i povučeno pet modela sličnog izgleda i namjene. U svakoj grupi zadržana je svjetlija ili jednostavnija alternativa s manjom procijenjenom potrošnjom materijala. Procjene gramaže i trajanja preuzete su iz postojećeg kataloga za planiranje štampe.

| Povučen proizvod | Zadržana alternativa | Procjena materijala, povučen → zadržan |
|---|---|---|
| Lampa na tronošcu | Origami lampica | 286 → 32 g |
| Nordijski organizator | Rebrasti organizator za četkice | 188 → 135 g |
| Rebrasti organizator za kozmetiku | Rebrasti organizator za četkice | 186 → 135 g |
| Rebrasta cvjetna posudica | Bloom zdjelica | 64 → 18 g |
| Rebrasta kutijica | Kutija za vatu i štapiće | 249 → 220 g |

[Odabir, obrazloženja i lokalni ID-jevi](../../production/nana/withdrawn-similar-products-2026-12-09.json) bilježe poređenje. U ponudi ostaju **44 proizvoda**.

## Zaštićeni držači za fotografije

Svih pet aktivnih držača ostaje dostupno: držač u obliku srca, rebrasta duga, pleteno srce, cvijet i mašna. Poređenjem potpunih API podataka i galerija prije i poslije izmjene potvrđeno je da nisu promijenjeni. Svi izvorni zapisi kategorije „Okviri za slike“, uključujući ranije povučene okvire, ostali su identični.

## Provjere

- **164 serverska testa** prolaze; provjereno je i arhiviranje svakog od pet odabranih proizvoda.
- Produkcijski Angular build prolazi. Postojeće upozorenje za početni paket ostaje oko 2,17 kB iznad upozoravajućeg praga od 1,20 MB.
- Svih **85 slika** preostalih galerija uspješno je preuzeto i dekodirano.
- Javni detalji i galerije svih **60** proizvoda povučenih kroz dosadašnje odabire i pregled vraćaju 404.
- ID-jevi, cijene i zalihe preostalih aktivnih proizvoda ostali su isti.
- Izvori mjera potvrđeni su za šest aktivnih proizvoda, od kojih četiri imaju djelimične mjere. Za 38 još nedostaju originalni modeli ili specifikacije.

[SQL skript](../../production/nana/sql/2026-12-09-withdraw-similar-products.sql) primijenjen je lokalno. Pri objavi slijedi nakon skripta za tamne proizvode. Provjerava svih pet podudaranja i izričito odbija izmjenu kategorije „Okviri za slike“. Arhiviranje čuva datoteke, ID-jeve i istoriju narudžbi. Uputstvo za redoslijed svih skripti nalazi se u [uputstvu za admina](../local-admin-and-print-models.md).
