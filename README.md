# Angular + ASP.NET Core Task Tracker

This sample combines an Angular frontend with an ASP.NET Core Web API backend.

It demonstrates:
- Angular modules and routing
- HTML templates, CSS styling, and TypeScript logic
- Data binding and custom directives
- Template-driven forms
- RxJS observables and change detection
- Dependency injection and Angular services
- ASP.NET Core minimal APIs
- EF Core with SQLite persistence
- Frontend and backend unit/integration tests

## Project Layout

- `client` - Angular application
- `server` - ASP.NET Core API and static host for the Angular production build
- `server.Tests` - backend integration tests
- `AngularDotNetSample.slnx` - modern .NET solution format
- `AngularDotNetSampleClassic.sln` - classic Visual Studio solution format

## Requirements

- .NET SDK 10
- Node.js and npm

Note:
- The current environment uses Node `v25.9.0`.
- Angular builds and tests pass, but Angular recommends an even-numbered LTS Node release for production use.

## Visual Studio

Use [AngularDotNetSampleClassic.sln](c:/Users/OITBAYMORRID/OneDrive%20-%20Department%20of%20Veterans%20Affairs/Desktop/examples/angular/AngularDotNetSampleClassic.sln) if you want the classic solution format.

Open the solution, then:
1. Build the solution.
2. Set `server` as the startup project.
3. Run the project.

Behavior:
- The API runs on `http://localhost:5067`
- If the Angular production build exists, ASP.NET Core serves it directly
- Persistent task data is stored in `server/App_Data/tasks.db`

## VS Code

This workspace includes root launch/task files in `.vscode`.

Available launch options:
- `Launch ASP.NET Core`
- `Launch Angular Dev Server`
- `Full Stack Dev`

Recommended:
1. Open the repository root in VS Code.
2. Go to Run and Debug.
3. Start `Full Stack Dev`.

That launches:
- the ASP.NET Core backend
- the Angular dev server at `http://localhost:4200`

## Manual Run

### Backend

```powershell
cd server
dotnet run
```

### Frontend dev server

```powershell
cd client
npm start
```

### Frontend production build

```powershell
cd client
npm run build
```

After building the Angular app, you can run only the backend and let ASP.NET Core host the generated frontend files.

## Tests

### Backend tests

```powershell
dotnet test AngularDotNetSampleClassic.sln
```

### Frontend tests

```powershell
cd client
npm test -- --watch=false
```

## API Endpoints

Base route: `/api/tasks`

- `GET /api/tasks`
- `GET /api/tasks/{id}`
- `POST /api/tasks`
- `PUT /api/tasks/{id}`
- `PATCH /api/tasks/{id}/toggle`
- `DELETE /api/tasks/{id}`

## Persistence

The app uses SQLite through EF Core.

Database file:
- `server/App_Data/tasks.db`

On startup, the app creates the database if needed and seeds a few sample tasks when the database is empty.

## Verification Status

Verified successfully:
- `dotnet test AngularDotNetSampleClassic.sln`
- `npm test -- --watch=false`
- `npm run build`
