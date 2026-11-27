using System;
using Core.Entities.OrderAggregate;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Config;

public class OrderItemConfig : IEntityTypeConfiguration<OrderItem>
{
    public void Configure(EntityTypeBuilder<OrderItem> builder)
    {
        builder.OwnsOne(x => x.ItemOrdered, i =>
        {
            i.WithOwner();
            i.Property(p => p.Personalization).HasMaxLength(ProductItemOrdered.PersonalizationMaxLength);
            i.Property(p => p.Color).HasMaxLength(ProductItemOrdered.ColorMaxLength);
        });
        builder.Property(x => x.Price).HasColumnType("decimal(18,2)");
        builder.Property(x => x.OriginalUnitPrice).HasColumnType("decimal(18,2)");
    }
}
