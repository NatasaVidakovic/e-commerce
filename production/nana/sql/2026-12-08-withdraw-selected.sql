-- 08.12.2026: archive the 18 products explicitly rejected by the owner.
-- SQL Server data only. Preserves product IDs, galleries and order history.
-- Matches the observed live ID, name and managed image folder; safe to run twice.
SET XACT_ABORT ON;
BEGIN TRANSACTION;
DECLARE @json nvarchar(max) = N'[{"id":156,"name":"Ovalna tacna","pictureUrl":"/brand/nana/products/decor/ovalna-tacna-cover.jpg"},{"id":97,"name":"Mrežasta zdjela","pictureUrl":"/brand/nana/products/decor/mrezasta-zdjela-cover.jpg"},{"id":157,"name":"Mjesečeva posudica","pictureUrl":"/brand/nana/products/decor/mjesec-posudica-cover.jpg"},{"id":121,"name":"Kutija sa šarkom","pictureUrl":"/brand/nana/products/decor/kutija-sarka-cover.jpg"},{"id":172,"name":"Samoocjedna posudica za sapun","pictureUrl":"/brand/nana/products/decor/posudica-sapun-cover.jpg"},{"id":145,"name":"Zen podmetači","pictureUrl":"/brand/nana/products/decor/podmetac-zen-cover.jpg"},{"id":129,"name":"Biserni okvir","pictureUrl":"/brand/nana/products/decor/biserni-okvir-cover.jpg"},{"id":175,"name":"Mjehurasti pladanj","pictureUrl":"/brand/nana/products/decor/pladanj-mjehurici-cover.jpg"},{"id":118,"name":"Konus za prstenje","pictureUrl":"/brand/nana/products/decor/konus-prstenje-cover.jpg"},{"id":164,"name":"Japandi zidna vaza","pictureUrl":"/brand/nana/products/decor/zidna-vaza-cover.jpg"},{"id":85,"name":"Saćasta vaza","pictureUrl":"/brand/nana/products/decor/curved-vaza-cover.jpg"},{"id":173,"name":"Mačka posudica za sapun","pictureUrl":"/brand/nana/products/decor/macka-sapun-cover.jpg"},{"id":117,"name":"Stalak za ogrlice","pictureUrl":"/brand/nana/products/decor/stalak-ogrlice-cover.jpg"},{"id":116,"name":"Kutija s ladicama","pictureUrl":"/brand/nana/products/decor/kutija-ladice-cover.jpg"},{"id":162,"name":"Zidna saksija s pliticom","pictureUrl":"/brand/nana/products/decor/zidna-saksija-plitica-cover.jpg"},{"id":146,"name":"Podmetači s držačem","pictureUrl":"/brand/nana/products/decor/podmetaci-set-cover.jpg"},{"id":149,"name":"Čipkasti straničnik","pictureUrl":"/brand/nana/products/decor/cipkasti-stranicnik-cover.jpg"}]';
DECLARE @selected TABLE (id int, name nvarchar(200), pictureUrl nvarchar(500));
INSERT INTO @selected SELECT * FROM OPENJSON(@json) WITH (id int, name nvarchar(200), pictureUrl nvarchar(500));
INSERT INTO @selected VALUES (99, N'Posudica srce', N'/brand/nana/products/decor/posudica-srce-cover.jpg');
UPDATE p SET Brand=N'Nana arhiva', QuantityInStock=0, IsSuggested=0, IsBestSelling=0, IsBestReviewed=0
FROM dbo.Products p JOIN @selected s ON p.Id=s.id AND p.Name=s.name
WHERE p.Brand=N'Nana' AND p.PictureUrl LIKE N'/brand/nana/products/decor/%';
SELECT @@ROWCOUNT AS ArchivedProducts;
COMMIT;
SELECT p.Id,p.Name,p.Brand,p.QuantityInStock FROM dbo.Products p JOIN @selected s ON p.Id=s.id AND p.Name=s.name ORDER BY p.Id;
