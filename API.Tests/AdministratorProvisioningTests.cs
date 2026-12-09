using Core.Entities;
using Infrastructure.Data;
using Infrastructure.Services;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace API.Tests;

public class AdministratorProvisioningTests
{
    [Fact]
    public async Task Ensure_creates_requested_administrator_with_a_hashed_password_and_is_idempotent()
    {
        using var services = CreateServices();
        var users = services.GetRequiredService<UserManager<AppUser>>();
        var roles = services.GetRequiredService<RoleManager<IdentityRole>>();
        var first = await AdministratorProvisioning.EnsureAsync(users, roles, "owner@example.test", "FirstAccess123!");
        var stamp = first.SecurityStamp;
        var second = await AdministratorProvisioning.EnsureAsync(users, roles, "owner@example.test", "FirstAccess123!");
        Assert.Equal(first.Id, second.Id);
        Assert.Equal(stamp, second.SecurityStamp);
        Assert.NotEqual("FirstAccess123!", second.PasswordHash);
        Assert.True(await users.CheckPasswordAsync(second, "FirstAccess123!"));
        Assert.Equal(["Admin"], await users.GetRolesAsync(second));
        Assert.Single(await users.Users.ToListAsync());
    }

    [Fact]
    public async Task Ensure_promotes_existing_user_without_losing_profile_other_roles_or_other_accounts()
    {
        using var services = CreateServices();
        var users = services.GetRequiredService<UserManager<AppUser>>();
        var roles = services.GetRequiredService<RoleManager<IdentityRole>>();
        await roles.CreateAsync(new IdentityRole("Customer"));
        var existing = new AppUser { UserName = "owner", Email = "owner@example.test", FirstName = "Owner" };
        Assert.True((await users.CreateAsync(existing, "OldAccess123!")).Succeeded);
        await users.AddToRoleAsync(existing, "Customer");
        var other = new AppUser { UserName = "other", Email = "other@example.test" };
        await users.CreateAsync(other, "OtherAccess123!");
        var id = existing.Id;

        var actual = await AdministratorProvisioning.EnsureAsync(users, roles, "owner@example.test", "NextAccess123!");

        Assert.Equal(id, actual.Id);
        Assert.Equal("Owner", actual.FirstName);
        Assert.True(await users.IsInRoleAsync(actual, "Customer"));
        Assert.True(await users.IsInRoleAsync(actual, "Admin"));
        Assert.True(await users.CheckPasswordAsync(actual, "NextAccess123!"));
        Assert.False(await users.CheckPasswordAsync(actual, "OldAccess123!"));
        Assert.False(await users.IsInRoleAsync(other, "Admin"));
        Assert.True(await users.CheckPasswordAsync(other, "OtherAccess123!"));
    }

    [Theory]
    [InlineData("", "StrongPassword123!")]
    [InlineData("invalid-email", "StrongPassword123!")]
    [InlineData("owner@example.test", "")]
    public async Task Ensure_rejects_missing_or_invalid_input_before_creating_an_account(string email, string password)
    {
        using var services = CreateServices();
        var users = services.GetRequiredService<UserManager<AppUser>>();
        await Assert.ThrowsAnyAsync<ArgumentException>(() => AdministratorProvisioning.EnsureAsync(users,
            services.GetRequiredService<RoleManager<IdentityRole>>(), email, password));
        Assert.Empty(await users.Users.ToListAsync());
    }

    private static ServiceProvider CreateServices()
    {
        var services = new ServiceCollection();
        services.AddLogging();
        services.AddDataProtection();
        services.AddDbContext<StoreContext>(options => options.UseInMemoryDatabase(Guid.NewGuid().ToString()));
        services.AddIdentityCore<AppUser>().AddRoles<IdentityRole>()
            .AddEntityFrameworkStores<StoreContext>().AddDefaultTokenProviders();
        return services.BuildServiceProvider();
    }
}
