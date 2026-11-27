using System;

namespace Core.Entities;

public class CartItem
{
    public int ProductId { get; set; }
    public required string ProductName { get; set; }
    public decimal Price { get; set; }
    public int Quantity { get; set; }
    public required string PictureUrl { get; set; }
    public required string Brand { get; set; }
    public string Type { get; set; } = string.Empty;
    /// <summary>Name or short text the customer wants on a personalizable product.</summary>
    public string? Personalization { get; set; }
    /// <summary>Colour key the customer chose for a piece with colour options.</summary>
    public string? Color { get; set; }
}