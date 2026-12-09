using Core.Entities;
using Core.Entities.OrderAggregate;
using API.Controllers;
using Infrastructure.Data;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;
using Microsoft.Extensions.Logging.Abstractions;
using System.Security.Claims;
using System.Text.Json;

namespace API.Tests;

public class NanaDecorCatalogSeedTests
{
    [Fact]
    public async Task Seed_adds_the_active_catalogue_once_and_leaves_withdrawn_pieces_out()
    {
        await using var context = CreateContext();

        await NanaDecorCatalogSeed.SeedAsync(context);
        await NanaDecorCatalogSeed.SeedAsync(context);

        var products = await context.Products.Include(p => p.Images).Include(p => p.ProductType).ToListAsync();
        Assert.Equal(39, products.Count);
        Assert.Equal(39, products.Select(p => p.Name).Distinct().Count());
        Assert.DoesNotContain(products, p => p.Name == "Rebrasta klizna kutija");
        Assert.DoesNotContain(products, p => p.Name is "Orašar" or "Polarni medvjed" or "Flusso skulptura" or "Jelen");
        Assert.Contains(products, p => p.Name == "Mini vaza s magnetom" && p.ProductType.Name == "Vaze");
        Assert.All(products, p =>
        {
            Assert.Equal("Nana", p.Brand);
            Assert.StartsWith("/brand/nana/products/decor/", p.PictureUrl);
            Assert.NotEmpty(p.Images);
            Assert.Equal(p.PictureUrl, p.Images.Single(i => i.IsPrimary).Url);
            Assert.Equal(["white", "pink", "beige", "olive"], p.GetColorOptions());
        });
        Assert.Equal(0, products.Count(p => p.IsPersonalizable));
    }

    [Fact]
    public async Task Seed_reuses_existing_type_and_skips_existing_product()
    {
        await using var context = CreateContext();
        var lamps = new ProductType { Name = "Lampe" };
        context.ProductTypes.Add(lamps);
        context.Products.Add(new Product
        {
            Name = "Cumulis lampa", Description = "Postojeći opis", Price = 1m, PictureUrl = "/x.jpg",
            ProductType = lamps, Brand = "Nana"
        });
        await context.SaveChangesAsync();

        await NanaDecorCatalogSeed.SeedAsync(context);

        Assert.Equal(1, await context.ProductTypes.CountAsync(t => t.Name == "Lampe"));
        var existing = await context.Products.SingleAsync(p => p.Name == "Cumulis lampa");
        Assert.Equal("Postojeći opis", existing.Description);
        Assert.Equal(39, await context.Products.CountAsync());
    }

    [Fact]
    public async Task Seed_refreshes_managed_products_and_archives_rejected_designs_without_deleting_them()
    {
        await using var context = CreateContext();
        var type = new ProductType { Name = "Figurice" };
        var rejected = new Product
        {
            Name = "Mačka koja zijeva", Description = "Originalni opis", Price = 19,
            PictureUrl = "/brand/nana/products/decor/macka-figurica-1.jpg", Brand = "Nana",
            ProductType = type, QuantityInStock = 12, IsSuggested = true
        };
        var retained = new Product
        {
            Name = "Cumulis lampa", Description = "Stari opis", Price = 1,
            PictureUrl = "/brand/nana/products/decor/cumulis-lampa-studio.png", Brand = "Nana",
            ProductType = type, QuantityInStock = 7
        };
        retained.Images.Add(new ProductImage { Url = retained.PictureUrl, AltText = retained.Name, IsPrimary = true });
        context.Products.AddRange(rejected, retained);
        await context.SaveChangesAsync();
        var retainedId = retained.Id;
        var rejectedId = rejected.Id;

        await NanaDecorCatalogSeed.SeedAsync(context);
        await NanaDecorCatalogSeed.SeedAsync(context);

        Assert.Equal(39, await context.Products.CountAsync(p => p.Brand == "Nana"));
        Assert.Equal(NanaDecorCatalogSeed.ArchivedBrand, (await context.Products.FindAsync(rejectedId))!.Brand);
        Assert.Equal(0, rejected.QuantityInStock);
        Assert.False(rejected.IsSuggested);
        Assert.Equal(retainedId, retained.Id);
        Assert.Equal(7, retained.QuantityInStock);
        Assert.Equal("Lampe", retained.ProductType.Name);
        Assert.True(retained.Price > 1);
        Assert.Equal(retained.PictureUrl, retained.Images.Single(i => i.IsPrimary).Url);
        Assert.Equal(retained.Images.Count, retained.Images.Select(i => i.Url).Distinct().Count());
        Assert.EndsWith("cumulis-lampa-cover.jpg", retained.PictureUrl);
        Assert.DoesNotContain(retained.Images, i => i.Url.EndsWith("cumulis-lampa-studio.png"));
    }

