using System.Text.Json;
using Core.DTOs;
using Core.Entities;

namespace Infrastructure.Data;

/// <summary>Private print references, embedded in the API rather than the public client bundle.</summary>
public static class NanaProductPrintModels
{
    private static readonly IReadOnlyDictionary<string, ProductPrintModelDto> Models = ReadModels();

    public static ProductPrintModelDto? Find(Product product) =>
        product.Brand is "Nana" or Product.ArchivedBrand && Models.TryGetValue(product.Name, out var model)
            ? model : null;

    private static Dictionary<string, ProductPrintModelDto> ReadModels()
    {
        using var stream = typeof(NanaProductPrintModels).Assembly
            .GetManifestResourceStream("Infrastructure.Data.SeedData.nana-print-models.json")
            ?? throw new InvalidOperationException("Private print model references are missing.");
        return JsonSerializer.Deserialize<Dictionary<string, ProductPrintModelDto>>(stream,
            new JsonSerializerOptions { PropertyNameCaseInsensitive = true })
            ?? throw new InvalidOperationException("Private print model references are empty.");
    }
}
