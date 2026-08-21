using DentalNetwork.Application.DTOs;

namespace DentalNetwork.Application.Interfaces;

public interface IInsuranceRepository
{
    Task<IEnumerable<CoverageGapDto>> GetCoverageGapsAsync(string planId);
}
