using System.Text.Json;
using Core.Entities;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Data;

/// <summary>
/// Opt-in development catalogue. Updates only known Nana seed records, preserves
/// product IDs and historical references, and reversibly archives rejected designs.
/// </summary>
public static class NanaDecorCatalogSeed
{
    private const string Brand = "Nana";
    public const string ArchivedBrand = Product.ArchivedBrand;
    private const string ImageRoot = "/brand/nana/products/decor/";
    public const string Colors = "white,pink,beige,olive";
    public const int MaxRecords = 150;
    private sealed record Piece(string Name, string Description, decimal Price, string Category,
        string Slug, int ImageCount, string PrimaryImage, bool Personalizable, bool Suggested, bool BestSelling, bool IsActive,
        int? RestoreQuantityInStock, string[]? PreviousNames, string[]? GalleryImages);
    private static readonly Piece[] Pieces = ReadCollection();
    private static readonly string[] RejectedNames = ["Lebdeća svijeća", "Minimalističke jaslice", "Mačka koja zijeva", "Leptir s imenom"];
    private static readonly string[] Categories =
    [
        "Lampe", "Svijećnjaci", "Vaze", "Saksije", "Zidne saksije", "Posudice i pladnjevi", "Kutije",
        "Nakit i kozmetika", "Kuhinja i kupatilo", "Radni sto", "Zidni nosači", "Podmetači", "Okviri za slike",
        "Straničnici", "Novogodišnji ukrasi"
    ];

    private static Piece[] ReadCollection()
    {
        using var stream = typeof(NanaDecorCatalogSeed).Assembly
            .GetManifestResourceStream("Infrastructure.Data.SeedData.nana-catalog.json")
            ?? throw new InvalidOperationException("Nana catalogue resource is missing.");
        var pieces = JsonSerializer.Deserialize<Piece[]>(stream, new JsonSerializerOptions { PropertyNameCaseInsensitive = true })
            ?? throw new InvalidOperationException("Nana catalogue is empty.");
        if (pieces.Length > MaxRecords || pieces.Select(p => p.Name).Distinct().Count() != pieces.Length)
            throw new InvalidOperationException($"Nana catalogue must contain at most {MaxRecords} distinct records.");
        return pieces;
    }

    public static async Task SeedAsync(StoreContext context)
    {
        await using var transaction = await context.Database.BeginTransactionAsync();
        var existing = await context.Products.Include(p => p.Images)
            .Where(p => p.Brand == Brand || p.Brand == ArchivedBrand).ToListAsync();
        foreach (var product in existing.Where(p => RejectedNames.Contains(p.Name) && p.PictureUrl.StartsWith(ImageRoot, StringComparison.Ordinal)))
        {
            Archive(product);
        }
        var types = new Dictionary<string, ProductType>();
        foreach (var category in Categories)
        {
            var type = await context.ProductTypes.SingleOrDefaultAsync(t => t.Name == category);
            if (type is null)
            {
                type = new ProductType { Name = category, Description = category, SortOrder = 10 + Array.IndexOf(Categories, category) };
                context.ProductTypes.Add(type);
            }
            types[category] = type;
        }
        await context.SaveChangesAsync();
        foreach (var piece in Pieces)
        {
            var product = existing.FirstOrDefault(p => (p.Name == piece.Name || (piece.PreviousNames?.Contains(p.Name) ?? false))
                    && p.PictureUrl.StartsWith(ImageRoot, StringComparison.Ordinal))
                ?? existing.FirstOrDefault(p => p.Name == piece.Name && p.Brand == Brand);
            if (product is not null && !product.PictureUrl.StartsWith(ImageRoot, StringComparison.Ordinal)) continue;
            if (!piece.IsActive)
            {
                if (product is not null) Archive(product);
                continue;
            }
            if (product is null)
            {
                product = new Product { Name = piece.Name, Description = piece.Description, PictureUrl = "", Brand = Brand, QuantityInStock = 12 };
                context.Products.Add(product);
            }
            else if (product.Brand == ArchivedBrand && piece.RestoreQuantityInStock.HasValue)
            {
                product.QuantityInStock = piece.RestoreQuantityInStock.Value;
            }
            product.Name = piece.Name;
            product.Description = piece.Description;
            product.Brand = Brand;
            product.Price = piece.Price;
            product.ProductType = types[piece.Category];
            product.IsPersonalizable = piece.Personalizable;
            product.ColorOptions = Colors;
            product.IsSuggested = piece.Suggested;
            product.IsBestSelling = piece.BestSelling;
            product.PictureUrl = ImageRoot + piece.PrimaryImage;
            foreach (var image in product.Images) image.IsPrimary = false;
            var originalGallery = Enumerable.Range(1, piece.ImageCount)
                .Select(n => $"{ImageRoot}{piece.Slug}-{n}.jpg").ToArray();
            var urls = piece.GalleryImages is not null
                ? piece.GalleryImages.Select(name => ImageRoot + name).Distinct().ToArray()
                : new[] { product.PictureUrl }.Concat(originalGallery).Distinct().ToArray();
            // Generated covers (old cut-out "-studio." images and graded "-cover." photos) that are no
            // longer the piece's cover leave the gallery; real photos and administrator uploads stay.
            foreach (var image in product.Images.Where(i => i.Url.StartsWith(ImageRoot, StringComparison.Ordinal)
                && (i.Url.Contains("-studio.", StringComparison.Ordinal) || i.Url.Contains("-cover.", StringComparison.Ordinal)
                    || originalGallery.Contains(i.Url))
                && !urls.Contains(i.Url)).ToArray())
            {
                product.Images.Remove(image);
                context.ProductImages.Remove(image);
            }
            for (var index = 0; index < urls.Length; index++)
            {
                var image = product.Images.SingleOrDefault(i => i.Url == urls[index]);
                if (image is null)
                {
                    image = new ProductImage { Url = urls[index], AltText = piece.Name };
                    product.Images.Add(image);
                }
                image.DisplayOrder = index;
                image.IsPrimary = index == 0;
                image.ThumbnailUrl = image.Url;
                image.AltText = piece.Name;
            }
        }
        await context.SaveChangesAsync();
        await transaction.CommitAsync();
    }

    private static void Archive(Product product)
    {
        product.Brand = ArchivedBrand;
        product.QuantityInStock = 0;
        product.IsSuggested = false;
        product.IsBestSelling = false;
        product.IsBestReviewed = false;
    }
}
