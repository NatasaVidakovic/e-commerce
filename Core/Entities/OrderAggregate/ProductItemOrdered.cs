using System;

namespace Core.Entities.OrderAggregate;

public class ProductItemOrdered
{
    public int ProductId { get; set; }
    public required string ProductName { get; set; }
    public required string PictureUrl { get; set; }
    public string? Personalization { get; set; }
    public string? Color { get; set; }

    public const int PersonalizationMaxLength = 40;
    public const int ColorMaxLength = 20;
}
