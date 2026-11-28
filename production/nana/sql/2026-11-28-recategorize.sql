-- 28.11.2026: clear categories for every active Nana piece (generated from production/nana/catalog.json).
-- Lights go to Lampe or Svijećnjaci; the old Odlaganje and Organizacija are split by use.
-- Creates missing categories, moves each piece by name, and hides categories left without active pieces.
-- Safe to run twice. Run against the WebShop database.
SET XACT_ABORT ON;
BEGIN TRANSACTION;

IF NOT EXISTS (SELECT 1 FROM dbo.ProductTypes WHERE Name = N'Lampe') INSERT dbo.ProductTypes (Name, Description, IsActive, SortOrder) VALUES (N'Lampe', N'Lampe', 1, 10);
UPDATE dbo.ProductTypes SET IsActive = 1, SortOrder = 10 WHERE Name = N'Lampe';
IF NOT EXISTS (SELECT 1 FROM dbo.ProductTypes WHERE Name = N'Svijećnjaci') INSERT dbo.ProductTypes (Name, Description, IsActive, SortOrder) VALUES (N'Svijećnjaci', N'Svijećnjaci', 1, 11);
UPDATE dbo.ProductTypes SET IsActive = 1, SortOrder = 11 WHERE Name = N'Svijećnjaci';
IF NOT EXISTS (SELECT 1 FROM dbo.ProductTypes WHERE Name = N'Vaze') INSERT dbo.ProductTypes (Name, Description, IsActive, SortOrder) VALUES (N'Vaze', N'Vaze', 1, 12);
UPDATE dbo.ProductTypes SET IsActive = 1, SortOrder = 12 WHERE Name = N'Vaze';
IF NOT EXISTS (SELECT 1 FROM dbo.ProductTypes WHERE Name = N'Saksije') INSERT dbo.ProductTypes (Name, Description, IsActive, SortOrder) VALUES (N'Saksije', N'Saksije', 1, 13);
UPDATE dbo.ProductTypes SET IsActive = 1, SortOrder = 13 WHERE Name = N'Saksije';
IF NOT EXISTS (SELECT 1 FROM dbo.ProductTypes WHERE Name = N'Zidne saksije') INSERT dbo.ProductTypes (Name, Description, IsActive, SortOrder) VALUES (N'Zidne saksije', N'Zidne saksije', 1, 14);
UPDATE dbo.ProductTypes SET IsActive = 1, SortOrder = 14 WHERE Name = N'Zidne saksije';
IF NOT EXISTS (SELECT 1 FROM dbo.ProductTypes WHERE Name = N'Posudice i pladnjevi') INSERT dbo.ProductTypes (Name, Description, IsActive, SortOrder) VALUES (N'Posudice i pladnjevi', N'Posudice i pladnjevi', 1, 15);
UPDATE dbo.ProductTypes SET IsActive = 1, SortOrder = 15 WHERE Name = N'Posudice i pladnjevi';
IF NOT EXISTS (SELECT 1 FROM dbo.ProductTypes WHERE Name = N'Kutije') INSERT dbo.ProductTypes (Name, Description, IsActive, SortOrder) VALUES (N'Kutije', N'Kutije', 1, 16);
UPDATE dbo.ProductTypes SET IsActive = 1, SortOrder = 16 WHERE Name = N'Kutije';
IF NOT EXISTS (SELECT 1 FROM dbo.ProductTypes WHERE Name = N'Nakit i kozmetika') INSERT dbo.ProductTypes (Name, Description, IsActive, SortOrder) VALUES (N'Nakit i kozmetika', N'Nakit i kozmetika', 1, 17);
UPDATE dbo.ProductTypes SET IsActive = 1, SortOrder = 17 WHERE Name = N'Nakit i kozmetika';
IF NOT EXISTS (SELECT 1 FROM dbo.ProductTypes WHERE Name = N'Kuhinja i kupatilo') INSERT dbo.ProductTypes (Name, Description, IsActive, SortOrder) VALUES (N'Kuhinja i kupatilo', N'Kuhinja i kupatilo', 1, 18);
UPDATE dbo.ProductTypes SET IsActive = 1, SortOrder = 18 WHERE Name = N'Kuhinja i kupatilo';
IF NOT EXISTS (SELECT 1 FROM dbo.ProductTypes WHERE Name = N'Radni sto') INSERT dbo.ProductTypes (Name, Description, IsActive, SortOrder) VALUES (N'Radni sto', N'Radni sto', 1, 19);
UPDATE dbo.ProductTypes SET IsActive = 1, SortOrder = 19 WHERE Name = N'Radni sto';
IF NOT EXISTS (SELECT 1 FROM dbo.ProductTypes WHERE Name = N'Zidni nosači') INSERT dbo.ProductTypes (Name, Description, IsActive, SortOrder) VALUES (N'Zidni nosači', N'Zidni nosači', 1, 20);
UPDATE dbo.ProductTypes SET IsActive = 1, SortOrder = 20 WHERE Name = N'Zidni nosači';
IF NOT EXISTS (SELECT 1 FROM dbo.ProductTypes WHERE Name = N'Podmetači') INSERT dbo.ProductTypes (Name, Description, IsActive, SortOrder) VALUES (N'Podmetači', N'Podmetači', 1, 21);
UPDATE dbo.ProductTypes SET IsActive = 1, SortOrder = 21 WHERE Name = N'Podmetači';
IF NOT EXISTS (SELECT 1 FROM dbo.ProductTypes WHERE Name = N'Okviri za slike') INSERT dbo.ProductTypes (Name, Description, IsActive, SortOrder) VALUES (N'Okviri za slike', N'Okviri za slike', 1, 22);
UPDATE dbo.ProductTypes SET IsActive = 1, SortOrder = 22 WHERE Name = N'Okviri za slike';
IF NOT EXISTS (SELECT 1 FROM dbo.ProductTypes WHERE Name = N'Straničnici') INSERT dbo.ProductTypes (Name, Description, IsActive, SortOrder) VALUES (N'Straničnici', N'Straničnici', 1, 23);
UPDATE dbo.ProductTypes SET IsActive = 1, SortOrder = 23 WHERE Name = N'Straničnici';
IF NOT EXISTS (SELECT 1 FROM dbo.ProductTypes WHERE Name = N'Novogodišnji ukrasi') INSERT dbo.ProductTypes (Name, Description, IsActive, SortOrder) VALUES (N'Novogodišnji ukrasi', N'Novogodišnji ukrasi', 1, 24);
UPDATE dbo.ProductTypes SET IsActive = 1, SortOrder = 24 WHERE Name = N'Novogodišnji ukrasi';

