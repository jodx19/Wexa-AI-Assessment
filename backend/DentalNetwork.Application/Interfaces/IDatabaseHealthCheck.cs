namespace DentalNetwork.Application.Interfaces;

public interface IDatabaseHealthCheck
{
    Task<bool> PingAsync();
}