    [Theory]
    [InlineData("Rebrasta klizna kutija", "rebrasta-klizna-kutija-studio.webp")]
    [InlineData("Orašar", "orasar-studio.png")]
    [InlineData("Ovalna tacna", "ovalna-tacna-cover.jpg")]
    [InlineData("Mrežasta zdjela", "mrezasta-zdjela-cover.jpg")]
    [InlineData("Mjesečeva posudica", "mjesec-posudica-cover.jpg")]
    [InlineData("Kutija sa šarkom", "kutija-sarka-cover.jpg")]
    [InlineData("Samoocjedna posudica za sapun", "posudica-sapun-cover.jpg")]
    [InlineData("Zen podmetači", "podmetac-zen-cover.jpg")]
    [InlineData("Biserni okvir", "biserni-okvir-cover.jpg")]
    [InlineData("Mjehurasti pladanj", "pladanj-mjehurici-cover.jpg")]
    [InlineData("Konus za prstenje", "konus-prstenje-cover.jpg")]
    [InlineData("Japandi zidna vaza", "zidna-vaza-cover.jpg")]
    [InlineData("Saćasta vaza", "curved-vaza-cover.jpg")]
    [InlineData("Mačka posudica za sapun", "macka-sapun-cover.jpg")]
    [InlineData("Stalak za ogrlice", "stalak-ogrlice-cover.jpg")]
    [InlineData("Kutija s ladicama", "kutija-ladice-cover.jpg")]
    [InlineData("Zidna saksija s pliticom", "zidna-saksija-plitica-cover.jpg")]
    [InlineData("Podmetači s držačem", "podmetaci-set-cover.jpg")]
    [InlineData("Čipkasti straničnik", "cipkasti-stranicnik-cover.jpg")]
    [InlineData("Posudica srce", "posudica-srce-cover.jpg")]
    [InlineData("Zidna kuka", "zidna-kuka-cover.jpg")]
    [InlineData("Lampa od listića", "lisnata-lampa-cover.jpg")]
    [InlineData("ZARA vaza", "zara-vaza-cover.jpg")]
    [InlineData("Duga rebrasta saksija", "duga-saksija-cover.jpg")]
    [InlineData("Rebrasta zdjela", "rebrasta-zdjela-cover.jpg")]
    [InlineData("Saksije na drvenoj šipki", "saksija-na-sipki-cover.jpg")]
    [InlineData("Zidni nosač za drvene šipke", "nosac-sipki-cover.jpg")]
    [InlineData("Saksija od užeta", "saksija-uze-cover.jpg")]
    [InlineData("Polica s kukicama za ključeve", "polica-kljucevi-cover.jpg")]
    [InlineData("Postolje za biljke", "postolje-biljke-cover.jpg")]
    [InlineData("Talasasta lampa", "valovita-lampa-cover.jpg")]
    [InlineData("Torbica za četkice", "torbica-cetkice-cover.jpg")]
    [InlineData("VØID DROP vaza", "void-drop-cover.jpg")]
    [InlineData("Zephyr vaza", "zephyr-vaza-cover.jpg")]
    [InlineData("Zidna saksija", "zidna-saksija-cover.jpg")]
    [InlineData("Zidni držač za ključeve", "odlagaliste-kljucevi-cover.jpg")]
    [InlineData("Zidni držač za reznice", "stanica-reznice-cover.jpg")]
    [InlineData("Rebrasta čaša za četkice", "rebrasta-casa-cover.jpg")]
    [InlineData("Pladanj Aura", "pladanj-aura-cover.jpg")]
    [InlineData("Mrežasta čaša", "mrezasta-casa-cover.jpg")]
    [InlineData("Jastučasta saksija", "jastucasta-saksija-cover.jpg")]
    [InlineData("Kumo okvir", "kumo-okvir-cover.jpg")]
    [InlineData("Japandi rebrasti pladanj", "pladanj-japandi-cover.jpg")]
    [InlineData("Instax okvir", "instax-okvir-cover.jpg")]
    [InlineData("Aurelia vaze", "aurelia-vaza-cover.jpg")]
    [InlineData("Futrola za AirPods Pro 2", "futrola-airpods-cover.jpg")]
    [InlineData("Rebrasta LED lampa", "rebrasta-led-lampa-cover.jpg")]
    [InlineData("Rebrasta okrugla posudica", "rebrasta-okrugla-posudica-cover.jpg")]
    [InlineData("Japandi jelka", "japandi-jelka-1.jpg")]
    [InlineData("Kutija s uzorkom", "kutija-uzorak-cover.jpg")]
    [InlineData("Japandi svijećnjaci", "japandi-svijecnjak-cover.jpg")]
    [InlineData("Rebrasta kutija", "rebrasta-kutija-cover.jpg")]
    [InlineData("Spiralni podmetači", "spirala-podmetaci-cover.jpg")]
    [InlineData("Podmetači u obliku jelke", "jelka-podmetaci-cover.jpg")]
    [InlineData("Ukras s imenom", "ukras-s-imenom-cover.jpg")]
    [InlineData("Držač za salvete u obliku lista monstere", "monstera-salvete-cover.jpg")]
    [InlineData("Rebrasta korpica", "rebrasti-pladanj-cover.jpg")]
    [InlineData("Lampa na tronošcu", "tronozac-lampa-cover.jpg")]
    [InlineData("Nordijski organizator", "nordijski-organizer-cover.jpg")]
    [InlineData("Rebrasti organizator za kozmetiku", "rebrasti-organizer-kozmetika-cover.jpg")]
    [InlineData("Rebrasta cvjetna posudica", "rebrasta-cvjetna-posudica-cover.jpg")]
    [InlineData("Rebrasta kutijica", "rebrasta-kutijica-cover.jpg")]
    [InlineData("Origami zvijezda", "origami-zvijezde-cover.jpg")]
    [InlineData("Rebrasta kvadratna posudica", "rebrasta-kvadratna-posudica-cover.jpg")]
    [InlineData("Okrugla posudica", "okrugla-posudica-cover.jpg")]
    [InlineData("Rebrasta vaza", "rebrasta-vaza-cover.jpg")]
    [InlineData("Saksija u obliku mačke", "macka-saksija-cover.jpg")]
    public async Task Seed_keeps_only_the_owner_rejected_product_withdrawn(string name, string image)
    {
        await using var context = CreateContext();
        var product = new Product
        {
            Name = name, Description = "Sačuvani opis", Price = 15,
            PictureUrl = "/brand/nana/products/decor/" + image,
            Brand = "Nana", ProductType = new ProductType { Name = "Odlaganje" },
            QuantityInStock = 9, IsSuggested = true, IsBestSelling = true, IsBestReviewed = true
        };
        context.Products.Add(product);
        await context.SaveChangesAsync();
        var id = product.Id;

        await NanaDecorCatalogSeed.SeedAsync(context);
        await NanaDecorCatalogSeed.SeedAsync(context);

        Assert.Equal(40, await context.Products.CountAsync());
        Assert.Equal(id, product.Id);
        Assert.Equal(Product.ArchivedBrand, product.Brand);
        Assert.Equal(0, product.QuantityInStock);
        Assert.False(product.IsSuggested || product.IsBestSelling || product.IsBestReviewed);
        Assert.Equal("Sačuvani opis", product.Description);
    }

