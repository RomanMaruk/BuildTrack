import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { CurrencyCode, ExpenseUnit } from '@build-track/types';
import { CategoryService } from '../category/category.service';
import { ExchangeRateService } from '../exchange-rate/exchange-rate.service';
import { SupplierService } from '../supplier/supplier.service';
import { Expense } from './entities/expense.entity';
import { ExpenseService } from './expense.service';

describe('ExpenseService', () => {
  let service: ExpenseService;

  const expenseRepository = {
    create: jest.fn((expense: object) => expense),
    save: jest.fn((expense: unknown) => Promise.resolve(expense)),
  };
  const categoryService = {
    findOne: jest.fn().mockResolvedValue({ id: 'category-id' }),
  };
  const supplierService = {
    create: jest.fn(),
    findOne: jest.fn(),
  };
  const exchangeRateService = {
    findRateForDate: jest.fn().mockResolvedValue({ rate: '40' }),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const moduleRef = await Test.createTestingModule({
      providers: [
        ExpenseService,
        { provide: getRepositoryToken(Expense), useValue: expenseRepository },
        { provide: CategoryService, useValue: categoryService },
        { provide: SupplierService, useValue: supplierService },
        { provide: ExchangeRateService, useValue: exchangeRateService },
      ],
    }).compile();

    service = moduleRef.get(ExpenseService);
  });

  const createExpenseDto = (supplierId: string) => ({
    categoryId: 'category-id',
    supplierId,
    name: 'Test expense',
    date: '2026-12-03',
    quantity: 1,
    unit: ExpenseUnit.PC,
    unitPrice: 10,
    currency: CurrencyCode.USD,
  });

  it('creates a supplier when the expense contains a new supplier name', async () => {
    supplierService.create.mockResolvedValue({ id: 'new-supplier-id' });

    await service.create('project-id', 'user-id', createExpenseDto('New Supplier'));

    expect(supplierService.create).toHaveBeenCalledWith('project-id', { name: 'New Supplier' });
    expect(expenseRepository.create).toHaveBeenCalledWith(expect.objectContaining({ supplierId: 'new-supplier-id' }));
  });

  it('uses the selected supplier when the expense contains its UUID', async () => {
    const supplierId = '011138bc-d527-437f-9038-4573ea1704a0';
    supplierService.findOne.mockResolvedValue({ id: supplierId });

    await service.create('project-id', 'user-id', createExpenseDto(supplierId));

    expect(supplierService.findOne).toHaveBeenCalledWith(supplierId, 'project-id');
    expect(supplierService.create).not.toHaveBeenCalled();
    expect(expenseRepository.create).toHaveBeenCalledWith(expect.objectContaining({ supplierId }));
  });
});