DECLARE @moves TABLE (Name nvarchar(200) NOT NULL, Category nvarchar(200) NOT NULL);
INSERT @moves (Name, Category) VALUES
  (N'Cumulis lampa', N'Lampe'),
  (N'Lampa na tronošcu', N'Lampe'),
  (N'Rebrasta LED lampa', N'Lampe'),
  (N'Lampa od listića', N'Lampe'),
  (N'Valovita lampa', N'Lampe'),
  (N'Origami lampica', N'Svijećnjaci'),
  (N'Saćasta vaza', N'Vaze'),
  (N'Zephyr vaza', N'Vaze'),
  (N'ZARA vaza', N'Vaze'),
  (N'Aurelia vaze', N'Vaze'),
  (N'Rebrasta vaza', N'Vaze'),
  (N'Japandi set', N'Vaze'),
  (N'Geometrijske saksije', N'Saksije'),
  (N'Duga rebrasta saksija', N'Saksije'),
  (N'Mačka saksija', N'Saksije'),
  (N'Zidna saksija', N'Zidne saksije'),
  (N'Jastučasta saksija', N'Saksije'),
  (N'Rebrasta zdjela', N'Posudice i pladnjevi'),
  (N'Mrežasta zdjela', N'Posudice i pladnjevi'),
  (N'Okrugla posudica', N'Posudice i pladnjevi'),
  (N'Posudica srce', N'Posudice i pladnjevi'),
  (N'Japandi svijećnjaci', N'Svijećnjaci'),
  (N'Svijećnjaci štapići', N'Svijećnjaci'),
  (N'Rebrasta jelka lampa', N'Lampe'),
  (N'Japandi jelka', N'Novogodišnji ukrasi');
INSERT @moves (Name, Category) VALUES
  (N'Spiralna jelka', N'Svijećnjaci'),
  (N'Origami zvijezda', N'Novogodišnji ukrasi'),
  (N'Čipkasta pahulja', N'Novogodišnji ukrasi'),
  (N'Zvjezdasta pahulja', N'Novogodišnji ukrasi'),
  (N'Listić posudice', N'Posudice i pladnjevi'),
  (N'Rebrasta kutija', N'Kutije'),
  (N'Kutija s ladicama', N'Kutije'),
  (N'Stalak za ogrlice', N'Nakit i kozmetika'),
  (N'Konus za prstenje', N'Nakit i kozmetika'),
  (N'Rebrasta kutijica', N'Kutije'),
  (N'Kutija s uzorkom', N'Kutije'),
  (N'Kutija sa šarkom', N'Kutije'),
  (N'Rebrasta čaša za četkice', N'Nakit i kozmetika'),
  (N'Torbica za četkice', N'Nakit i kozmetika'),
  (N'Nordijski organizer', N'Nakit i kozmetika'),
  (N'Kutija za vatu i štapiće', N'Kuhinja i kupatilo'),
  (N'Rebrasti organizer za četkice', N'Nakit i kozmetika'),
  (N'Balerina za gumice', N'Nakit i kozmetika'),
  (N'Stalak za gumice', N'Nakit i kozmetika'),
  (N'Biserni okvir', N'Okviri za slike'),
  (N'Instax okvir', N'Okviri za slike'),
  (N'Srce za polaroid', N'Okviri za slike'),
  (N'Kumo okvir', N'Okviri za slike'),
  (N'Stalak za slušalice', N'Radni sto'),
  (N'Maca stalak za telefon', N'Radni sto');
