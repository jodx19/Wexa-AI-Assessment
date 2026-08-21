using DentalNetwork.Application.DTOs;
using DentalNetwork.Application.Interfaces;
using DentalNetwork.Infrastructure.Data;
using Neo4j.Driver;

namespace DentalNetwork.Infrastructure.Repositories;

public class DentistRepository : IDentistRepository
{
    private readonly INeo4jService _neo4j;

    public DentistRepository(INeo4jService neo4j)
    {
        _neo4j = neo4j;
    }

    public async Task<GraphResultDto?> GetReferralNetworkAsync(string id, int hops)
    {
        var pureCypher = $@"
            MATCH path = (d:Dentist {{id: $id}})-[:REFERRED*0..{hops}]->(connected:Dentist)
            WITH collect(nodes(path)) AS nestedNodes, collect(relationships(path)) AS nestedRels
            
            UNWIND nestedNodes AS nodesList
            UNWIND nodesList AS n
            WITH nestedRels, collect(distinct n) as allNodes
            
            UNWIND (CASE WHEN size(nestedRels) = 0 THEN [[]] ELSE nestedRels END) AS relsList
            UNWIND relsList AS r
            
            RETURN 
                [node in allNodes | {{ id: elementId(node), labels: labels(node), properties: properties(node) }}] AS nodes,
                [rel in collect(distinct r) | {{ id: elementId(rel), type: type(rel), startNodeId: elementId(startNode(rel)), endNodeId: elementId(endNode(rel)), properties: properties(rel) }}] AS links
        ";

        var parameters = new { id };
        var records = await _neo4j.ReadTransactionAsync(pureCypher, parameters);

        if (!records.Any() || records.First()["nodes"].As<List<object>>().Count == 0)
        {
            return null;
        }

        var links = records.First()["links"]?.As<List<object>>() ?? new List<object>();
        links = links.Where(l => l != null).ToList();

        return new GraphResultDto
        {
            Nodes = records.First()["nodes"].As<List<object>>(),
            Links = links
        };
    }
}
