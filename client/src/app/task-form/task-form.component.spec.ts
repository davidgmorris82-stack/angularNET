import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';
import { TaskFormComponent } from './task-form.component';
import { TaskApiService } from '../services/task-api.service';

describe('TaskFormComponent', () => {
  let fixture: ComponentFixture<TaskFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormsModule, RouterTestingModule],
      declarations: [TaskFormComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap({})
            }
          }
        },
        {
          provide: TaskApiService,
          useValue: {
            addTask: () => of({ id: 4 }),
            updateTask: () => of({ id: 4 }),
            getTask: () => of({
              id: 4,
              title: 'Task',
              owner: 'Owner',
              priority: 'Medium',
              completed: false,
              dueDateUtc: '2026-04-25T00:00:00Z',
              notes: 'Notes'
            })
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(TaskFormComponent);
    fixture.detectChanges();
  });

  it('shows live preview data binding', () => {
    fixture.componentInstance.formModel.title = 'Draft integration test';
    fixture.detectChanges();
    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Draft integration test');
  });
});
