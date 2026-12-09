-- Owner selected these 22 products in screenshots on 09.12.2026.
-- Run after 2026-12-09-copy-and-images.sql. Keep IDs, files and order history.
-- Matching a name and managed image slug supports stores with different IDs.
SET XACT_ABORT ON;
SET QUOTED_IDENTIFIER ON;
BEGIN TRANSACTION;
DECLARE @selected TABLE (Name nvarchar(200), Slug nvarchar(100));
INSERT @selected VALUES
    (N'Polica s kukicama za ključeve', N'polica-kljucevi'),
    (N'Postolje za biljke', N'postolje-biljke'),
    (N'Talasasta lampa', N'valovita-lampa'),
    (N'Valovita lampa', N'valovita-lampa'),
    (N'Torbica za četkice', N'torbica-cetkice'),
    (N'VØID DROP vaza', N'void-drop'),
    (N'Zephyr vaza', N'zephyr-vaza'),
    (N'Zidna saksija', N'zidna-saksija'),
    (N'Zidni držač za ključeve', N'odlagaliste-kljucevi'),
    (N'Odlagalište za ključeve', N'odlagaliste-kljucevi'),
    (N'Zidni držač za reznice', N'stanica-reznice'),
    (N'Zidna stanica za reznice', N'stanica-reznice'),
    (N'Rebrasta čaša za četkice', N'rebrasta-casa'),
    (N'Pladanj Aura', N'pladanj-aura'),
    (N'Mrežasta čaša', N'mrezasta-casa'),
    (N'Jastučasta saksija', N'jastucasta-saksija'),
    (N'Kumo okvir', N'kumo-okvir'),
    (N'Japandi rebrasti pladanj', N'pladanj-japandi'),
    (N'Instax okvir', N'instax-okvir'),
    (N'Aurelia vaze', N'aurelia-vaza'),
    (N'Futrola za AirPods Pro 2', N'futrola-airpods'),
    (N'Rebrasta LED lampa', N'rebrasta-led-lampa'),
    (N'Rebrasta okrugla posudica', N'rebrasta-okrugla-posudica'),
    (N'Japandi jelka', N'japandi-jelka'),
    (N'Kutija s uzorkom', N'kutija-uzorak');
DECLARE @targets TABLE (Id int PRIMARY KEY);
INSERT @targets SELECT DISTINCT p.Id FROM dbo.Products p JOIN @selected s ON p.Name=s.Name
WHERE p.Brand IN (N'Nana',N'Nana arhiva')
 AND p.PictureUrl LIKE N'/brand/nana/products/decor/'+s.Slug+N'-%';
IF (SELECT COUNT(*) FROM @targets) <> 22
 THROW 51000, 'Expected all 22 screenshot selections; check previous catalogue scripts or manual edits.', 1;
UPDATE p SET Brand=N'Nana arhiva',QuantityInStock=0,IsSuggested=0,IsBestSelling=0,IsBestReviewed=0
FROM dbo.Products p JOIN @targets t ON p.Id=t.Id WHERE p.Brand=N'Nana';
SELECT @@ROWCOUNT AS NewlyArchivedProducts;
COMMIT;
