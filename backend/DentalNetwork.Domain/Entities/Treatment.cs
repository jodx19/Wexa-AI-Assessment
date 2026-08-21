namespace DentalNetwork.Domain.Entities;

public class Treatment
{
    public string Id { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public double AvgCostEGP { get; set; }
}
