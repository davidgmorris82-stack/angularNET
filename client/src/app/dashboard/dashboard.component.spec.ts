import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { of } from 'rxjs';
import { RouterTestingModule } from '@angular/router/testing';
import { DashboardComponent } from './dashboard.component';
import { PriorityToneDirective } from '../directives/priority-tone.directive';
import { TaskApiService } from '../services/task-api.service';

describe('DashboardComponent', () => {
  let fixture: ComponentFixture<DashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormsModule, RouterTestingModule],
      declarations: [DashboardComponent, PriorityToneDirective],
      providers: [
        {
          provide: TaskApiService,
          useValue: {
            tasks$: of([
              {
                id: 1,
                title: 'Review feed',
                owner: 'Amari',
                priority: 'High',
                completed: false,
                dueDateUtc: '2026-04-25T00:00:00Z',
                notes: 'Backend validation'
              }
            ]),
            summary$: of({
              total: 1,
              completed: 0,
              open: 1,
              highPriority: 1
            }),
            toggleTask: () => of({ completed: true, title: 'Review feed' }),
            deleteTask: () => of(undefined)
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardComponent);
    fixture.detectChanges();
  });

  it('renders task summary metrics', () => {
    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('High Priority');
    expect(text).toContain('Review feed');
  });
});
