using DentalNetwork.Application.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace DentalNetwork.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class DentistsController : ControllerBase
{
    private readonly IDentistRepository _dentistRepository;

    public DentistsController(IDentistRepository dentistRepository)
    {
        _dentistRepository = dentistRepository;
    }

    [HttpGet("{id}/referral-network")]
    public async Task<IActionResult> GetReferralNetwork(string id, [FromQuery] int hops = 3)
    {
        try
        {
            var result = await _dentistRepository.GetReferralNetworkAsync(id, hops);

            if (result == null)
            {
                return NotFound(new { message = "Referral network not found." });
            }

            return Ok(result);
        }
        catch (Exception ex)
        {
            // Log the actual exception in a real app, here we return a graceful 503 if the DB is unreachable
            return StatusCode(503, new { message = "Database is currently unreachable. Please check your CognoDB instance and credentials." });
        }
    }

    [HttpPost("translate")]
    public async Task<IActionResult> TranslateNames([FromServices] DentalNetwork.Infrastructure.Data.INeo4jService neo4j)
    {
        var cypher = @"
            MATCH (d:Dentist)
            SET d.name = CASE d.id
                WHEN 'D1' THEN 'Dr. Ahmed Samir'
                WHEN 'D2' THEN 'Dr. Sarah Kamal'
                WHEN 'D3' THEN 'Dr. Mahmoud Hassan'
                WHEN 'D4' THEN 'Dr. Rania Ali'
                WHEN 'D5' THEN 'Dr. Tarek Mostafa'
                WHEN 'D6' THEN 'Dr. Nadia Fouad'
                WHEN 'D7' THEN 'Dr. Karim Abdallah'
                WHEN 'D8' THEN 'Dr. Hala Fahmy'
                WHEN 'D9' THEN 'Dr. Omar Farouk'
                WHEN 'D10' THEN 'Dr. Yasmine Magdy'
                ELSE d.name
            END,
            d.specialty = CASE d.id
                WHEN 'D1' THEN 'General'
                WHEN 'D2' THEN 'Orthodontist'
                WHEN 'D3' THEN 'Periodontist'
                WHEN 'D4' THEN 'Endodontist'
                WHEN 'D5' THEN 'Oral Surgeon'
                WHEN 'D6' THEN 'Pediatric'
                WHEN 'D7' THEN 'General'
                WHEN 'D8' THEN 'Prosthodontist'
                WHEN 'D9' THEN 'Oral Surgeon'
                WHEN 'D10' THEN 'Orthodontist'
                ELSE d.specialty
            END
        ";
        
        await neo4j.WriteTransactionAsync(cypher);
        
        var cypherEdges = @"
            MATCH ()-[r:REFERRED]->()
            SET r.reason = CASE r.reason
                WHEN 'التهاب لثة حاد' THEN 'Severe periodontitis'
                WHEN 'يحتاج خلع' THEN 'Extraction needed'
                WHEN 'زراعة أسنان' THEN 'Implant restoration'
                WHEN 'علاج عصب معقد' THEN 'Complex root canal'
                WHEN 'خلع ضرس العقل' THEN 'Wisdom tooth extraction'
                WHEN 'تقييم تقويم' THEN 'Orthodontic evaluation'
                WHEN 'إعادة بناء كاملة للفم' THEN 'Full mouth reconstruction'
                WHEN 'إدارة سلوك الأطفال' THEN 'Pediatric behavior management'
                WHEN 'ترقيع اللثة' THEN 'Gingival graft'
                WHEN 'خلع جراحي' THEN 'Surgical extraction'
                WHEN 'إطالة التاج' THEN 'Crown lengthening'
                WHEN 'استئصال قمة الجذر' THEN 'Apicoectomy'
                WHEN 'تركيب طقم أسنان' THEN 'Denture fitting'
                ELSE r.reason
            END
        ";
        await neo4j.WriteTransactionAsync(cypherEdges);

        return Ok(new { message = "Translated to Franco-Arabic" });
    }
}
