namespace DentalNetwork.Application.DTOs;

public class ReferralHotspotDto
{
    public string Id { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Specialty { get; set; } = string.Empty;
    public long Outbound { get; set; }
    public long Inbound { get; set; }
    public long TotalScore { get; set; }
}
