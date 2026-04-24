namespace server.Models;

public record TaskRequest(
    string Title,
    string Owner,
    string Priority,
    DateTime DueDateUtc,
    string Notes);

public sealed record CreateTaskRequest(
    string Title,
    string Owner,
    string Priority,
    DateTime DueDateUtc,
    string Notes) : TaskRequest(Title, Owner, Priority, DueDateUtc, Notes);

public sealed record UpdateTaskRequest(
    string Title,
    string Owner,
    string Priority,
    bool Completed,
    DateTime DueDateUtc,
    string Notes) : TaskRequest(Title, Owner, Priority, DueDateUtc, Notes);
