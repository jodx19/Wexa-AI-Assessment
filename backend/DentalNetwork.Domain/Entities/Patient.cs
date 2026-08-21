namespace DentalNetwork.Domain.Entities;

public class Patient
{
    public string Id { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Dob { get; set; } = string.Empty;
    public string InsuranceProvider { get; set; } = string.Empty;
}
