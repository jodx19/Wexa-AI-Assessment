namespace DentalNetwork.Application.DTOs;

public class CoverageGapDto
{
    public string Id { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public double AvgCostEGP { get; set; }
    public long AffectedPatients { get; set; }
}
