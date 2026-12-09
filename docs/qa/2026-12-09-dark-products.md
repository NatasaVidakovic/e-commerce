# Uklanjanje crnih i tamnih proizvoda

Pregledano je 112 slika iz tada aktivnih galerija. Po zahtjevu vlasnice povučeno je sedam proizvoda čiji su predmeti na naslovnim fotografijama crni, tamnosmeđi, tamnosivi ili vrlo tamnozeleni:

| Lokalni ID | Proizvod |
|---|---|
| 100 | Japandi svijećnjaci |
| 115 | Rebrasta kutija |
| 142 | Spiralni podmetači |
| 144 | Podmetači u obliku jelke |
| 153 | Ukras s imenom |
| 170 | Držač za salvete u obliku lista monstere |
| 178 | Rebrasta korpica |

Odabir se odnosi na boju predmeta, a ne na tamnu pozadinu ili crni telefon i druge rekvizite na fotografiji. Detalji su u [spisku i razlozima](../../production/nana/withdrawn-dark-products-2026-12-09.json).

U ponudi je **49 proizvoda**. Arhiviranje čuva njihove ID-jeve, datoteke i istoriju narudžbi. Cijene i zalihe preostalih proizvoda ostale su iste. Fotografija tamnih Japandi svijećnjaka na početnoj stranici zamijenjena je svijetlim svijećnjacima koji su i dalje u ponudi; opis slike je usklađen na oba jezika.

Provjere: **159 serverskih testova prolazi**, svih **95 slika** preostalih galerija uspješno je preuzeto i dekodirano, a javni detalji i galerije svih **55** do sada odabranih i povučenih proizvoda vraćaju 404. Provjera izvora mjera potvrđuje osam aktivnih proizvoda s potpunim ili djelimičnim mjerama; za 41 još nedostaju originalni modeli ili specifikacije.

[SQL skript](../../production/nana/sql/2026-12-09-withdraw-dark-products.sql) primijenjen je lokalno i ponovljen bez novih izmjena. Pri kasnijoj objavi slijedi poslije `2026-12-09-withdraw-screenshots.sql`. Provjerava svih sedam podudaranja po nazivu i putanji slike, te prekida transakciju ako podudaranje nije potpuno. Sam push koda ne mijenja produkcijsku bazu.
