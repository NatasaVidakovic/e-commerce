-- Quality and production review authorized by the owner on 08.12.2026.
-- Archive only the seven named, managed catalogue products. Preserve IDs and orders.
-- Matching the product name and image slug also supports stores with different IDs.
SET XACT_ABORT ON;
BEGIN TRANSACTION;
DECLARE @selected TABLE (Name nvarchar(200), Slug nvarchar(100));
INSERT INTO @selected VALUES
    (N'Lampa od listića', N'lisnata-lampa'),
    (N'ZARA vaza', N'zara-vaza'),
    (N'Duga rebrasta saksija', N'duga-saksija'),
    (N'Rebrasta zdjela', N'rebrasta-zdjela'),
    (N'Saksije na drvenoj šipki', N'saksija-na-sipki'),
    (N'Zidni nosač za drvene šipke', N'nosac-sipki'),
    (N'Saksija od užeta', N'saksija-uze');
UPDATE p SET Brand=N'Nana arhiva', QuantityInStock=0, IsSuggested=0, IsBestSelling=0, IsBestReviewed=0
FROM dbo.Products p JOIN @selected s ON p.Name=s.Name
WHERE p.Brand=N'Nana' AND p.PictureUrl LIKE N'/brand/nana/products/decor/' + s.Slug + N'-%';
SELECT @@ROWCOUNT AS ArchivedProducts;
COMMIT;
