import { TestBed } from '@angular/core/testing';
import { CurrencyCode, ExpenseUnit } from '@build-track/types';
import { DashboardService } from './dashboard.service';

describe('DashboardService', () => {
  let service: DashboardService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DashboardService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should calculate the number of months between the first and last purchase', () => {
    const result = service.getDashboardData([
      {
        id: '1',
        projectId: 'project',
        userId: 'user',
        categoryId: 'category',
        supplierId: 'supplier',
        name: 'Expense one',
        description: '',
        date: new Date('2024-01-15'),
        currency: CurrencyCode.UAH,
        quantity: 1,
        unit: ExpenseUnit.PC,
        unitPrice: 100,
        amount: 100,
        rate: 1,
        amountBase: 100,
        comment: '',
        createdAt: new Date('2024-01-15'),
        updatedAt: new Date('2024-01-15'),
      },
      {
        id: '2',
        projectId: 'project',
        userId: 'user',
        categoryId: 'category',
        supplierId: 'supplier',
        name: 'Expense two',
        description: '',
        date: new Date('2025-04-15'),
        currency: CurrencyCode.UAH,
        quantity: 1,
        unit: ExpenseUnit.PC,
        unitPrice: 200,
        amount: 200,
        rate: 1,
        amountBase: 200,
        comment: '',
        createdAt: new Date('2025-04-15'),
        updatedAt: new Date('2025-04-15'),
      },
    ]);

    expect(result.amountOfMounth).toBe(15);
  });

  it('should return zero months when there are no purchases', () => {
    expect(service.getDashboardData([]).amountOfMounth).toBe(0);
  });
});
