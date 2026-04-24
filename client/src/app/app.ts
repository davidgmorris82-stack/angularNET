import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  standalone: false,
  styleUrl: './app.css'
})
export class App {
  readonly title = 'Angular + .NET Core Task Tracker';
  readonly featureTags = [
    'Routing',
    'Template-Driven Forms',
    'Dependency Injection',
    'RxJS Observables',
    'Directives',
    'API Integration'
  ];
}
