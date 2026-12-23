using Microsoft.AspNetCore.Http;
using Application.Services.Implementations;
using Application.Services.Interfaces;
using Domain.DTOs;
using Domain.Entities;
using Domain.Interfaces;
using Moq;
using Xunit;

namespace FlightBooking.Tests;

public class CityServiceTests
{
    [Fact]
    public async Task AddCity_SavesNameAndUploadedImagePath()
    {
        var repo = new Mock<ICityRepository>();
        var files = new Mock<IFileService>();
        var image = Mock.Of<IFormFile>();
        const string path = "/images/cities/example.jpg";
        files.Setup(f => f.UploadImageAsync(image, "cities")).ReturnsAsync(path);
        var service = new CityService(repo.Object, TestMapper.Instance, files.Object);

        await service.AddCityAsync(new CreateCityDto { Name = "Tehran", Image = image });

        repo.Verify(r => r.AddCityAsync(It.Is<City>(c => c.Name == "Tehran" && c.ImageUrl == path)), Times.Once);
        repo.Verify(r => r.SaveChangesAsync(), Times.Once);
    }
}
