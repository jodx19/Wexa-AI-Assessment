using DentalNetwork.Application.Interfaces;
using DentalNetwork.Infrastructure.Data;

namespace DentalNetwork.Infrastructure.Repositories;

public class HealthRepository : IDatabaseHealthCheck
{
    private readonly INeo4jService _neo4j;

    public HealthRepository(INeo4jService neo4j)
    {
        _neo4j = neo4j;
    }

    public async Task<bool> PingAsync()
    {
        return await _neo4j.CheckConnectivityAsync();
    }
}
