using Microsoft.EntityFrameworkCore;
using Projeto_Residuos.DataBanco;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.

builder.Services.AddControllers();

var connectionString = builder.Configuration.GetConnectionString("ResiControl");
if (string.IsNullOrWhiteSpace(connectionString))
{
    throw new InvalidOperationException(
        "Connection string 'ResiControl' ausente. Configure User Secrets ou a variável de ambiente ConnectionStrings__ResiControl.");
}

builder.Services.AddDbContext<ResiControlContext>(options =>
    options.UseMySql(connectionString, ServerVersion.AutoDetect(connectionString)));

const string AngularDevelopmentCors = "AngularDevelopment";
if (builder.Environment.IsDevelopment())
{
    builder.Services.AddCors(options => options.AddPolicy(AngularDevelopmentCors, policy =>
        policy.WithOrigins("http://localhost:4200")
            .AllowAnyHeader()
            .AllowAnyMethod()));
}

var app = builder.Build();

// Configure the HTTP request pipeline.

app.UseHttpsRedirection();

if (app.Environment.IsDevelopment())
{
    app.UseCors(AngularDevelopmentCors);
}

app.UseAuthorization();

app.MapControllers();

app.Run();
