using server.Models;

namespace server.Data;

public static class TaskDbInitializer
{
    public static async Task InitializeAsync(TaskDbContext dbContext)
    {
        await dbContext.Database.EnsureCreatedAsync();

        if (dbContext.Tasks.Any())
        {
            return;
        }

        dbContext.Tasks.AddRange(
            new TaskItem
            {
                Title = "Review claims import feed",
                Owner = "Amari",
                Priority = "High",
                Completed = false,
                DueDateUtc = DateTime.UtcNow.AddDays(1),
                Notes = "Validate edge cases before production deployment."
            },
            new TaskItem
            {
                Title = "Prepare stakeholder summary",
                Owner = "Jordan",
                Priority = "Medium",
                Completed = true,
                DueDateUtc = DateTime.UtcNow.AddDays(-1),
                Notes = "Send the weekly status email after dashboard refresh."
            },
            new TaskItem
            {
                Title = "Document retry strategy",
                Owner = "Casey",
                Priority = "Low",
                Completed = false,
                DueDateUtc = DateTime.UtcNow.AddDays(3),
                Notes = "Capture the observable flow and API dependency chain."
            });

        await dbContext.SaveChangesAsync();
    }
}
