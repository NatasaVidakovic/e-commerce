using System;
using Core.Entities;
using Core.Entities.OrderAggregate;
using Core.Interfaces;
using Infrastructure.Config;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace Infrastructure.Data;

public class StoreContext(DbContextOptions options) : IdentityDbContext<AppUser>(options)
{
    public DbSet<Product> Products { get; set; }
    public DbSet<ProductType> ProductTypes { get; set; }
    public DbSet<Address> Addresses { get; set; }
    public DbSet<DeliveryMethod> DeliveryMethods { get; set; }
    public DbSet<Order> Orders { get; set; }
    public DbSet<OrderItem> OrderItems { get; set; }
    public DbSet<Review> Reviews { get; set; }
    public DbSet<Favourite> Favourites { get; set; }
    public DbSet<Discount> Discounts { get; set; }
    public DbSet<Voucher> Vouchers { get; set; }
    public DbSet<VoucherStatusHistory> VoucherStatusHistory { get; set; }
    public DbSet<SiteSettings> SiteSettings { get; set; }
    public DbSet<Refund> Refunds { get; set; }
    public DbSet<ProductImage> ProductImages { get; set; }
    public DbSet<ShopSettings> ShopSettings { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.ApplyConfigurationsFromAssembly(typeof(ProductConfiguration).Assembly);
    }

    public async Task SeedDataAsync(IServiceProvider serviceProvider)
    {
        var seedDataService = serviceProvider.GetRequiredService<ISeedDataService>();
        await seedDataService.SeedDataAsync();
    }
}
