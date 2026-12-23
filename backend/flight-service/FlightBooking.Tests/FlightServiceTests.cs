using Application.Services.Implementations;
using Domain.DTOs;
using Domain.Entities;
using Domain.Interfaces;
using Moq;
using Xunit;

namespace FlightBooking.Tests;

public class FlightServiceTests
{
    [Fact]
    public async Task Search_ForwardsCriteriaAndReturnsMappedPage()
    {
        var repo = new Mock<IFlightRepository>();
        var service = new FlightService(repo.Object, TestMapper.Instance);
        var query = new SearchFlightDto
        {
            SourceId = 3, DestinationId = 5, DepartureDate = new DateOnly(2030, 5, 1),
            PageNumber = 2, PageSize = 10
        };
        repo.Setup(r => r.SearchAsync(It.Is<SearchFlightDto>(q =>
            q.SourceId == 3 && q.DestinationId == 5 && q.DepartureDate == new DateOnly(2030, 5, 1)
            && q.PageNumber == 2 && q.PageSize == 10))).ReturnsAsync(new PagedResult<Flight>
        {
            Items = [new Flight { Id = 15, FlightNumber = "IR210", Price = 1500000m }],
            PageNumber = 2, PageSize = 10, TotalCount = 11
        });

        var page = await service.SearchAsync(query);

        var item = Assert.Single(page.Items);
        Assert.Equal(15, item.Id);
        Assert.Equal("IR210", item.FlightNumber);
        Assert.Equal(1500000m, item.Price);
        Assert.Equal((2, 10, 11), (page.PageNumber, page.PageSize, page.TotalCount));
    }

    [Fact]
    public async Task AddFlight_InitiallyMakesAllSeatsAvailable()
    {
        var repo = new Mock<IFlightRepository>();
        var service = new FlightService(repo.Object, TestMapper.Instance);

        await service.AddFlightAsync(new CreateFlightDto { FlightNumber = "IR210", Capacity = 120 }, 9);

        repo.Verify(r => r.AddFlightAsync(It.Is<Flight>(f =>
            f.AirlineId == 9 && f.FlightNumber == "IR210" && f.Capacity == 120 && f.AvailableSeats == 120)), Times.Once);
        repo.Verify(r => r.SaveChangesAsync(), Times.Once);
    }
}
