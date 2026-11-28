using System.Diagnostics.CodeAnalysis;
using Core.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace Infrastructure.Data;

/// <summary>
/// The same store model on PostgreSQL (Supabase). It has its own migrations in Migrations/Postgres;
/// the SQL Server migrations stay with <see cref="StoreContext"/>.
/// Select it with Database:Provider = Postgres.
/// </summary>
public class PostgresStoreContext : StoreContext
{
    public const string ProviderName = "Postgres";

    [SetsRequiredMembers]
    public PostgresStoreContext(DbContextOptions<PostgresStoreContext> options) : base(options)
    {
    }

    /// <summary>
    /// The app writes local and unspecified DateTime values, which Npgsql otherwise refuses for
    /// timestamp with time zone. Must run before Npgsql builds its type mappings.
    /// </summary>
    public static void UseLegacyTimestamps() => AppContext.SetSwitch("Npgsql.EnableLegacyTimestampBehavior", true);

    public static bool IsSelected(string? provider) =>
        string.Equals(provider, ProviderName, StringComparison.OrdinalIgnoreCase);

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // SiteSettingsConfiguration names a SQL Server type; text is the PostgreSQL equivalent.
        modelBuilder.Entity<SiteSettings>().Property(x => x.Value).HasColumnType("text");
    }
}

/// <summary>Lets dotnet ef build PostgreSQL migrations without a running database or API configuration.</summary>
public class PostgresStoreContextFactory : IDesignTimeDbContextFactory<PostgresStoreContext>
{
    public PostgresStoreContext CreateDbContext(string[] args)
    {
        PostgresStoreContext.UseLegacyTimestamps();
        var connection = Environment.GetEnvironmentVariable("POSTGRES_DESIGN_CONNECTION")
            ?? "Host=localhost;Port=5432;Database=nana_design;Username=postgres";
        var options = new DbContextOptionsBuilder<PostgresStoreContext>()
            .UseNpgsql(connection, b => b.MigrationsAssembly("Infrastructure"))
            .Options;
        return new PostgresStoreContext(options);
    }
}
