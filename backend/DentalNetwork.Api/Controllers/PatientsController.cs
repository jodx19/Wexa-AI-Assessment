using DentalNetwork.Application.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace DentalNetwork.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PatientsController : ControllerBase
{
    private readonly IPatientRepository _patientRepository;

    public PatientsController(IPatientRepository patientRepository)
    {
        _patientRepository = patientRepository;
    }

    [HttpGet]
    public async Task<IActionResult> GetPatients([FromQuery] string? clinicId, [FromQuery] string? insuranceProvider)
    {
        var patients = await _patientRepository.GetPatientsAsync(clinicId, insuranceProvider);
        return Ok(patients);
    }

    [HttpGet("{id}/pathway")]
    public async Task<IActionResult> GetPatientPathway(string id)
    {
        var result = await _patientRepository.GetPatientPathwayAsync(id);

        if (result == null)
        {
            return NotFound(new { message = "Patient pathway not found." });
        }

        return Ok(result);
    }
}
