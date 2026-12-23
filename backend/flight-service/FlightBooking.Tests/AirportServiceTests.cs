using Application.Services.Implementations;
using Application.Services.Interfaces;
using Domain.DTOs;
using Domain.Entities;
using Domain.Interfaces;
using Moq;
using Xunit;

namespace FlightBooking.Tests;

public class AirportServiceTests
{
    [Fact]
    public async Task AddAirport_StoresCityAndIataCodeWithoutAnImage()
    {
        var repo = new Mock<IAirportRepository>();
        var files = new Mock<IFileService>();
        var service = new AirportService(repo.Object, TestMapper.Instance, files.Object);

        await service.AddAirportAsync(new CreateAirportDto { CityId = 3, Name = "Mehrabad", IataCode = "THR" });

        repo.Verify(r => r.AddAirportAsync(It.Is<Airport>(a => a.CityId == 3 &&
            a.Name == "Mehrabad" && a.IataCode == "THR" && a.ImageUrl == null)), Times.Once);
        repo.Verify(r => r.SaveChangesAsync(), Times.Once);
        files.VerifyNoOtherCalls();
    }
}
