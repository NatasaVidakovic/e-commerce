-- Visually similar products reviewed at the owner's request on 09.12.2026.
-- Run after 2026-12-09-withdraw-dark-products.sql. Do not change photo holders.
-- Preserve product IDs, files and order history. The operation is repeatable.
SET XACT_ABORT ON;
SET QUOTED_IDENTIFIER ON;
BEGIN TRANSACTION;
DECLARE @selected TABLE (Name nvarchar(200), Slug nvarchar(100));
INSERT @selected VALUES
    (N'Lampa na tronošcu', N'tronozac-lampa'),
    (N'Nordijski organizator', N'nordijski-organizer'),
    (N'Nordijski organizer', N'nordijski-organizer'),
    (N'Rebrasti organizator za kozmetiku', N'rebrasti-organizer-kozmetika'),
    (N'Rebrasti organizer za kozmetiku', N'rebrasti-organizer-kozmetika'),
    (N'Rebrasta cvjetna posudica', N'rebrasta-cvjetna-posudica'),
    (N'Rebrasta kutijica', N'rebrasta-kutijica');
DECLARE @targets TABLE (Id int PRIMARY KEY);
INSERT @targets SELECT DISTINCT p.Id FROM dbo.Products p JOIN @selected s ON p.Name=s.Name
WHERE p.Brand IN (N'Nana',N'Nana arhiva')
 AND p.PictureUrl LIKE N'/brand/nana/products/decor/'+s.Slug+N'-%';
IF (SELECT COUNT(*) FROM @targets) <> 5
 THROW 51000, 'Expected five reviewed similar products; check previous catalogue scripts or manual edits.', 1;
IF EXISTS (SELECT 1 FROM @targets t JOIN dbo.Products p ON p.Id=t.Id JOIN dbo.ProductTypes pt ON pt.Id=p.ProductTypeId WHERE pt.Name=N'Okviri za slike')
 THROW 51001, 'Photo holders are protected and must not be changed.', 1;
UPDATE p SET Brand=N'Nana arhiva',QuantityInStock=0,IsSuggested=0,IsBestSelling=0,IsBestReviewed=0
FROM dbo.Products p JOIN @targets t ON p.Id=t.Id WHERE p.Brand=N'Nana';
SELECT @@ROWCOUNT AS NewlyArchivedProducts;
COMMIT;
