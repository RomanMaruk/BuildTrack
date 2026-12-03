import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ExpensesFormComponent } from './expenses-form.component';

describe('ExpensesFormComponent', () => {
  let component: ExpensesFormComponent;
  let fixture: ComponentFixture<ExpensesFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExpensesFormComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ExpensesFormComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('keeps a typed supplier name in the expense payload', () => {
    component.onSupplierChanged('New Supplier');

    expect(component.expenseModel().supplierId).toBe('New Supplier');
  });

  it('uses the id when an existing supplier is selected', () => {
    component.onSupplierChanged({
      id: 'supplier-id',
      projectId: 'project-id',
      name: 'Existing Supplier',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    expect(component.expenseModel().supplierId).toBe('supplier-id');
  });
});
