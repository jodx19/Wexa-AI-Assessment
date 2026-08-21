using DentalNetwork.Application.DTOs;
using DentalNetwork.Application.Interfaces;
using DentalNetwork.Infrastructure.Data;
using Neo4j.Driver;

namespace DentalNetwork.Infrastructure.Repositories;

public class AnalyticsRepository : IAnalyticsRepository
{
    private readonly INeo4jService _neo4j;

    public AnalyticsRepository(INeo4jService neo4j)
    {
        _neo4j = neo4j;
    }

    public async Task<IEnumerable<ReferralHotspotDto>> GetReferralHotspotsAsync()
    {
        var query = @"
            MATCH (d:Dentist)
            OPTIONAL MATCH (d)-[out:REFERRED]->()
            OPTIONAL MATCH ()-[in:REFERRED]->(d)
            WITH d, count(out) AS outbound, count(in) AS inbound
            WHERE outbound + inbound > 0
            RETURN d.id AS id, d.name AS name, d.specialty AS specialty, 
                   outbound, inbound, (outbound + inbound) AS totalScore
            ORDER BY totalScore DESC
            LIMIT 10
        ";

        var records = await _neo4j.ReadTransactionAsync(query);

        return records.Select(r => new ReferralHotspotDto
        {
            Id = r["id"].As<string>(),
            Name = r["name"].As<string>(),
            Specialty = r["specialty"].As<string>(),
            Outbound = r["outbound"].As<long>(),
            Inbound = r["inbound"].As<long>(),
            TotalScore = r["totalScore"].As<long>()
        }).ToList();
    }
}
