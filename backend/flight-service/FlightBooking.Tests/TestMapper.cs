using Application.Profiles;
using AutoMapper;
using Microsoft.Extensions.Logging.Abstractions;

namespace FlightBooking.Tests;

internal static class TestMapper
{
    internal static readonly IMapper Instance = new MapperConfiguration(
        cfg => cfg.AddProfile<FlightBookingProfile>(), NullLoggerFactory.Instance).CreateMapper();
}
