using DentalNetwork.Application.Interfaces;
using DentalNetwork.Infrastructure.Data;
using DentalNetwork.Infrastructure.Repositories;
using DotNetEnv;

var builder = WebApplication.CreateBuilder(args);

// Load .env file only in Development (Railway injects env vars automatically in production)
if (builder.Environment.IsDevelopment())
{
    var envPath = Path.Combine(Directory.GetCurrentDirectory(), "..", ".env");
    if (File.Exists(envPath))
        Env.Load(envPath);
}

// Ensure environment variables are loaded into Configuration
builder.Configuration.AddEnvironmentVariables();

// Add services to the container.
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Register Neo4j Service as Singleton (driver is thread-safe)
builder.Services.AddSingleton<INeo4jService, Neo4jService>();

// Register Repositories
builder.Services.AddScoped<IPatientRepository, PatientRepository>();
builder.Services.AddScoped<IDentistRepository, DentistRepository>();
builder.Services.AddScoped<IAnalyticsRepository, AnalyticsRepository>();
builder.Services.AddScoped<IInsuranceRepository, InsuranceRepository>();
builder.Services.AddScoped<IDatabaseHealthCheck, HealthRepository>();

// Configure CORS for Angular frontend
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll",
        builder =>
        {
            builder.AllowAnyOrigin()
                   .AllowAnyMethod()
                   .AllowAnyHeader();
        });
});

var app = builder.Build();

// Global error handler for Neo4j connectivity issues
app.UseExceptionHandler(errorApp =>
{
    errorApp.Run(async context =>
    {
        var exceptionHandlerPathFeature = context.Features.Get<Microsoft.AspNetCore.Diagnostics.IExceptionHandlerPathFeature>();
        var exception = exceptionHandlerPathFeature?.Error;
        
        context.Response.ContentType = "application/json";
        
        // Return 503 Service Unavailable if it's a Neo4j driver exception
        if (exception is Neo4j.Driver.ServiceUnavailableException || 
            exception?.InnerException is Neo4j.Driver.ServiceUnavailableException)
        {
            context.Response.StatusCode = 503;
            await context.Response.WriteAsJsonAsync(new { 
                error = "Database Service Unavailable", 
                message = "The graph database could not be reached. Please check the connection." 
            });
        }
        else
        {
            context.Response.StatusCode = 500;
            await context.Response.WriteAsJsonAsync(new { 
                error = "Internal Server Error", 
                message = "An unexpected error occurred." 
            });
        }
    });
});

// Enable Swagger in all environments for deployment verification
app.UseSwagger();
app.UseSwaggerUI();

app.UseCors("AllowAll");

app.UseAuthorization();

app.MapControllers();

app.Run();
