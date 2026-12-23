using Application.Services.Interfaces;
using Data.Context;
using Domain.Entities;
using FlightBooking.API;
using FlightBooking.API.Controllers;
using IOC.Dependencies;
using Microsoft.EntityFrameworkCore;

// Real production controllers/services/repositories, isolated database and no outbound SMS.
if (Environment.GetEnvironmentVariable("AIFLIGHT_INTEGRATION") != "1")
    throw new InvalidOperationException("Run through tests/integration/run.py only.");

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllers().AddApplicationPart(typeof(FlightsController).Assembly);
builder.Services.RegisterServices();
builder.Services.AddFlightAuthentication(builder.Configuration["SECRET_KEY"]);
builder.Services.AddAuthorization();
builder.Services.AddScoped<ISmsSender, NoSmsSender>();
builder.Services.AddDbContext<FlightBookingContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));
var app = builder.Build();
app.UseStaticFiles();
app.UseMiddleware<ExceptionMiddleware>();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
app.MapGet("/health", () => Results.Ok());

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<FlightBookingContext>();
    await db.Database.EnsureCreatedAsync();
    var user = new User {
        RoleId = 2, PhoneNumber = "09120000002", PasswordHash = "seeded-by-identity",
        IsActive = true, CreatedAt = DateTime.UtcNow,
        Airline = new Airline { CompanyName = "هواپیمایی آزمایشی" }
    };
    var source = new Airport { Name = "مهرآباد تهران", IataCode = "THR", City = new City { Name = "تهران" } };
    var destination = new Airport { Name = "فرودگاه کیش", IataCode = "KIH", City = new City { Name = "کیش" } };
    db.Users.Add(user);
    db.Airports.AddRange(source, destination);
    await db.SaveChangesAsync();
    for (var i = 0; i < 105; i++)
        db.Flights.Add(new Flight {
            AirlineId = user.Id, SourceId = source.Id, DestinationId = destination.Id,
            FlightNumber = $"IT-{i + 1:D3}",
            DepartureTime = new DateTime(2030, 1, 15, 6, 0, 0, DateTimeKind.Utc).AddMinutes(i),
            ArrivalTime = new DateTime(2030, 1, 15, 8, 0, 0, DateTimeKind.Utc).AddMinutes(i),
            Capacity = 180, AvailableSeats = 180, Price = 5000000 + i,
            Description = "Integration test"
        });
    await db.SaveChangesAsync();
}
await app.RunAsync();

sealed class NoSmsSender : ISmsSender
{
    public Task SendSmsAsync(string to, string body) => Task.CompletedTask;
}
