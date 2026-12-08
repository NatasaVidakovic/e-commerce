using System.Net.Mail;
using Core.Entities;
using Microsoft.AspNetCore.Identity;

namespace Infrastructure.Services;

/// <summary>Explicit, one-time provisioning. Never runs during normal application startup.</summary>
public static class AdministratorProvisioning
{
    public static async Task<AppUser> EnsureAsync(UserManager<AppUser> users,
        RoleManager<IdentityRole> roles, string email, string password)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(email);
        ArgumentException.ThrowIfNullOrWhiteSpace(password);
        email = email.Trim();
        if (!MailAddress.TryCreate(email, out var address) || address.Address != email)
            throw new ArgumentException("A valid administrator email is required.", nameof(email));

        var user = await users.FindByEmailAsync(email);
        if (user is null)
        {
            user = new AppUser { UserName = email, Email = email };
            RequireSuccess(await users.CreateAsync(user, password));
        }
        else if (!await users.CheckPasswordAsync(user, password))
        {
            var token = await users.GeneratePasswordResetTokenAsync(user);
            RequireSuccess(await users.ResetPasswordAsync(user, token, password));
        }

        if (!await roles.RoleExistsAsync("Admin"))
            RequireSuccess(await roles.CreateAsync(new IdentityRole("Admin")));
        if (!await users.IsInRoleAsync(user, "Admin"))
        {
            RequireSuccess(await users.AddToRoleAsync(user, "Admin"));
            RequireSuccess(await users.UpdateSecurityStampAsync(user));
        }
        if (user.LockoutEnd.HasValue)
            RequireSuccess(await users.SetLockoutEndDateAsync(user, null));
        if (user.AccessFailedCount > 0)
            RequireSuccess(await users.ResetAccessFailedCountAsync(user));
        return user;
    }

    private static void RequireSuccess(IdentityResult result)
    {
        if (!result.Succeeded)
            throw new InvalidOperationException("Administrator provisioning failed: " +
                string.Join(", ", result.Errors.Select(e => e.Code)));
    }
}
