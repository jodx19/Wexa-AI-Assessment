using DentalNetwork.Application.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace DentalNetwork.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AnalyticsController : ControllerBase
{
    private readonly IAnalyticsRepository _analyticsRepository;

    public AnalyticsController(IAnalyticsRepository analyticsRepository)
    {
        _analyticsRepository = analyticsRepository;
    }

    [HttpGet("referral-hotspots")]
    public async Task<IActionResult> GetReferralHotspots()
    {
        var hotspots = await _analyticsRepository.GetReferralHotspotsAsync();
        return Ok(hotspots);
    }
}
