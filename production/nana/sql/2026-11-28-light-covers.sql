-- 28.11.2026: light studio covers (warm white piece, light background) for pieces whose first photo
-- was coloured or on a dark or busy background. The original photos stay in each gallery after the cover.
-- Mirrors what NanaDecorCatalogSeed does with PrimaryImage. Safe to run twice. Run against the WebShop database.
SET XACT_ABORT ON;
BEGIN TRANSACTION;
DECLARE @covers TABLE (Name nvarchar(200) NOT NULL, Url nvarchar(400) NOT NULL);
INSERT @covers (Name, Url) VALUES
  (N'Origami zvijezda', N'/brand/nana/products/decor/origami-zvijezde-studio.png'),
  (N'Rebrasta kutijica', N'/brand/nana/products/decor/rebrasta-kutijica-studio.png'),
  (N'Rebrasta čaša za četkice', N'/brand/nana/products/decor/rebrasta-casa-studio.png'),
  (N'Torbica za četkice', N'/brand/nana/products/decor/torbica-cetkice-studio.png'),
  (N'Nordijski organizer', N'/brand/nana/products/decor/nordijski-organizer-studio.png'),
  (N'Srce za polaroid', N'/brand/nana/products/decor/srce-polaroid-studio.png'),
  (N'Mašna stalak za telefon', N'/brand/nana/products/decor/masna-stalak-telefon-studio.png'),
  (N'Zen podmetači', N'/brand/nana/products/decor/podmetac-zen-studio.png'),
  (N'Lučni držač za salvete', N'/brand/nana/products/decor/lucni-salvete-studio.png'),
  (N'Samoocjedna posudica za sapun', N'/brand/nana/products/decor/posudica-sapun-studio.png'),
  (N'Mjehurasti pladanj', N'/brand/nana/products/decor/pladanj-mjehurici-studio.png'),
  (N'Japandi rebrasti pladanj', N'/brand/nana/products/decor/pladanj-japandi-studio.png');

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
SELECT @@ROWCOUNT AS NewCovers;
COMMIT;

SELECT p.Name, p.PictureUrl, COUNT(i.Id) AS Photos FROM dbo.Products p JOIN @covers c ON c.Name = p.Name
LEFT JOIN dbo.ProductImages i ON i.ProductId = p.Id WHERE p.Brand = N'Nana' GROUP BY p.Name, p.PictureUrl ORDER BY p.Name;
