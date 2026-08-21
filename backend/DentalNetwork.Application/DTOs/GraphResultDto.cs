namespace DentalNetwork.Application.DTOs;

public class GraphResultDto
{
    public List<object> Nodes { get; set; } = new();
    public List<object> Links { get; set; } = new();
}