    [Fact]
    public async Task Seed_reactivates_original_ids_and_stock_without_resetting_subsequent_stock_changes()
    {
        await using var context = CreateContext();
        var product = new Product
        {
            Name = "Cumulis lampa", Description = "Arhiva", Price = 1,
            PictureUrl = "/brand/nana/products/decor/cumulis-lampa-studio.png",
            Brand = Product.ArchivedBrand, QuantityInStock = 0,
            ProductType = new ProductType { Name = "Lampe" }
        };
        context.Products.Add(product);
        await context.SaveChangesAsync();
        var id = product.Id;

        await NanaDecorCatalogSeed.SeedAsync(context);
        Assert.Equal(id, product.Id);
        Assert.Equal("Nana", product.Brand);
        Assert.Equal(12, product.QuantityInStock);

        product.QuantityInStock = 5;
        await context.SaveChangesAsync();
        await NanaDecorCatalogSeed.SeedAsync(context);
        Assert.Equal(5, product.QuantityInStock);
        Assert.Equal(39, await context.Products.CountAsync());
    }

    [Theory]
    [InlineData(null)]
    [InlineData("User")]
    public async Task Archived_details_and_image_gallery_are_not_public(string? role)
    {
        await using var context = CreateContext();
        var product = new Product
        {
            Name = "Povučeni proizvod", Description = "Arhiva", Price = 15,
            PictureUrl = "/archived.webp", Brand = Product.ArchivedBrand,
            ProductType = new ProductType { Name = "Odlaganje" }
        };
        context.Products.Add(product);
        await context.SaveChangesAsync();
        var controller = new ProductsController(new UnitOfWork(context), null!, null!, null!, NullLogger<ProductsController>.Instance)
        {
            ControllerContext = new ControllerContext { HttpContext = new DefaultHttpContext() }
        };
        if (role is not null)
            controller.HttpContext.User = new ClaimsPrincipal(new ClaimsIdentity([new Claim(ClaimTypes.Role, role)], "Test"));

        Assert.IsType<NotFoundResult>((await controller.GetProduct(product.Id)).Result);
        Assert.IsType<NotFoundResult>((await controller.GetProductImages(product.Id)).Result);
    }

