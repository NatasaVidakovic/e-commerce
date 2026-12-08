using API.Controllers;
using Core.Entities;
using Infrastructure.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace API.Tests;

public class ProductPrintModelAccessTests
{
    [Fact]
    public void Print_model_route_requires_admin_and_is_not_cacheable()
    {
        var controller = typeof(AdminController);
        Assert.Contains(controller.GetCustomAttributes(typeof(AuthorizeAttribute), true).Cast<AuthorizeAttribute>(),
            attribute => attribute.Roles == "Admin");
        var method = controller.GetMethod(nameof(AdminController.GetProductPrintModel))!;
        var cache = Assert.Single(method.GetCustomAttributes(typeof(ResponseCacheAttribute), true).Cast<ResponseCacheAttribute>());
        Assert.True(cache.NoStore);
        Assert.Equal(ResponseCacheLocation.None, cache.Location);
    }

    [Theory]
    [InlineData("Nana", true)]
    [InlineData(Product.ArchivedBrand, true)]
    [InlineData("Other brand", false)]
    public void Model_reference_is_matched_to_managed_catalogue_products(string brand, bool expected)
    {
        var model = NanaProductPrintModels.Find(new Product { Name = "Cumulis lampa", Brand = brand, Description = "", PictureUrl = "/cover.jpg" });
        Assert.Equal(expected, model is not null);
        if (model is not null) Assert.StartsWith("https://makerworld.com/", model.SourceUrl);
    }

    [Fact]
    public void Unknown_product_has_no_invented_model_reference()
    {
        Assert.Null(NanaProductPrintModels.Find(new Product { Name = "Custom order", Brand = "Nana", Description = "", PictureUrl = "/cover.jpg" }));
    }
}
