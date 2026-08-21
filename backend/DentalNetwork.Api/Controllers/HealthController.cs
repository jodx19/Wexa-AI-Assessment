using DentalNetwork.Application.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace DentalNetwork.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class HealthController : ControllerBase
{
    private readonly IDatabaseHealthCheck _healthCheck;

    public HealthController(IDatabaseHealthCheck healthCheck)
    {
        _healthCheck = healthCheck;
    }

    [HttpGet]
    public async Task<IActionResult> GetHealth()
    {
        var isConnected = await _healthCheck.PingAsync();
        
        if (isConnected)
        {
            return Ok(new { status = "Healthy", database = "Connected" });
        }
        else
        {
            return StatusCode(503, new { status = "Unhealthy", database = "Disconnected" });
        }
    }
}