    [Fact]
    public async Task Proofread_name_reuses_the_existing_id_and_stock()
    {
        await using var context = CreateContext();
        var product = new Product
        {
            Name = "Rebrasti organizer za četkice", Description = "Stari opis", Price = 1,
            PictureUrl = "/brand/nana/products/decor/rebrasti-organizer-cover.jpg",
            Brand = "Nana", QuantityInStock = 7, ProductType = new ProductType { Name = "Lampe" }
        };
        context.Products.Add(product);
        await context.SaveChangesAsync();
        var id = product.Id;

        await NanaDecorCatalogSeed.SeedAsync(context);
        await NanaDecorCatalogSeed.SeedAsync(context);

        Assert.Equal(id, product.Id);
        Assert.Equal("Rebrasti organizator za četkice", product.Name);
        Assert.Equal(7, product.QuantityInStock);
        Assert.Equal(39, await context.Products.CountAsync());
    }

    [Fact]
    public async Task Curated_gallery_removes_rejected_source_photos_and_keeps_admin_uploads()
    {
        await using var context = CreateContext();
        var product = new Product
        {
            Name = "Stalak za telefon s mašnom", Description = "Stari opis", Price = 1,
            PictureUrl = "/brand/nana/products/decor/masna-stalak-telefon-studio.webp",
            Brand = "Nana", ProductType = new ProductType { Name = "Lampe" }
        };
        product.Images.Add(new ProductImage { Url = product.PictureUrl, IsPrimary = true });
        product.Images.Add(new ProductImage { Url = "/brand/nana/products/decor/masna-stalak-telefon-1.jpg" });
        product.Images.Add(new ProductImage { Url = "/uploads/owner-photo.jpg" });
        context.Products.Add(product);
        await context.SaveChangesAsync();

        await NanaDecorCatalogSeed.SeedAsync(context);
        await NanaDecorCatalogSeed.SeedAsync(context);

        Assert.DoesNotContain(product.Images, i => i.Url.Contains("-studio.") || i.Url.EndsWith("masna-stalak-telefon-1.jpg"));
        Assert.Contains(product.Images, i => i.Url == "/uploads/owner-photo.jpg");
        Assert.Equal(product.PictureUrl, product.Images.Single(i => i.IsPrimary).Url);
        Assert.Equal("Stalak za telefon s mašnom", product.Images.Single(i => i.IsPrimary).AltText);
    }

