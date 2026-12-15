import { HttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { CurrencyCode, ExpenseUnit, ICreateExpense } from '@build-track/types';
import { of } from 'rxjs';
import { StoreProjectsService } from '../../projects/services/store-projects.service';
import { ApiExpensesService } from './api-expenses.service';

describe('ApiExpensesService', () => {
  let service: ApiExpensesService;
  const httpClient = {
    post: vi.fn().mockReturnValue(of({})),
  };

  beforeEach(() => {
    httpClient.post.mockClear();
    TestBed.configureTestingModule({
      providers: [
        { provide: HttpClient, useValue: httpClient },
        { provide: StoreProjectsService, useValue: { getSelectedProject: () => ({ id: 'project-id' }) } },
      ],
    });
    service = TestBed.inject(ApiExpensesService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('omits an empty supplier id when creating an expense', () => {
    const body: ICreateExpense = {
      categoryId: 'category-id',
      supplierId: '',
      name: 'Test expense',
      description: '',
      date: '2026-12-03',
      quantity: 1,
      unit: ExpenseUnit.PC,
      unitPrice: 10,
      currency: CurrencyCode.UAH,
      amount: 10,
      exchangeRate: 1,
      comment: '',
    };

    service.createExpense(body);

    const { supplierId, ...expectedBody } = body;
    expect(supplierId).toBe('');
    expect(httpClient.post).toHaveBeenCalledWith(expect.any(String), expectedBody);
  });
});
