-- 29.11.2026: Spiralna jelka uses its original photo as the cover again; the graded cover showed blocky
-- shadows on the dark backdrop. The graded cover leaves the gallery, the two original photos stay in order.
-- Mirrors what NanaDecorCatalogSeed does with PrimaryImage. Safe to run twice. Run against the WebShop database.
SET XACT_ABORT ON;
BEGIN TRANSACTION;
DECLARE @name nvarchar(200) = N'Spiralna jelka';
DECLARE @root nvarchar(100) = N'/brand/nana/products/decor/';

DELETE i FROM dbo.ProductImages i JOIN dbo.Products p ON p.Id = i.ProductId
WHERE p.Brand = N'Nana' AND p.Name = @name AND i.Url = @root + N'spiralna-jelka-cover.jpg';

UPDATE i SET DisplayOrder = CASE i.Url WHEN @root + N'spiralna-jelka-1.jpg' THEN 0 ELSE 1 END,
             IsPrimary = CASE i.Url WHEN @root + N'spiralna-jelka-1.jpg' THEN 1 ELSE 0 END
FROM dbo.ProductImages i JOIN dbo.Products p ON p.Id = i.ProductId
WHERE p.Brand = N'Nana' AND p.Name = @name AND i.Url IN (@root + N'spiralna-jelka-1.jpg', @root + N'spiralna-jelka-2.jpg');

UPDATE dbo.Products SET PictureUrl = @root + N'spiralna-jelka-1.jpg' WHERE Brand = N'Nana' AND Name = @name;
SELECT @@ROWCOUNT AS Updated;
COMMIT;

SELECT i.Url, i.DisplayOrder, i.IsPrimary FROM dbo.ProductImages i JOIN dbo.Products p ON p.Id = i.ProductId
WHERE p.Brand = N'Nana' AND p.Name = @name ORDER BY i.DisplayOrder;
