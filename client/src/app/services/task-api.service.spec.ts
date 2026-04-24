import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { firstValueFrom } from 'rxjs';
import { TaskApiService } from './task-api.service';

describe('TaskApiService', () => {
  let service: TaskApiService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });

    service = TestBed.inject(TaskApiService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('loads task summaries from the API stream', async () => {
    const summaryPromise = firstValueFrom(service.summary$);

    const request = httpTestingController.expectOne('/api/tasks');
    request.flush([
      {
        id: 1,
        title: 'Alpha',
        owner: 'Taylor',
        priority: 'High',
        completed: false,
        dueDateUtc: '2026-04-25T00:00:00Z',
        notes: 'Review'
      },
      {
        id: 2,
        title: 'Beta',
        owner: 'Jordan',
        priority: 'Low',
        completed: true,
        dueDateUtc: '2026-04-26T00:00:00Z',
        notes: 'Done'
      }
    ]);

    await expect(summaryPromise).resolves.toEqual({
      total: 2,
      completed: 1,
      open: 1,
      highPriority: 1
    });
  });

  it('sends delete requests to the API', () => {
    service.deleteTask(7).subscribe();

    const request = httpTestingController.expectOne('/api/tasks/7');
    expect(request.request.method).toBe('DELETE');
    request.flush(null);
  });
});
