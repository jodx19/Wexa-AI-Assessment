using Neo4j.Driver;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;

namespace DentalNetwork.Infrastructure.Data;

public interface INeo4jService : IDisposable
{
    Task<List<IRecord>> ReadTransactionAsync(string query, object parameters = null);
    Task<List<IRecord>> WriteTransactionAsync(string query, object parameters = null);
    Task<bool> CheckConnectivityAsync();
}

public class Neo4jService : INeo4jService
{
    private readonly IDriver _driver;
    private readonly ILogger<Neo4jService> _logger;

    public Neo4jService(IConfiguration configuration, ILogger<Neo4jService> logger)
    {
        _logger = logger;
        var uri = configuration["COGNODB_URI"] ?? throw new ArgumentNullException("COGNODB_URI");
        var user = configuration["COGNODB_USER"] ?? throw new ArgumentNullException("COGNODB_USER");
        var password = configuration["COGNODB_PASSWORD"] ?? throw new ArgumentNullException("COGNODB_PASSWORD");

        _driver = GraphDatabase.Driver(uri, AuthTokens.Basic(user, password));
    }

    public async Task<List<IRecord>> ReadTransactionAsync(string query, object parameters = null)
    {
        await using var session = _driver.AsyncSession();
        return await session.ExecuteReadAsync(async tx =>
        {
            var result = await tx.RunAsync(query, parameters);
            return await result.ToListAsync();
        });
    }

    public async Task<List<IRecord>> WriteTransactionAsync(string query, object parameters = null)
    {
        await using var session = _driver.AsyncSession();
        return await session.ExecuteWriteAsync(async tx =>
        {
            var result = await tx.RunAsync(query, parameters);
            return await result.ToListAsync();
        });
    }

    public async Task<bool> CheckConnectivityAsync()
    {
        try
        {
            await _driver.VerifyConnectivityAsync();
            return true;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Neo4j connectivity check failed");
            return false;
        }
    }

    public void Dispose()
    {
        _driver?.Dispose();
    }
}
