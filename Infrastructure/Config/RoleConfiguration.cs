using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Config;

public class RoleConfiguration : IEntityTypeConfiguration<IdentityRole>
{
    public void Configure(EntityTypeBuilder<IdentityRole> builder)
    {
        builder.HasData(
            new { Id = "admin-id", Name = "Admin", NormalizedName = "ADMIN" },
            new { Id = "customer-id", Name = "Customer", NormalizedName = "CUSTOMER" }
        );
    }
}