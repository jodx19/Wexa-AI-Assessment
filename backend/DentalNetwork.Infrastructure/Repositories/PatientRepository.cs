using DentalNetwork.Application.DTOs;
using DentalNetwork.Application.Interfaces;
using DentalNetwork.Infrastructure.Data;
using Neo4j.Driver;

namespace DentalNetwork.Infrastructure.Repositories;

public class PatientRepository : IPatientRepository
{
    private readonly INeo4jService _neo4j;

    public PatientRepository(INeo4jService neo4j)
    {
        _neo4j = neo4j;
    }

    public async Task<IEnumerable<PatientDto>> GetPatientsAsync(string? clinicId, string? insuranceProvider)
    {
        var query = @"
            MATCH (p:Patient)
            WHERE ($insuranceProvider IS NULL OR p.insuranceProvider = $insuranceProvider)
            OPTIONAL MATCH (p)-[:VISITED]->(d:Dentist)-[:WORKS_AT]->(c:Clinic)
            WITH p, collect(distinct c.id) as clinicIds
            WHERE ($clinicId IS NULL OR $clinicId IN clinicIds)
            RETURN p.id AS id, p.name AS name, p.dob AS dob, p.insuranceProvider AS insuranceProvider
            ORDER BY p.name
        ";

        var parameters = new
        {
            clinicId = string.IsNullOrEmpty(clinicId) ? null : clinicId,
            insuranceProvider = string.IsNullOrEmpty(insuranceProvider) ? null : insuranceProvider
        };

        var records = await _neo4j.ReadTransactionAsync(query, parameters);

        return records.Select(r => new PatientDto
        {
            Id = r["id"].As<string>(),
            Name = r["name"].As<string>(),
            Dob = r["dob"].As<string>(),
            InsuranceProvider = r["insuranceProvider"].As<string>()
        }).ToList();
    }

    public async Task<GraphResultDto?> GetPatientPathwayAsync(string id)
    {
        var query = @"
            MATCH (p:Patient {id: $id})
            OPTIONAL MATCH path1 = (p)-[:VISITED|REFERRED_TO]->(d:Dentist)
            OPTIONAL MATCH path2 = (p)-[:DIAGNOSED_WITH]->(dg:Diagnosis)
            OPTIONAL MATCH path3 = (p)-[:RECEIVED]->(t:Treatment)
            
            WITH p, 
                 collect(nodes(path1)) + collect(nodes(path2)) + collect(nodes(path3)) AS nestedNodes,
                 collect(relationships(path1)) + collect(relationships(path2)) + collect(relationships(path3)) AS nestedRels
                 
            UNWIND nestedNodes AS nodesList
            UNWIND nodesList AS n
            
            WITH p, nestedRels, collect(distinct n) as allNodes
            UNWIND nestedRels AS relsList
            UNWIND relsList AS r
            
            RETURN 
                [node in allNodes | { id: elementId(node), labels: labels(node), properties: properties(node) }] AS nodes,
                [rel in collect(distinct r) | { id: elementId(rel), type: type(rel), startNodeId: elementId(startNode(rel)), endNodeId: elementId(endNode(rel)), properties: properties(rel) }] AS links
        ";

        var parameters = new { id };
        var records = await _neo4j.ReadTransactionAsync(query, parameters);

        if (!records.Any() || records.First()["nodes"].As<List<object>>().Count == 0)
        {
            return null;
        }

        return new GraphResultDto
        {
            Nodes = records.First()["nodes"].As<List<object>>(),
            Links = records.First()["links"].As<List<object>>()
        };
    }
}
