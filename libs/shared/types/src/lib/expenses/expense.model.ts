import { CurrencyCode } from '../enums/currency-code.enum';
import { ExpenseUnit } from '../enums/expense-unit.enum';

export interface ICreateExpense {
  categoryId: string;
  supplierId: string;
  name: string;
  description: string;
  date: Date | string;
  quantity: number;
  unit: ExpenseUnit;
  unitPrice: number;
  currency: CurrencyCode;
  amount: number;
  exchangeRate: number | null;
  comment: string;
}

export interface IExpenseData extends ICreateExpense {
  id: string;
  projectId: string;
  userId: string;
  amountBase: number;
  createdAt: Date;
  updatedAt: Date;
}
