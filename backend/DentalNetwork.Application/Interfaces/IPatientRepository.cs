using DentalNetwork.Application.DTOs;

namespace DentalNetwork.Application.Interfaces;

public interface IPatientRepository
{
    Task<IEnumerable<PatientDto>> GetPatientsAsync(string? clinicId, string? insuranceProvider);
    Task<GraphResultDto?> GetPatientPathwayAsync(string id);
}
