using Core.Data;
using Core.DTOs;
using Core.Entities.OrderAggregate;
using Core.Validators;

namespace API.Tests;

public class BihPostalCodeTests
{
    [Theory]
    [InlineData("Sarajevo", "71101")]
    [InlineData("sarajevo", "71120")]
    [InlineData("Capljina", "88300")]
    [InlineData("Banja Luka", "78000")]
    [InlineData("Široki Brijeg", "88220")]
    [InlineData("Foča", "73301")]
    [InlineData("Prijedor", "79101")]
    [InlineData("Zenica", "72104")]
    public void A_listed_place_and_its_code_belong_together(string city, string code) =>
        Assert.True(BihPostalCodes.IsValidPair(city, code));

    [Theory]
    [InlineData("Sarajevo", "88000")]
    [InlineData("Sarajvo", "71101")]
    [InlineData("Mostar", "8800")]
    [InlineData("Čapljina", "88302")]
    public void A_wrong_pair_or_a_typo_is_rejected(string city, string code) =>
        Assert.False(BihPostalCodes.IsValidPair(city, code));

    [Theory]
    [InlineData("Bosna i Hercegovina", true)]
    [InlineData("BiH", true)]
    [InlineData("BA", true)]
    [InlineData("Hrvatska", false)]
    public void Recognises_Bosnia_and_Herzegovina(string country, bool expected) =>
        Assert.Equal(expected, BihPostalCodes.IsBih(country));

    [Fact]
    public void An_order_to_a_wrong_pair_in_Bosnia_and_Herzegovina_fails_validation()
    {
        var validator = new CreateOrderDtoValidator();
        var order = Order("Sarajevo", "88000", "Bosna i Hercegovina");

        Assert.False(validator.Validate(order).IsValid);
        Assert.True(validator.Validate(Order("Sarajevo", "71101", "Bosna i Hercegovina")).IsValid);
        Assert.True(validator.Validate(Order("Zagreb", "10000", "Hrvatska")).IsValid);
    }

    private static CreateOrderDto Order(string city, string code, string country) => new()
    {
        CartId = "cart",
        DeliveryMethodId = 1,
        ShippingAddress = new ShippingAddress { Name = "Test", Line1 = "Ulica 1", City = city, PostalCode = code, Country = country },
    };
}