INSERT @moves (Name, Category) VALUES
  (N'Mašna stalak za telefon', N'Radni sto'),
  (N'Stalak za tablet', N'Radni sto'),
  (N'Futrola za AirPods Pro 2', N'Radni sto'),
  (N'Spirala podmetači', N'Podmetači'),
  (N'Monstera podmetači', N'Podmetači'),
  (N'Jelka podmetači', N'Podmetači'),
  (N'Zen podmetači', N'Podmetači'),
  (N'Podmetači s držačem', N'Podmetači'),
  (N'Cvjetni podmetač', N'Podmetači'),
  (N'Cvjetni straničnici', N'Straničnici'),
  (N'Čipkasti straničnik', N'Straničnici'),
  (N'Ukras s imenom', N'Novogodišnji ukrasi'),
  (N'Ovalna tacna', N'Posudice i pladnjevi'),
  (N'Mjesečeva posudica', N'Posudice i pladnjevi'),
  (N'Rebrasta kvadratna posudica', N'Posudice i pladnjevi'),
  (N'Rebrasta okrugla posudica', N'Posudice i pladnjevi'),
  (N'Rebrasta cvjetna posudica', N'Posudice i pladnjevi'),
  (N'Zidna saksija s pliticom', N'Zidne saksije'),
  (N'Saksije na drvenoj šipki', N'Zidne saksije'),
  (N'Japandi zidna vaza', N'Zidne saksije'),
  (N'Zidni nosač za drvene šipke', N'Zidni nosači'),
  (N'Zidna stanica za reznice', N'Zidne saksije'),
  (N'Saksija od užeta', N'Saksije'),
  (N'Postolje za biljke', N'Saksije'),
  (N'Lučni držač za salvete', N'Kuhinja i kupatilo');
INSERT @moves (Name, Category) VALUES
  (N'Monstera držač za salvete', N'Kuhinja i kupatilo'),
  (N'Rebrasta kutija za maramice', N'Kuhinja i kupatilo'),
  (N'Samoocjedna posudica za sapun', N'Kuhinja i kupatilo'),
  (N'Mačka posudica za sapun', N'Kuhinja i kupatilo'),
  (N'Pladanj Aura', N'Posudice i pladnjevi'),
  (N'Mjehurasti pladanj', N'Posudice i pladnjevi'),
  (N'Japandi rebrasti pladanj', N'Posudice i pladnjevi'),
  (N'Ovalni valoviti pladanj', N'Posudice i pladnjevi'),
  (N'Rebrasta korpica', N'Nakit i kozmetika'),
  (N'Bloom zdjelica', N'Posudice i pladnjevi'),
  (N'Svjetleća kugla', N'Svijećnjaci'),
  (N'Rebrasti svijećnjak za čajnu svijeću', N'Svijećnjaci'),
  (N'VØID DROP vaza', N'Vaze'),
  (N'Polica s kukicama za ključeve', N'Zidni nosači'),
  (N'Odlagalište za ključeve', N'Zidni nosači'),
  (N'Zidna kuka', N'Zidni nosači'),
  (N'Rebrasti organizer za kozmetiku', N'Nakit i kozmetika'),
  (N'Mrežasta čaša', N'Radni sto');

UPDATE p SET ProductTypeId = t.Id
FROM dbo.Products p
JOIN @moves m ON m.Name = p.Name
JOIN dbo.ProductTypes t ON t.Name = m.Category
WHERE p.Brand = N'Nana' AND p.PictureUrl LIKE N'/brand/nana/products/decor/%' AND p.ProductTypeId <> t.Id;
SELECT @@ROWCOUNT AS MovedPieces;

-- Every active piece must now sit in its catalogue category.
IF EXISTS (SELECT 1 FROM @moves m LEFT JOIN dbo.Products p ON p.Name = m.Name AND p.Brand = N'Nana'
           LEFT JOIN dbo.ProductTypes t ON t.Id = p.ProductTypeId WHERE t.Name IS NULL OR t.Name <> m.Category)
    THROW 50001, 'A Nana piece is missing or still in the wrong category.', 1;

UPDATE t SET IsActive = 0
FROM dbo.ProductTypes t
WHERE t.Name IN (N'Odlaganje', N'Organizacija', N'S imenom', N'Skulpture', N'Figurice')
  AND NOT EXISTS (SELECT 1 FROM dbo.Products p WHERE p.ProductTypeId = t.Id AND p.Brand <> N'Nana arhiva');

COMMIT;

SELECT t.SortOrder, t.Name, t.IsActive, COUNT(p.Id) AS NanaPieces
FROM dbo.ProductTypes t LEFT JOIN dbo.Products p ON p.ProductTypeId = t.Id AND p.Brand = N'Nana'
GROUP BY t.SortOrder, t.Name, t.IsActive ORDER BY t.SortOrder, t.Name;
