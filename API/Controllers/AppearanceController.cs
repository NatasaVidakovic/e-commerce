using System.ComponentModel.DataAnnotations;
using API.RequestHelpers;
using Core.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers;

public class AppearanceController(ISiteSettingsService siteSettingsService) : BaseApiController
{
    private const string BrandSettingKey = "StorefrontBrand";

    /// <summary>Nana (the 3D printed home decor store) is shown until an administrator picks another appearance.</summary>
    public const string DefaultBrand = "nana";

    // The storefront needs the selected appearance before rendering, including for guests.
    [AllowAnonymous]
    [HttpGet]
    [ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
    public async Task<ActionResult<StorefrontAppearanceDto>> Get()
    {
        var brand = await siteSettingsService.GetValueAsync(BrandSettingKey);
        return Ok(new StorefrontAppearanceDto { Brand = brand is "default" or "noli" or "lumen" or "nana" ? brand : DefaultBrand });
    }

    [Authorize(Roles = "Admin")]
    [HttpPut]
    [InvalidateCache("api/sitesettings|")]
    public async Task<ActionResult<StorefrontAppearanceDto>> Update(StorefrontAppearanceDto dto)
    {
        await siteSettingsService.SetAsync(BrandSettingKey, dto.Brand);
        return Ok(dto);
    }
}

public class StorefrontAppearanceDto
{
    [Required]
    [RegularExpression("^(default|noli|lumen|nana)$")]
    public string Brand { get; set; } = string.Empty;
}
