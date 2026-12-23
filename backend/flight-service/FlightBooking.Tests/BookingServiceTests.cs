using Domain.Exceptions;
using Application.Services.Implementations;
using Application.Services.Interfaces;
using Domain.DTOs;
using Domain.Entities;
using Domain.Interfaces;
using Moq;
using Xunit;

namespace FlightBooking.Tests;

public class BookingServiceTests
{
    private readonly Mock<IBookingRepository> bookings = new();
    private readonly Mock<IFlightRepository> flights = new();
    private readonly Mock<ISmsSender> sms = new();
    private readonly BookingService service;
    private readonly Flight flight = new()
    {
        Id = 42, FlightNumber = "IR100", Capacity = 10, AvailableSeats = 5, Price = 1250000m
    };
    private readonly CreateBookingDto request = new()
    {
        FlightId = 42,
        Passengers =
        [
            new() { FirstName = "Sara", LastName = "Test", NationalCode = "0000000001" },
            new() { FirstName = "Ali", LastName = "Test", NationalCode = "0000000002" }
        ]
    };

    public BookingServiceTests()
    {
        flights.Setup(r => r.GetFlightByIdAsync(flight.Id)).ReturnsAsync(flight);
        var users = new Mock<IUserRepository>();
        users.Setup(r => r.GetUserByIdAsync(7)).ReturnsAsync(new User
        {
            Id = 7, PhoneNumber = "09000000007", PasswordHash = "test-only", IsActive = true
        });
        service = new BookingService(bookings.Object, flights.Object, TestMapper.Instance, sms.Object, users.Object);
    }

    [Fact]
    public async Task AddBooking_PersistsPassengersAndSendsOneConfirmation()
    {
        await service.AddBookingAsync(request, 7);

        bookings.Verify(r => r.AddBookingAsync(It.Is<Booking>(b =>
            b.UserId == 7 && b.FlightId == 42 && b.Passengers.Count == 2 &&
            b.Passengers[0].NationalCode == "0000000001" && b.Passengers[1].FirstName == "Ali")), Times.Once);
        bookings.Verify(r => r.SaveChangesAsync(), Times.Once);
        sms.Verify(s => s.SendSmsAsync("09000000007", It.IsAny<string>()), Times.Once);
    }

    [Fact]
    public async Task AddBooking_InsufficientSeats_LeavesInventoryUnchanged()
    {
        flight.AvailableSeats = 1;

        await Assert.ThrowsAsync<BusinessException>(() => service.AddBookingAsync(request, 7));

        Assert.Equal(1, flight.AvailableSeats);
        bookings.VerifyNoOtherCalls();
        sms.VerifyNoOtherCalls();
    }

    [Fact]
    public async Task AddBooking_UnknownFlight_RejectsWithoutSavingOrSending()
    {
        request.FlightId = 999;
        flights.Setup(r => r.GetFlightByIdAsync(999)).ReturnsAsync((Flight?)null);

        await Assert.ThrowsAsync<NotFoundException>(() => service.AddBookingAsync(request, 7));

        flights.Verify(r => r.GetFlightByIdAsync(999), Times.Once);
        bookings.VerifyNoOtherCalls();
        sms.VerifyNoOtherCalls();
    }

    [Fact]
    public async Task AddBooking_ChargesFlightPriceForEachPassenger()
    {
        await service.AddBookingAsync(request, 7);

        bookings.Verify(r => r.AddBookingAsync(It.Is<Booking>(b => b.TotalAmount == 2500000m)), Times.Once);
    }

    [Fact]
    public async Task AddBooking_CanReserveExactlyTheRemainingSeats()
    {
        flight.AvailableSeats = request.Passengers.Count;
        await service.AddBookingAsync(request, 7);

        Assert.Equal(0, flight.AvailableSeats);
        Assert.Equal(10, flight.Capacity);
        bookings.Verify(r => r.SaveChangesAsync(), Times.Once);
    }

    [Fact]
    public async Task AddBooking_IncludesGeneratedPnrInConfirmation()
    {
        Booking? saved = null;
        bookings.Setup(r => r.AddBookingAsync(It.IsAny<Booking>()))
            .Callback<Booking>(b => saved = b).Returns(Task.CompletedTask);

        await service.AddBookingAsync(request, 7);

        Assert.NotNull(saved);
        Assert.Matches("^[A-F0-9]{10}$", saved.PnrCode);
        sms.Verify(s => s.SendSmsAsync("09000000007",
            It.Is<string>(message => message.Contains(saved.PnrCode))), Times.Once);
    }
}
