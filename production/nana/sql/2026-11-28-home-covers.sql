-- 28.11.2026: home covers made from the real photos (make_home_covers.py): each first photo is a real
-- photo of the print, cropped square and graded to one light cream tone. The earlier cut-out studio covers
-- (*-studio.png / .webp) leave the galleries; the original photos stay after the cover.
-- Mirrors what NanaDecorCatalogSeed does with PrimaryImage. Safe to run twice. Run against the WebShop database.
SET XACT_ABORT ON;
BEGIN TRANSACTION;
DECLARE @covers TABLE (Name nvarchar(200) NOT NULL, Url nvarchar(400) NOT NULL);
INSERT @covers (Name, Url) VALUES
  (N'Cumulis lampa', N'/brand/nana/products/decor/cumulis-lampa-cover.jpg'),
  (N'Lampa na tronošcu', N'/brand/nana/products/decor/tronozac-lampa-cover.jpg'),
  (N'Rebrasta LED lampa', N'/brand/nana/products/decor/rebrasta-led-lampa-cover.jpg'),
  (N'Lampa od listića', N'/brand/nana/products/decor/lisnata-lampa-cover.jpg'),
  (N'Valovita lampa', N'/brand/nana/products/decor/valovita-lampa-cover.jpg'),
  (N'Origami lampica', N'/brand/nana/products/decor/origami-lampica-cover.jpg'),
  (N'Saćasta vaza', N'/brand/nana/products/decor/curved-vaza-cover.jpg'),
  (N'Zephyr vaza', N'/brand/nana/products/decor/zephyr-vaza-cover.jpg'),
  (N'ZARA vaza', N'/brand/nana/products/decor/zara-vaza-cover.jpg'),
  (N'Aurelia vaze', N'/brand/nana/products/decor/aurelia-vaza-cover.jpg'),
  (N'Rebrasta vaza', N'/brand/nana/products/decor/rebrasta-vaza-cover.jpg'),
  (N'Japandi set', N'/brand/nana/products/decor/japandi-set-cover.jpg'),
  (N'Geometrijske saksije', N'/brand/nana/products/decor/geometrijska-saksija-cover.jpg'),
  (N'Duga rebrasta saksija', N'/brand/nana/products/decor/duga-saksija-cover.jpg'),
  (N'Mačka saksija', N'/brand/nana/products/decor/macka-saksija-cover.jpg'),
  (N'Zidna saksija', N'/brand/nana/products/decor/zidna-saksija-cover.jpg'),
  (N'Jastučasta saksija', N'/brand/nana/products/decor/jastucasta-saksija-cover.jpg'),
  (N'Rebrasta zdjela', N'/brand/nana/products/decor/rebrasta-zdjela-cover.jpg'),
  (N'Mrežasta zdjela', N'/brand/nana/products/decor/mrezasta-zdjela-cover.jpg'),
  (N'Okrugla posudica', N'/brand/nana/products/decor/okrugla-posudica-cover.jpg'),
  (N'Posudica srce', N'/brand/nana/products/decor/posudica-srce-cover.jpg'),
  (N'Japandi svijećnjaci', N'/brand/nana/products/decor/japandi-svijecnjak-cover.jpg'),
  (N'Svijećnjaci štapići', N'/brand/nana/products/decor/svijecnjaci-stapici-cover.jpg'),
  (N'Rebrasta jelka lampa', N'/brand/nana/products/decor/rebrasta-jelka-cover.jpg'),
  (N'Japandi jelka', N'/brand/nana/products/decor/japandi-jelka-cover.jpg'),
  (N'Spiralna jelka', N'/brand/nana/products/decor/spiralna-jelka-cover.jpg'),
  (N'Origami zvijezda', N'/brand/nana/products/decor/origami-zvijezde-cover.jpg'),
  (N'Čipkasta pahulja', N'/brand/nana/products/decor/cipkasta-pahulja-cover.jpg'),
  (N'Zvjezdasta pahulja', N'/brand/nana/products/decor/zvjezdasta-pahulja-cover.jpg'),
  (N'Listić posudice', N'/brand/nana/products/decor/listic-posudice-cover.jpg'),
  (N'Rebrasta kutija', N'/brand/nana/products/decor/rebrasta-kutija-cover.jpg'),
  (N'Kutija s ladicama', N'/brand/nana/products/decor/kutija-ladice-cover.jpg'),
  (N'Stalak za ogrlice', N'/brand/nana/products/decor/stalak-ogrlice-cover.jpg'),
  (N'Konus za prstenje', N'/brand/nana/products/decor/konus-prstenje-cover.jpg'),
  (N'Rebrasta kutijica', N'/brand/nana/products/decor/rebrasta-kutijica-cover.jpg'),
  (N'Kutija s uzorkom', N'/brand/nana/products/decor/kutija-uzorak-cover.jpg'),
  (N'Kutija sa šarkom', N'/brand/nana/products/decor/kutija-sarka-cover.jpg'),
  (N'Rebrasta čaša za četkice', N'/brand/nana/products/decor/rebrasta-casa-cover.jpg'),
  (N'Torbica za četkice', N'/brand/nana/products/decor/torbica-cetkice-cover.jpg'),
  (N'Nordijski organizer', N'/brand/nana/products/decor/nordijski-organizer-cover.jpg'),
  (N'Kutija za vatu i štapiće', N'/brand/nana/products/decor/organizer-vata-cover.jpg'),
  (N'Rebrasti organizer za četkice', N'/brand/nana/products/decor/rebrasti-organizer-cover.jpg'),
  (N'Balerina za gumice', N'/brand/nana/products/decor/balerina-gumice-cover.jpg'),
  (N'Stalak za gumice', N'/brand/nana/products/decor/stalak-gumice-cover.jpg'),
  (N'Biserni okvir', N'/brand/nana/products/decor/biserni-okvir-cover.jpg'),
  (N'Instax okvir', N'/brand/nana/products/decor/instax-okvir-cover.jpg'),
  (N'Srce za polaroid', N'/brand/nana/products/decor/srce-polaroid-cover.jpg'),
  (N'Kumo okvir', N'/brand/nana/products/decor/kumo-okvir-cover.jpg'),
  (N'Stalak za slušalice', N'/brand/nana/products/decor/stalak-slusalice-cover.jpg'),
  (N'Maca stalak za telefon', N'/brand/nana/products/decor/maca-stalak-telefon-cover.jpg'),
  (N'Mašna stalak za telefon', N'/brand/nana/products/decor/masna-stalak-telefon-cover.jpg'),
  (N'Stalak za tablet', N'/brand/nana/products/decor/stalak-tablet-cover.jpg'),
  (N'Futrola za AirPods Pro 2', N'/brand/nana/products/decor/futrola-airpods-cover.jpg'),
  (N'Spirala podmetači', N'/brand/nana/products/decor/spirala-podmetaci-cover.jpg'),
  (N'Monstera podmetači', N'/brand/nana/products/decor/monstera-podmetaci-cover.jpg'),
  (N'Jelka podmetači', N'/brand/nana/products/decor/jelka-podmetaci-cover.jpg'),
  (N'Zen podmetači', N'/brand/nana/products/decor/podmetac-zen-cover.jpg'),
  (N'Podmetači s držačem', N'/brand/nana/products/decor/podmetaci-set-cover.jpg'),
  (N'Cvjetni podmetač', N'/brand/nana/products/decor/cvjetni-podmetac-cover.jpg'),
  (N'Cvjetni straničnici', N'/brand/nana/products/decor/cvjetni-stranicnici-cover.jpg'),
  (N'Čipkasti straničnik', N'/brand/nana/products/decor/cipkasti-stranicnik-cover.jpg'),
  (N'Ukras s imenom', N'/brand/nana/products/decor/ukras-s-imenom-cover.jpg'),
  (N'Ovalna tacna', N'/brand/nana/products/decor/ovalna-tacna-cover.jpg'),
  (N'Mjesečeva posudica', N'/brand/nana/products/decor/mjesec-posudica-cover.jpg'),
  (N'Rebrasta kvadratna posudica', N'/brand/nana/products/decor/rebrasta-kvadratna-posudica-cover.jpg'),
  (N'Rebrasta okrugla posudica', N'/brand/nana/products/decor/rebrasta-okrugla-posudica-cover.jpg'),
  (N'Rebrasta cvjetna posudica', N'/brand/nana/products/decor/rebrasta-cvjetna-posudica-cover.jpg'),
  (N'Zidna saksija s pliticom', N'/brand/nana/products/decor/zidna-saksija-plitica-cover.jpg'),
  (N'Saksije na drvenoj šipki', N'/brand/nana/products/decor/saksija-na-sipki-cover.jpg'),
  (N'Japandi zidna vaza', N'/brand/nana/products/decor/zidna-vaza-cover.jpg'),
  (N'Zidni nosač za drvene šipke', N'/brand/nana/products/decor/nosac-sipki-cover.jpg'),
  (N'Zidna stanica za reznice', N'/brand/nana/products/decor/stanica-reznice-cover.jpg'),
  (N'Saksija od užeta', N'/brand/nana/products/decor/saksija-uze-cover.jpg'),
  (N'Postolje za biljke', N'/brand/nana/products/decor/postolje-biljke-cover.jpg'),
  (N'Lučni držač za salvete', N'/brand/nana/products/decor/lucni-salvete-cover.jpg'),
  (N'Monstera držač za salvete', N'/brand/nana/products/decor/monstera-salvete-cover.jpg'),
  (N'Rebrasta kutija za maramice', N'/brand/nana/products/decor/kutija-maramice-cover.jpg'),
  (N'Samoocjedna posudica za sapun', N'/brand/nana/products/decor/posudica-sapun-cover.jpg'),
  (N'Mačka posudica za sapun', N'/brand/nana/products/decor/macka-sapun-cover.jpg'),
  (N'Pladanj Aura', N'/brand/nana/products/decor/pladanj-aura-cover.jpg'),
  (N'Mjehurasti pladanj', N'/brand/nana/products/decor/pladanj-mjehurici-cover.jpg'),
  (N'Japandi rebrasti pladanj', N'/brand/nana/products/decor/pladanj-japandi-cover.jpg'),
  (N'Ovalni valoviti pladanj', N'/brand/nana/products/decor/pladanj-ovalni-cover.jpg'),
  (N'Rebrasta korpica', N'/brand/nana/products/decor/rebrasti-pladanj-cover.jpg'),
  (N'Bloom zdjelica', N'/brand/nana/products/decor/bloom-zdjelica-cover.jpg'),
  (N'Svjetleća kugla', N'/brand/nana/products/decor/svjetleca-kugla-cover.jpg'),
  (N'Rebrasti svijećnjak za čajnu svijeću', N'/brand/nana/products/decor/rebrasti-cajni-svijecnjak-cover.jpg'),
  (N'VØID DROP vaza', N'/brand/nana/products/decor/void-drop-cover.jpg'),
  (N'Polica s kukicama za ključeve', N'/brand/nana/products/decor/polica-kljucevi-cover.jpg'),
  (N'Odlagalište za ključeve', N'/brand/nana/products/decor/odlagaliste-kljucevi-cover.jpg'),
  (N'Zidna kuka', N'/brand/nana/products/decor/zidna-kuka-cover.jpg'),
  (N'Rebrasti organizer za kozmetiku', N'/brand/nana/products/decor/rebrasti-organizer-kozmetika-cover.jpg'),
  (N'Mrežasta čaša', N'/brand/nana/products/decor/mrezasta-casa-cover.jpg');