    [Fact]
    public async Task Startup_corrections_converge_the_93_product_live_catalogue_without_resetting_retained_stock_or_prices()
    {
        await using var context = CreateContext();
        using var stream = typeof(NanaDecorCatalogSeedTests).Assembly
            .GetManifestResourceStream("API.Tests.Fixtures.nana-legacy-products.json")!;
        using var fixture = await JsonDocument.ParseAsync(stream);
        var type = new ProductType { Name = "Legacy catalogue" };
        foreach (var row in fixture.RootElement.EnumerateArray())
        {
            var product = new Product
            {
                Id = row.GetProperty("id").GetInt32(), Name = row.GetProperty("name").GetString()!,
                Description = "Legacy description", Brand = "Nana", ProductType = type,
                Price = row.GetProperty("price").GetDecimal(), QuantityInStock = row.GetProperty("stock").GetInt32(),
                PictureUrl = row.GetProperty("pictureUrl").GetString()!
            };
            product.Images.Add(new ProductImage { Url = product.PictureUrl, IsPrimary = true });
            context.Products.Add(product);
        }
        context.SiteSettings.Add(new SiteSettings { Key = "Currency", Value = "{\"code\":\"BAM\",\"symbol\":\"KM\",\"spaceBetween\":false}" });
        await context.SaveChangesAsync();
        var originals = await context.Products.ToDictionaryAsync(p => p.Id, p => new { p.Price, p.QuantityInStock });

        Assert.True(await NanaDecorCatalogSeed.ApplyCorrectionsAsync(context));

        var products = await context.Products.Include(p => p.Images).Include(p => p.ProductType).ToListAsync();
        var active = products.Where(p => p.Brand == "Nana").ToList();
        Assert.Equal(39, active.Count);
        Assert.Equal(65, products.Count(p => p.Brand == Product.ArchivedBrand));
        Assert.Equal(104, products.Count); // All 93 IDs survive, and eleven new small products are added.
        Assert.All(active.Where(p => originals.ContainsKey(p.Id)), p =>
        {
            Assert.Equal(originals[p.Id].Price, p.Price);
            Assert.Equal(originals[p.Id].QuantityInStock, p.QuantityInStock);
        });
        Assert.All(originals.Keys, id => Assert.Contains(products, p => p.Id == id));
        Assert.DoesNotContain(active, p => p.Id is 117 or 123);
        Assert.Equal(5, active.Count(p => p.ProductType.Name == "Okviri za slike"));
        Assert.All(active, p => Assert.Equal(p.PictureUrl, p.Images.Single(i => i.IsPrimary).Url));
        Assert.Single(await context.SiteSettings.Where(s => s.Key == NanaDecorCatalogSeed.AppliedRevisionSetting).ToListAsync());
        using var currency = JsonDocument.Parse((await context.SiteSettings.SingleAsync(s => s.Key == "Currency")).Value);
        Assert.True(currency.RootElement.GetProperty("spaceBetween").GetBoolean());
        Assert.Equal("KM", currency.RootElement.GetProperty("symbol").GetString());
        Assert.False(await NanaDecorCatalogSeed.ApplyCorrectionsAsync(context));
        Assert.Equal(104, await context.Products.CountAsync());
    }

    [Theory]
    [InlineData("Noli", "/brand/noli/product.jpg")]
    [InlineData("Nana", "/uploads/owner-product.jpg")]
    public async Task Startup_corrections_leave_other_and_unmanaged_stores_untouched(string brand, string picture)
    {
        await using var context = CreateContext();
        context.Products.Add(new Product { Name = "Owner product", Description = "Keep", Brand = brand,
            PictureUrl = picture, Price = 321, QuantityInStock = 7, ProductType = new ProductType { Name = "Owner type" } });
        await context.SaveChangesAsync();

        Assert.False(await NanaDecorCatalogSeed.ApplyCorrectionsAsync(context));
        Assert.Equal(1, await context.Products.CountAsync());
        Assert.Equal(1, await context.ProductTypes.CountAsync());
        Assert.Empty(await context.SiteSettings.ToListAsync());
        Assert.Equal(321, (await context.Products.SingleAsync()).Price);
    }

