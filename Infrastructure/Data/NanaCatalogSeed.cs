using Core.Entities;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Data;

/// <summary>
/// Opt-in local test catalog for the Nana appearance (NanaDemo:SeedCatalog=true).
/// Additive and idempotent: it only adds Nana products once and never edits existing data or site settings.
/// </summary>
public static class NanaCatalogSeed
{
    private const string Brand = "Nana";

    public static async Task SeedAsync(StoreContext context)
    {
        if (await context.Products.AnyAsync(p => p.Brand == Brand)) return;

        await using var transaction = await context.Database.BeginTransactionAsync();
        var lamps = await GetOrCreateTypeAsync(context, "Lampe", "Skulpturalne lampe s mekim, toplim svjetlom.", 10);
        var vases = await GetOrCreateTypeAsync(context, "Vaze", "Rebraste i talasaste vaze u mat bijeloj.", 11);
        var decorations = await GetOrCreateTypeAsync(context, "Dekoracije", "Činije i posude za mirne kutke doma.", 12);
        var ornaments = await GetOrCreateTypeAsync(context, "Ornamenti", "Mali skulpturalni predmeti za police i stolove.", 13);
        var candleHolders = await GetOrCreateTypeAsync(context, "Svijećnjaci", "Svijećnjaci i svijeće u rebrastim formama.", 14);
        await context.SaveChangesAsync();

        context.Products.AddRange(
            Create("Oblak lampa", "Stona lampa u obliku pečurke s rebrastim sjenilom koje meko raspršuje toplo svjetlo.", 129m, "lamp-oblak", lamps, suggested: true, bestSelling: true),
            Create("Svjetlo lampa", "Rebrasta lampa za noćni ormarić ili policu. Mat bijela, s prigušenim toplim sjajem.", 119m, "lamp-svjetlo", lamps, suggested: true),
            Create("Val vaza", "Vaza s mekim spiralnim rebrima. Lijepa sama ili s nekoliko grančica.", 69m, "vase-val", vases, suggested: true, bestSelling: true),
            Create("Talas vaza", "Manja talasasta vaza za suho cvijeće i tihe kutke.", 54m, "vase-talas", vases),
            Create("Školjka činija", "Dekorativna činija s valovitim rubom, za sitnice, nakit ili samo kao forma.", 49m, "tray-skoljka", decorations, suggested: true),
            Create("Latica posuda", "Plitka posuda nepravilnog ruba, inspirisana laticama.", 42m, "tray-latica", decorations, bestSelling: true),
            Create("Čvor ornament", "Skulpturalni čvor u mat bijeloj. Mali predmet koji smiruje policu.", 39m, "knot-cvor", ornaments, suggested: true),
            Create("Beskraj ornament", "Ornament u obliku beskonačne petlje, mekih linija i toplog tona.", 36m, "knot-beskraj", ornaments),
            Create("Plamen svijećnjak", "Rebrasti svijećnjak sa svijećom od sojinog voska i tihim mirisom pamuka.", 34m, "candle-plamen", candleHolders, suggested: true, bestSelling: true),
            Create("Tišina svijećnjak", "Niski rebrasti svijećnjak za večeri uz knjigu i prigušeno svjetlo.", 29m, "candle-tisina", candleHolders)
        );
        await context.SaveChangesAsync();
        await transaction.CommitAsync();
    }

    private static async Task<ProductType> GetOrCreateTypeAsync(StoreContext context, string name, string description, int sortOrder)
    {
        var type = await context.ProductTypes.SingleOrDefaultAsync(t => t.Name == name);
        if (type is not null) return type;
        type = new ProductType { Name = name, Description = description, SortOrder = sortOrder };
        context.ProductTypes.Add(type);
        return type;
    }

    private static Product Create(string name, string description, decimal price, string image, ProductType type,
        bool suggested = false, bool bestSelling = false) => new()
    {
        Name = name,
        Description = description,
        Price = price,
        PictureUrl = $"/brand/nana/products/{image}.jpg",
        ProductType = type,
        Brand = Brand,
        QuantityInStock = 12,
        IsSuggested = suggested,
        IsBestSelling = bestSelling
    };
}
