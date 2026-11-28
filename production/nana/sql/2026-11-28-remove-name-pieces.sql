-- 28.11.2026: the owner removed the "S imenom" pieces. Only "Ukras s imenom" stays, among "Novogodišnji ukrasi".
-- Does what NanaDecorCatalogSeed does for an archived piece (Brand 'Nana arhiva', no stock, no highlights),
-- for databases where the seed does not run (production). Safe to run twice. Run against the WebShop database.
SET XACT_ABORT ON;
BEGIN TRANSACTION;

UPDATE dbo.Products
SET Brand = N'Nana arhiva', QuantityInStock = 0, IsSuggested = 0, IsBestSelling = 0, IsBestReviewed = 0
WHERE Brand = N'Nana'
  AND PictureUrl LIKE N'/brand/nana/products/decor/%'
  AND Name IN (N'Slovo s imenom', N'Ime u pisanim slovima', N'Ime za policu',
               N'Držač za olovke s imenom', N'Topper za tortu s imenom');
SELECT @@ROWCOUNT AS ArchivedPieces;

UPDATE p
SET ProductTypeId = t.Id
FROM dbo.Products p
JOIN dbo.ProductTypes t ON t.Name = N'Novogodišnji ukrasi'
WHERE p.Name = N'Ukras s imenom' AND p.Brand = N'Nana';
SELECT @@ROWCOUNT AS MovedOrnament;

COMMIT;

SELECT p.Name, p.Brand, p.QuantityInStock, t.Name AS Category
FROM dbo.Products p JOIN dbo.ProductTypes t ON t.Id = p.ProductTypeId
WHERE p.Name LIKE N'%imenom%' OR p.Name LIKE N'Ime %'
ORDER BY p.Brand, p.Name;
