using System;
using Core.Interfaces;

namespace Core.Entities;

public class Product : BaseEntity, IDtoConvertible
{
    public const string ArchivedBrand = "Nana arhiva";

    public required string Name { get; set; }
    public required string Description { get; set; }
    public decimal Price { get; set; }
    public required string PictureUrl { get; set; }
    public int ProductTypeId { get; set; }
    public ProductType ProductType { get; set; } = null!;
    public required string Brand { get; set; }
    public int QuantityInStock { get; set; }
    public bool IsSuggested { get; set; }
    public bool IsBestSelling { get; set; }
    public bool IsBestReviewed { get; set; }
    public float? AdminRating { get; set; }
    /// <summary>When true the customer must enter a name or short text that is printed on the piece.</summary>
    public bool IsPersonalizable { get; set; }
    /// <summary>Comma separated colour keys the piece can be printed in (e.g. "white,pink,beige,olive"); null when there is no choice.</summary>
    public string? ColorOptions { get; set; }

    public const int ColorOptionsMaxLength = 200;

    public IReadOnlyList<string> GetColorOptions() =>
        string.IsNullOrWhiteSpace(ColorOptions)
            ? []
            : ColorOptions.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
    public ICollection<Favourite> Favourites { get; set; } = [];
    public ICollection<Review> Reviews { get; set; } = [];
    public ICollection<Discount>? Discounts { get; set; } = [];
    public ICollection<ProductImage> Images { get; set; } = [];
}
