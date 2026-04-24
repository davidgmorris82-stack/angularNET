namespace server.Models;

public class TaskItem
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Owner { get; set; } = string.Empty;
    public string Priority { get; set; } = "Medium";
    public bool Completed { get; set; }
    public DateTime DueDateUtc { get; set; }
    public string Notes { get; set; } = string.Empty;
}
