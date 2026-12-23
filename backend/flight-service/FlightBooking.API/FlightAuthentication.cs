using System.Text;
using Domain.Interfaces;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.IdentityModel.Tokens;

namespace FlightBooking.API;

public static class FlightAuthentication
{
    public static void AddFlightAuthentication(this IServiceCollection services, string? secretKey)
    {
        if (string.IsNullOrWhiteSpace(secretKey) || Encoding.UTF8.GetByteCount(secretKey) < 32)
            throw new InvalidOperationException("Set Jwt__SecretKey to the identity service's HS256 key (at least 32 bytes).");

        services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer(options =>
        {
            options.MapInboundClaims = false;
            options.TokenValidationParameters = new TokenValidationParameters
            {
                // The identity service currently issues tokens without issuer or audience.
                ValidateIssuer = false,
                ValidateAudience = false,
                ValidateLifetime = true,
                ClockSkew = TimeSpan.Zero,
                ValidateIssuerSigningKey = true,
                ValidAlgorithms = [SecurityAlgorithms.HmacSha256],
                IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey)),
                RoleClaimType = "role_id"
            };
            options.Events = new JwtBearerEvents
            {
                OnTokenValidated = async context =>
                {
                    if (!int.TryParse(context.Principal?.FindFirst("user_id")?.Value, out var id) || id <= 0 ||
                        !int.TryParse(context.Principal?.FindFirst("role_id")?.Value, out var role))
                    {
                        context.Fail("Invalid identity claims.");
                        return;
                    }

                    // A previously issued token may outlive account approval or a role change.
                    if (context.HttpContext.GetEndpoint()?.Metadata.GetMetadata<IAuthorizeData>() is null)
                        return;

                    var users = context.HttpContext.RequestServices.GetRequiredService<IUserRepository>();
                    var user = await users.GetUserByIdAsync(id);
                    if (user is null || !user.IsActive || user.RoleId != role)
                        context.Fail("Account is inactive or its role has changed.");
                }
            };
        });
    }
}
