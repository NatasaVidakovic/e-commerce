-- 08.12.2026: seven small accessories. SQL Server data only; no schema changes.
-- Deploy the matching covers first, then run in the intended shop database.
-- Rerunning preserves existing product IDs, stock and administrator-managed records.
SET XACT_ABORT ON;
BEGIN TRANSACTION;
DECLARE @root nvarchar(100) = N'/brand/nana/products/decor/';
DECLARE @json nvarchar(max) = N'[{"name": "Mini vaza magnet", "description": "Mala okrugla vazica koja se magnetom drži na frižideru. Za nekoliko suhih grančica i sitan detalj koji uljepša kuhinju.", "price": 9, "category": "Vaze", "primaryImage": "mini-vaza-magnet-cover.jpg"}, {"name": "Makaron kutijica za kabl", "description": "Slatka kutijica u obliku makarona za uredno namotan kabl. Mali dodatak za torbu ili radni sto; kabl nije uključen.", "price": 15, "category": "Radni sto", "primaryImage": "makaron-kablovi-cover.jpg"}, {"name": "Cvjetna futrola za balzam", "description": "Mala futrola s reljefnim cvjetićima koja čuva balzam za usne u torbi. Ima poklopac i nježan cvjetni privjesak; balzam nije uključen.", "price": 12, "category": "Nakit i kozmetika", "primaryImage": "cvjetna-futrola-balzam-cover.jpg"}, {"name": "Baletanke privjesak", "description": "Minijaturne baletanke s mašnom za ključeve ili torbu. Nježan mali poklon za ljubitelje baleta.", "price": 10, "category": "Nakit i kozmetika", "primaryImage": "baletanke-privjesak-cover.jpg"}, {"name": "Cvjetna kutijica za prsten", "description": "Sitna kutijica s cvjetnim poklopcem na zavrtanje za prsten ili mali komad nakita. Omča omogućava da je zakačiš za ključeve ili torbu; nakit nije uključen.", "price": 10, "category": "Nakit i kozmetika", "primaryImage": "cvjetna-kutijica-prsten-cover.jpg"}, {"name": "Mašna spajalica", "description": "Mala spajalica s mašnom za omiljenu stranicu, planer ili nekoliko poruka. Nježan detalj za svaki dan.", "price": 5, "category": "Straničnici", "primaryImage": "masna-spajalica-cover.jpg"}, {"name": "Kafa spajalica", "description": "Mala šoljica kafe koja čuva tvoju stranicu. Slatka spajalica za planer, bilješke i pauze uz knjigu.", "price": 5, "category": "Straničnici", "primaryImage": "kafa-spajalica-cover.jpg"}]';
DECLARE @pieces TABLE (name nvarchar(200), description nvarchar(max), price decimal(18,2), category nvarchar(100), primaryImage nvarchar(200));
INSERT INTO @pieces SELECT * FROM OPENJSON(@json) WITH (
    name nvarchar(200), description nvarchar(max), price decimal(18,2), category nvarchar(100), primaryImage nvarchar(200));
IF EXISTS (SELECT 1 FROM @pieces s WHERE NOT EXISTS (SELECT 1 FROM dbo.ProductTypes t WHERE t.Name=s.category))
    THROW 50000, 'Missing Nana product category', 1;
INSERT INTO dbo.Products (Name, Description, Price, PictureUrl, Brand, QuantityInStock,
    IsSuggested, IsBestSelling, ProductTypeId, AdminRating, IsBestReviewed, IsPersonalizable, ColorOptions)
SELECT s.name, s.description, s.price, @root+s.primaryImage, N'Nana', 12, 1, 0, t.Id, NULL, 0, 0, N'white,pink,beige,olive'
FROM @pieces s JOIN dbo.ProductTypes t ON t.Name=s.category
WHERE NOT EXISTS (SELECT 1 FROM dbo.Products p WHERE p.Name=s.name AND p.Brand=N'Nana');
INSERT INTO dbo.ProductImages (Url, AltText, DisplayOrder, IsPrimary, ProductId, ThumbnailUrl)
SELECT @root+s.primaryImage, s.name, 0, 1, p.Id, @root+s.primaryImage
FROM @pieces s JOIN dbo.Products p ON p.Name=s.name AND p.Brand=N'Nana' AND p.PictureUrl=@root+s.primaryImage
WHERE NOT EXISTS (SELECT 1 FROM dbo.ProductImages i WHERE i.ProductId=p.Id AND i.Url=@root+s.primaryImage);
COMMIT;
SELECT p.Id,p.Name,p.Price,p.QuantityInStock,COUNT(i.Id) AS ImageCount
FROM @pieces s JOIN dbo.Products p ON p.Name=s.name AND p.Brand=N'Nana'
LEFT JOIN dbo.ProductImages i ON i.ProductId=p.Id
GROUP BY p.Id,p.Name,p.Price,p.QuantityInStock ORDER BY p.Id;
