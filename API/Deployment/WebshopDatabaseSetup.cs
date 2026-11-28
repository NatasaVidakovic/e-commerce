using System.Data;
using Infrastructure.Data;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;

namespace API.Deployment;

internal static class WebshopDatabaseSetup
{
    internal static async Task RunAsync(IConfiguration configuration)
    {
        var admin = new SqlConnectionStringBuilder(configuration.GetConnectionString("Migration"));
        var runtime = new SqlConnectionStringBuilder(configuration.GetConnectionString("DefaultConnection"));

        if (admin.DataSource != "sql,1433" || admin.InitialCatalog != "WebShop" || admin.UserID != "sa" ||
            runtime.DataSource != admin.DataSource || runtime.InitialCatalog != admin.InitialCatalog ||
            runtime.UserID != "webshop_app" || runtime.Password.Length is < 20 or > 128)
            throw new InvalidOperationException("Check the dedicated webshop migration and application connections.");

        var options = new DbContextOptionsBuilder<StoreContext>()
            .UseSqlServer(admin.ConnectionString, sql => sql.MigrationsAssembly("Infrastructure"))
            .Options;

        await using var db = new StoreContext(options);
        await db.Database.MigrateAsync();

        await using var master = new SqlConnection(new SqlConnectionStringBuilder(admin.ConnectionString)
        {
            InitialCatalog = "master"
        }.ConnectionString);

        await master.OpenAsync();
        await using var login = master.CreateCommand();
        login.CommandText = """
            IF SUSER_ID(N'webshop_app') IS NULL
            BEGIN
                DECLARE @command nvarchar(400) =
                    N'CREATE LOGIN [webshop_app] WITH PASSWORD = ' + QUOTENAME(@password, N'''') +
                    N', DEFAULT_DATABASE = [WebShop], CHECK_POLICY = ON, CHECK_EXPIRATION = OFF;';
                EXEC (@command);
            END;
            """;
        login.Parameters.Add("@password", SqlDbType.NVarChar, 128).Value = runtime.Password;
        await login.ExecuteNonQueryAsync();

        await db.Database.ExecuteSqlRawAsync("""
            IF DATABASE_PRINCIPAL_ID(N'webshop_app') IS NULL
                CREATE USER [webshop_app] FOR LOGIN [webshop_app];

            IF IS_ROLEMEMBER(N'db_datareader', N'webshop_app') = 0
                ALTER ROLE [db_datareader] ADD MEMBER [webshop_app];

            IF IS_ROLEMEMBER(N'db_datawriter', N'webshop_app') = 0
                ALTER ROLE [db_datawriter] ADD MEMBER [webshop_app];
            """);

        await using var check = new SqlConnection(runtime.ConnectionString);
        await check.OpenAsync();
        Console.WriteLine("WebShop migrations applied. Application login verified.");
    }
}