-- The old cut-out covers go.
DELETE i FROM dbo.ProductImages i JOIN dbo.Products p ON p.Id = i.ProductId JOIN @covers c ON c.Name = p.Name
WHERE p.Brand = N'Nana' AND i.Url LIKE N'/brand/nana/products/decor/%-studio.%' AND i.Url <> c.Url;
-- Gallery: the cover first, then the existing photos in their order.
UPDATE i SET DisplayOrder = i.DisplayOrder + 1, IsPrimary = 0
FROM dbo.ProductImages i JOIN dbo.Products p ON p.Id = i.ProductId JOIN @covers c ON c.Name = p.Name
WHERE p.Brand = N'Nana' AND i.Url <> c.Url AND p.PictureUrl <> c.Url;
INSERT dbo.ProductImages (ProductId, Url, ThumbnailUrl, AltText, DisplayOrder, IsPrimary, CreatedAt)
SELECT p.Id, c.Url, c.Url, p.Name, 0, 1, SYSUTCDATETIME()
FROM dbo.Products p JOIN @covers c ON c.Name = p.Name
WHERE p.Brand = N'Nana' AND NOT EXISTS (SELECT 1 FROM dbo.ProductImages i WHERE i.ProductId = p.Id AND i.Url = c.Url);
UPDATE i SET IsPrimary = 1, DisplayOrder = 0
FROM dbo.ProductImages i JOIN dbo.Products p ON p.Id = i.ProductId JOIN @covers c ON c.Name = p.Name AND c.Url = i.Url
WHERE p.Brand = N'Nana';
UPDATE p SET PictureUrl = c.Url FROM dbo.Products p JOIN @covers c ON c.Name = p.Name WHERE p.Brand = N'Nana';
SELECT @@ROWCOUNT AS Covers;
COMMIT;
