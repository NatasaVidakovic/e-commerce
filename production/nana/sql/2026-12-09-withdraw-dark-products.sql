-- Black and dark products withdrawn at the owner's request on 09.12.2026.
-- Run after 2026-12-09-withdraw-screenshots.sql. Preserve IDs, image files and order history.
SET XACT_ABORT ON;
SET QUOTED_IDENTIFIER ON;
BEGIN TRANSACTION;
DECLARE @selected TABLE (Name nvarchar(200), Slug nvarchar(100));
INSERT @selected VALUES
    (N'Japandi svijećnjaci', N'japandi-svijecnjak'),
    (N'Rebrasta kutija', N'rebrasta-kutija'),
    (N'Spiralni podmetači', N'spirala-podmetaci'),
    (N'Spirala podmetači', N'spirala-podmetaci'),
    (N'Podmetači u obliku jelke', N'jelka-podmetaci'),
    (N'Jelka podmetači', N'jelka-podmetaci'),
    (N'Ukras s imenom', N'ukras-s-imenom'),
    (N'Držač za salvete u obliku lista monstere', N'monstera-salvete'),
    (N'Monstera držač za salvete', N'monstera-salvete'),
    (N'Rebrasta korpica', N'rebrasti-pladanj');
DECLARE @targets TABLE (Id int PRIMARY KEY);
INSERT @targets SELECT DISTINCT p.Id FROM dbo.Products p JOIN @selected s ON p.Name=s.Name
WHERE p.Brand IN (N'Nana',N'Nana arhiva')
 AND p.PictureUrl LIKE N'/brand/nana/products/decor/'+s.Slug+N'-%';
IF (SELECT COUNT(*) FROM @targets) <> 7
 THROW 51000, 'Expected seven managed dark products; check prior catalogue scripts or manual edits.', 1;
UPDATE p SET Brand=N'Nana arhiva',QuantityInStock=0,IsSuggested=0,IsBestSelling=0,IsBestReviewed=0
FROM dbo.Products p JOIN @targets t ON p.Id=t.Id WHERE p.Brand=N'Nana';
SELECT @@ROWCOUNT AS NewlyArchivedProducts;
COMMIT;
