-- 08.12.2026: four photo holders. SQL Server catalog data only; no schema changes.
-- Run in the intended shop database after deploying the accompanying image assets.
-- Inserts missing Nana records and their images; rerunning preserves IDs and stock.
SET XACT_ABORT ON;
BEGIN TRANSACTION;
DECLARE @root nvarchar(100) = N'/brand/nana/products/decor/';
DECLARE @type int = (SELECT Id FROM dbo.ProductTypes WHERE Name=N'Okviri za slike');
IF @type IS NULL THROW 50000, 'Missing product category: Okviri za slike', 1;
DECLARE @json nvarchar(max) = N'[{"name": "Rebrasta duga za fotografije", "description": "Mali držač s dva rebrasta luka za omiljenu fotografiju ili kratku poruku. Nježan detalj za policu, noćni ormarić ili radni sto.", "price": 9, "primaryImage": "duga-drzac-fotografija-cover.jpg", "slug": "duga-drzac-fotografija", "imageCount": 0}, {"name": "Pleteno srce za fotografije", "description": "Malo srce s teksturom pletiva koje čuva tvoju omiljenu fotografiju. Sladak poklon i nježan detalj za noćni ormarić.", "price": 9, "primaryImage": "pleteno-srce-fotografija-cover.jpg", "slug": "pleteno-srce-fotografija", "imageCount": 1}, {"name": "Cvijet za fotografije", "description": "Mali cvijet koji drži Instax, polaroid fotografiju ili poruku. Dva dijela se jednostavno spoje, a zaobljene latice uljepšaju svaki kutak.", "price": 9, "primaryImage": "cvijet-drzac-fotografija-cover.jpg", "slug": "cvijet-drzac-fotografija", "imageCount": 1}, {"name": "Mašna za fotografije", "description": "Sitna mašna za Instax Mini fotografiju, karticu s imenom ili malu poruku. Lijep detalj za radni sto i pažljivo odabran poklon.", "price": 8, "primaryImage": "masna-drzac-fotografija-cover.jpg", "slug": "masna-drzac-fotografija", "imageCount": 1}]';
DECLARE @pieces TABLE (name nvarchar(200), description nvarchar(max), price decimal(18,2), primaryImage nvarchar(200), slug nvarchar(200), imageCount int);
INSERT INTO @pieces SELECT * FROM OPENJSON(@json) WITH (
    name nvarchar(200), description nvarchar(max), price decimal(18,2),
    primaryImage nvarchar(200), slug nvarchar(200), imageCount int);
INSERT INTO dbo.Products (Name, Description, Price, PictureUrl, Brand, QuantityInStock,
    IsSuggested, IsBestSelling, ProductTypeId, AdminRating, IsBestReviewed, IsPersonalizable, ColorOptions)
SELECT s.name, s.description, s.price, @root+s.primaryImage, N'Nana', 12, 1, 0, @type, NULL, 0, 0, N'white,pink,beige,olive'
FROM @pieces s WHERE NOT EXISTS (SELECT 1 FROM dbo.Products p WHERE p.Name=s.name AND p.Brand=N'Nana');
INSERT INTO dbo.ProductImages (Url, AltText, DisplayOrder, IsPrimary, ProductId, ThumbnailUrl)
SELECT @root+v.fileName, s.name, v.sortOrder, v.isPrimary, p.Id, @root+v.fileName
FROM @pieces s JOIN dbo.Products p ON p.Name=s.name AND p.Brand=N'Nana' AND p.PictureUrl=@root+s.primaryImage
CROSS APPLY (VALUES (s.primaryImage,0,1), (s.slug+N'-1.jpg',1,0)) v(fileName,sortOrder,isPrimary)
WHERE (v.sortOrder=0 OR s.imageCount>0)
  AND NOT EXISTS (SELECT 1 FROM dbo.ProductImages i WHERE i.ProductId=p.Id AND i.Url=@root+v.fileName);
COMMIT;
SELECT p.Id, p.Name, p.Price, p.QuantityInStock, COUNT(i.Id) AS ImageCount
FROM dbo.Products p JOIN @pieces s ON s.name=p.Name AND p.Brand=N'Nana'
LEFT JOIN dbo.ProductImages i ON i.ProductId=p.Id
GROUP BY p.Id,p.Name,p.Price,p.QuantityInStock ORDER BY p.Id;
