using System.Globalization;
using System.Reflection;
using System.Text;
using System.Text.Json;

namespace Core.Data;

/// <summary>
/// Bosnia and Herzegovina places and postal codes (production/postal/bih-postal-codes.source.txt).
/// Checkout lets customers pick both from this list; the server checks that the pair belongs together.
/// </summary>
public static class BihPostalCodes
{
    private sealed record Entry(string Code, string City, string? Area);

    private static readonly string[] BihNames =
        ["bosna i hercegovina", "bosna i hercegovine", "bih", "ba", "bosnia and herzegovina", "bosnia & herzegovina"];

    private static readonly Lazy<IReadOnlyList<Entry>> Entries = new(Load);

    public static bool IsBih(string? country) => BihNames.Contains(Fold(country));

    /// <summary>True when the postal code is one of the listed codes of that place.</summary>
    public static bool IsValidPair(string? city, string? postalCode)
    {
        var place = Fold(city);
        var code = postalCode?.Trim();
        return Entries.Value.Any(e => e.Code == code && Fold(e.City) == place);
    }

    private static IReadOnlyList<Entry> Load()
    {
        using var stream = typeof(BihPostalCodes).Assembly.GetManifestResourceStream("Core.Data.bih-postal-codes.json")
            ?? throw new InvalidOperationException("The Bosnia and Herzegovina postal code list is missing.");
        return JsonSerializer.Deserialize<List<Entry>>(stream, new JsonSerializerOptions { PropertyNameCaseInsensitive = true }) ?? [];
    }

    // Lower case without diacritics and with single spaces, the same way the client compares names.
    private static string Fold(string? value)
    {
        var text = (value ?? string.Empty).Trim().ToLowerInvariant().Replace("đ", "dj");
        var builder = new StringBuilder(text.Length);
        foreach (var c in text.Normalize(NormalizationForm.FormD))
        {
            if (CharUnicodeInfo.GetUnicodeCategory(c) != UnicodeCategory.NonSpacingMark) builder.Append(c);
        }
        return string.Join(' ', builder.ToString().Normalize(NormalizationForm.FormC).Split(' ', StringSplitOptions.RemoveEmptyEntries));
    }
}
