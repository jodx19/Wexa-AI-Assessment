using DentalNetwork.Application.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace DentalNetwork.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class InsuranceController : ControllerBase
{
    private readonly IInsuranceRepository _insuranceRepository;

    public InsuranceController(IInsuranceRepository insuranceRepository)
    {
        _insuranceRepository = insuranceRepository;
    }

    [HttpGet("{planId}/coverage-gaps")]
    public async Task<IActionResult> GetCoverageGaps(string planId)
    {
        var gaps = await _insuranceRepository.GetCoverageGapsAsync(planId);
        return Ok(gaps);
    }
}
