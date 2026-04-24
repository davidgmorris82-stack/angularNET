using System.Data.Common;
using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using server.Data;

namespace server.Tests;

public class TaskApiTests : IClassFixture<CustomWebApplicationFactory>
{
    private readonly CustomWebApplicationFactory factory;

    public TaskApiTests(CustomWebApplicationFactory factory)
    {
        this.factory = factory;
    }

    [Fact]
    public async Task GetTasks_ReturnsSeededTasks()
    {
        var client = factory.CreateClient();

        var tasks = await client.GetFromJsonAsync<List<TaskItemResponse>>("/api/tasks");

        Assert.NotNull(tasks);
        Assert.True(tasks.Count >= 3);
        Assert.Contains(tasks, task => task.Title == "Review claims import feed");
    }

    [Fact]
    public async Task PostThenPutThenDelete_TaskLifecycleSucceeds()
    {
        var client = factory.CreateClient();

        var createResponse = await client.PostAsJsonAsync("/api/tasks", new
        {
            title = "Create regression coverage",
            owner = "Morgan",
            priority = "High",
            dueDateUtc = DateTime.UtcNow.AddDays(2),
            notes = "Exercise create, update, and delete endpoints."
        });

        createResponse.EnsureSuccessStatusCode();
        var created = await createResponse.Content.ReadFromJsonAsync<TaskItemResponse>();
        Assert.NotNull(created);

        var updateResponse = await client.PutAsJsonAsync($"/api/tasks/{created!.Id}", new
        {
            title = "Create full regression coverage",
            owner = "Morgan",
            priority = "Medium",
            completed = true,
            dueDateUtc = DateTime.UtcNow.AddDays(3),
            notes = "Updated during integration test."
        });

        updateResponse.EnsureSuccessStatusCode();
        var updated = await updateResponse.Content.ReadFromJsonAsync<TaskItemResponse>();
        Assert.NotNull(updated);
        Assert.True(updated!.Completed);
        Assert.Equal("Medium", updated.Priority);

        var deleteResponse = await client.DeleteAsync($"/api/tasks/{created.Id}");
        Assert.Equal(HttpStatusCode.NoContent, deleteResponse.StatusCode);

        var getDeletedResponse = await client.GetAsync($"/api/tasks/{created.Id}");
        Assert.Equal(HttpStatusCode.NotFound, getDeletedResponse.StatusCode);
    }

    [Fact]
    public async Task Post_WithInvalidPayload_ReturnsValidationProblem()
    {
        var client = factory.CreateClient();

        var response = await client.PostAsJsonAsync("/api/tasks", new
        {
            title = "",
            owner = "",
            priority = "Urgent",
            dueDateUtc = DateTime.UtcNow,
            notes = "Invalid"
        });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var problem = await response.Content.ReadFromJsonAsync<HttpValidationProblemDetailsResponse>();
        Assert.NotNull(problem);
        Assert.Contains("title", problem!.Errors.Keys);
        Assert.Contains("owner", problem.Errors.Keys);
        Assert.Contains("priority", problem.Errors.Keys);
    }

    public sealed record TaskItemResponse(
        int Id,
        string Title,
        string Owner,
        string Priority,
        bool Completed,
        DateTime DueDateUtc,
        string Notes);

    public sealed record HttpValidationProblemDetailsResponse(Dictionary<string, string[]> Errors);
}

public sealed class CustomWebApplicationFactory : WebApplicationFactory<Program>
{
    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Testing");
        builder.ConfigureServices(services =>
        {
            services.RemoveAll<DbContextOptions<TaskDbContext>>();
            services.RemoveAll<TaskDbContext>();
            services.RemoveAll<DbConnection>();

            var connection = new SqliteConnection("Data Source=:memory:");
            connection.Open();

            services.AddSingleton<DbConnection>(connection);
            services.AddDbContext<TaskDbContext>((serviceProvider, options) =>
                options.UseSqlite(serviceProvider.GetRequiredService<DbConnection>()));
        });
    }
}
