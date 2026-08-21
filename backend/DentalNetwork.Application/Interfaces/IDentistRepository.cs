using DentalNetwork.Application.DTOs;

namespace DentalNetwork.Application.Interfaces;

public interface IDentistRepository
{
    Task<GraphResultDto?> GetReferralNetworkAsync(string id, int hops);
}
