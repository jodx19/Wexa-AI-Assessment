using DentalNetwork.Application.DTOs;
using DentalNetwork.Application.Interfaces;
using DentalNetwork.Infrastructure.Data;
using Neo4j.Driver;

namespace DentalNetwork.Infrastructure.Repositories;

public class InsuranceRepository : IInsuranceRepository
{
    private readonly INeo4jService _neo4j;

    public InsuranceRepository(INeo4jService neo4j)
    {
        _neo4j = neo4j;
    }

    public async Task<IEnumerable<CoverageGapDto>> GetCoverageGapsAsync(string planId)
    {
        var query = @"
            MATCH (p:Patient)-[:COVERED_BY]->(i:InsurancePlan {id: $planId})
            MATCH (p)-[:RECEIVED]->(t:Treatment)
            WHERE NOT (i)-[:COVERS]->(t)
            RETURN DISTINCT t.id AS id, t.name AS name, t.category AS category, t.avgCostEGP AS avgCostEGP, count(p) as affectedPatients
            ORDER BY affectedPatients DESC
        ";

        var parameters = new { planId };
        var records = await _neo4j.ReadTransactionAsync(query, parameters);

        return records.Select(r => new CoverageGapDto
        {
            Id = r["id"].As<string>(),
            Name = r["name"].As<string>(),
            Category = r["category"].As<string>(),
            AvgCostEGP = r["avgCostEGP"].As<double>(),
            AffectedPatients = r["affectedPatients"].As<long>()
        }).ToList();
    }
}
