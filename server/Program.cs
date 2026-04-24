using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.FileProviders;
using server.Data;
using server.Models;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddOpenApi();
builder.Services.AddCors(options =>
{
    options.AddPolicy("client", policy =>
    {
        policy.WithOrigins("http://localhost:4200")
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

var connectionString = builder.Configuration.GetConnectionString("TasksDb") ?? "Data Source=tasks.db";
var dataSource = new SqliteConnectionStringBuilder(connectionString).DataSource;
if (!string.IsNullOrWhiteSpace(dataSource))
{
    var fullPath = Path.IsPathRooted(dataSource)
        ? dataSource
        : Path.Combine(builder.Environment.ContentRootPath, dataSource);

    var directory = Path.GetDirectoryName(fullPath);
    if (!string.IsNullOrWhiteSpace(directory))
    {
        Directory.CreateDirectory(directory);
    }
}

builder.Services.AddDbContext<TaskDbContext>(options =>
    options.UseSqlite(connectionString));

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var dbContext = scope.ServiceProvider.GetRequiredService<TaskDbContext>();
    await TaskDbInitializer.InitializeAsync(dbContext);
}

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseCors("client");

var tasks = app.MapGroup("/api/tasks");

tasks.MapGet(string.Empty, async (TaskDbContext dbContext) =>
{
    var items = await dbContext.Tasks
        .OrderBy(task => task.Completed)
        .ThenBy(task => task.DueDateUtc)
        .ToListAsync();

    return Results.Ok(items);
});

tasks.MapGet("/{id:int}", async (int id, TaskDbContext dbContext) =>
{
    var task = await dbContext.Tasks.FindAsync(id);
    return task is null ? Results.NotFound() : Results.Ok(task);
});

tasks.MapPost(string.Empty, async (CreateTaskRequest request, TaskDbContext dbContext) =>
{
    var validationErrors = ValidateTaskRequest(request);
    if (validationErrors.Count > 0)
    {
        return Results.ValidationProblem(validationErrors);
    }

    var createdTask = new TaskItem
    {
        Title = request.Title.Trim(),
        Owner = request.Owner.Trim(),
        Priority = NormalizePriority(request.Priority),
        Completed = false,
        DueDateUtc = request.DueDateUtc,
        Notes = request.Notes.Trim()
    };

    dbContext.Tasks.Add(createdTask);
    await dbContext.SaveChangesAsync();
    return Results.Created($"/api/tasks/{createdTask.Id}", createdTask);
});

tasks.MapPut("/{id:int}", async (int id, UpdateTaskRequest request, TaskDbContext dbContext) =>
{
    var validationErrors = ValidateTaskRequest(request);
    if (validationErrors.Count > 0)
    {
        return Results.ValidationProblem(validationErrors);
    }

    var existing = await dbContext.Tasks.FindAsync(id);
    if (existing is null)
    {
        return Results.NotFound();
    }

    existing.Title = request.Title.Trim();
    existing.Owner = request.Owner.Trim();
    existing.Priority = NormalizePriority(request.Priority);
    existing.Completed = request.Completed;
    existing.DueDateUtc = request.DueDateUtc;
    existing.Notes = request.Notes.Trim();

    await dbContext.SaveChangesAsync();
    return Results.Ok(existing);
});

tasks.MapPatch("/{id:int}/toggle", async (int id, TaskDbContext dbContext) =>
{
    var existing = await dbContext.Tasks.FindAsync(id);
    if (existing is null)
    {
        return Results.NotFound();
    }

    existing.Completed = !existing.Completed;
    await dbContext.SaveChangesAsync();
    return Results.Ok(existing);
});

tasks.MapDelete("/{id:int}", async (int id, TaskDbContext dbContext) =>
{
    var existing = await dbContext.Tasks.FindAsync(id);
    if (existing is null)
    {
        return Results.NotFound();
    }

    dbContext.Tasks.Remove(existing);
    await dbContext.SaveChangesAsync();
    return Results.NoContent();
});

var clientDistPath = Path.Combine(app.Environment.ContentRootPath, "..", "client", "dist", "client", "browser");
if (Directory.Exists(clientDistPath))
{
    app.UseDefaultFiles(new DefaultFilesOptions
    {
        FileProvider = new PhysicalFileProvider(clientDistPath)
    });

    app.UseStaticFiles(new StaticFileOptions
    {
        FileProvider = new PhysicalFileProvider(clientDistPath)
    });

    app.MapFallback(async context =>
    {
        context.Response.ContentType = "text/html";
        await context.Response.SendFileAsync(Path.Combine(clientDistPath, "index.html"));
    });
}
else
{
    app.MapGet("/", () => Results.Text("Angular build output was not found. Run 'npm run build' in the client project or use 'npm start' during development."));
}

app.Run();

static Dictionary<string, string[]> ValidateTaskRequest(TaskRequest request)
{
    var errors = new Dictionary<string, string[]>();

    if (string.IsNullOrWhiteSpace(request.Title))
    {
        errors["title"] = ["Title is required."];
    }

    if (string.IsNullOrWhiteSpace(request.Owner))
    {
        errors["owner"] = ["Owner is required."];
    }

    if (!TaskPriorities.All.Contains(request.Priority, StringComparer.OrdinalIgnoreCase))
    {
        errors["priority"] = [$"Priority must be one of: {string.Join(", ", TaskPriorities.All)}."];
    }

    return errors;
}

static string NormalizePriority(string priority) =>
    TaskPriorities.All.Single(option => option.Equals(priority, StringComparison.OrdinalIgnoreCase));

internal static class TaskPriorities
{
    public static readonly string[] All = ["High", "Medium", "Low"];
}

public partial class Program;

