using DentalNetwork.Application.DTOs;

namespace DentalNetwork.Application.Interfaces;

public interface IAnalyticsRepository
{
    Task<IEnumerable<ReferralHotspotDto>> GetReferralHotspotsAsync();
}