    [Fact]
    public async Task Startup_revision_does_not_overwrite_later_administrator_edits_on_restart()
    {
        await using var context = CreateContext();
        await NanaDecorCatalogSeed.SeedAsync(context);
        Assert.True(await NanaDecorCatalogSeed.ApplyCorrectionsAsync(context));
        var photo = await context.Products.SingleAsync(p => p.Name == "Cvijet za fotografije");
        photo.Price = 123;
        photo.QuantityInStock = 3;
        photo.Description = "Owner description";
        photo.Images.Add(new ProductImage { Url = "/uploads/custom-photo.jpg" });
        await context.SaveChangesAsync();

        Assert.False(await NanaDecorCatalogSeed.ApplyCorrectionsAsync(context));
        Assert.Equal(123, photo.Price);
        Assert.Equal(3, photo.QuantityInStock);
        Assert.Equal("Owner description", photo.Description);
        Assert.Contains(photo.Images, i => i.Url == "/uploads/custom-photo.jpg");
    }

    [Fact]
    public async Task A_new_revision_keeps_manual_archives_and_administrator_uploads()
    {
        await using var context = CreateContext();
        await NanaDecorCatalogSeed.SeedAsync(context);
        Assert.True(await NanaDecorCatalogSeed.ApplyCorrectionsAsync(context));
        var product = await context.Products.SingleAsync(p => p.Name == "Cumulis lampa");
        product.Brand = Product.ArchivedBrand;
        product.QuantityInStock = 0;
        var photo = await context.Products.SingleAsync(p => p.Name == "Cvijet za fotografije");
        photo.Price = 456;
        photo.Images.Add(new ProductImage { Url = "/uploads/owner-picture.jpg" });
        (await context.SiteSettings.SingleAsync(s => s.Key == NanaDecorCatalogSeed.AppliedRevisionSetting)).Value = "previous-revision";
        await context.SaveChangesAsync();

        Assert.True(await NanaDecorCatalogSeed.ApplyCorrectionsAsync(context));
        Assert.Equal(Product.ArchivedBrand, product.Brand);
        Assert.Equal(0, product.QuantityInStock);
        Assert.Equal(456, photo.Price);
        Assert.Contains(photo.Images, i => i.Url == "/uploads/owner-picture.jpg");
        Assert.Equal(39, await context.Products.CountAsync());
    }

    private static StoreContext CreateContext()
    {
        var options = new DbContextOptionsBuilder<StoreContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .ConfigureWarnings(w => w.Ignore(InMemoryEventId.TransactionIgnoredWarning))
            .Options;

        var context = new StoreContext(options)
        {
            Products = null!,
            ProductTypes = null!,
            Addresses = null!,
            DeliveryMethods = null!,
            Orders = null!,
            OrderItems = null!,
            Reviews = null!,
            Favourites = null!,
            Discounts = null!,
            Vouchers = null!,
            VoucherStatusHistory = null!,
            SiteSettings = null!,
            Refunds = null!,
            ProductImages = null!,
            ShopSettings = null!
        };

        context.Products = context.Set<Product>();
        context.ProductTypes = context.Set<ProductType>();
        context.Addresses = context.Set<Address>();
        context.DeliveryMethods = context.Set<DeliveryMethod>();
        context.Orders = context.Set<Order>();
        context.OrderItems = context.Set<OrderItem>();
        context.Reviews = context.Set<Review>();
        context.Favourites = context.Set<Favourite>();
        context.Discounts = context.Set<Discount>();
        context.Vouchers = context.Set<Voucher>();
        context.VoucherStatusHistory = context.Set<VoucherStatusHistory>();
        context.SiteSettings = context.Set<SiteSettings>();
        context.Refunds = context.Set<Refund>();
        context.ProductImages = context.Set<ProductImage>();
        context.ShopSettings = context.Set<ShopSettings>();

        return context;
    }
}
