import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { apply, form, FormField, minLength, required, schema, Schema, submit } from '@angular/forms/signals';
import {
  CURRENCY_CODES,
  CurrencyCode,
  EXPENSE_UNITS,
  ExpenseUnit,
  ICreateExpense,
  ISupplierData,
} from '@build-track/types';
import { AutoCompleteModule } from '@openng/optimus-ui/autocomplete';
import type { AutoCompleteCompleteEvent } from '@openng/optimus-ui/types/autocomplete';
import { DatePickerModule } from '@openng/optimus-ui/datepicker';
import { InputGroupModule } from '@openng/optimus-ui/inputgroup';
import { InputGroupAddonModule } from '@openng/optimus-ui/inputgroupaddon';
import { InputTextModule } from '@openng/optimus-ui/inputtext';
import { SelectModule } from '@openng/optimus-ui/select';
import { TreeSelectModule } from '@openng/optimus-ui/treeselect';
import { CategoriesTreeSelectComponent } from '../../../../common/components/categories-tree-select/categories-tree-select.component';
import { CategoriesNodeTreeService } from '../../../categories/services/categories-node-tree.service';
import { StoreProjectsService } from '../../../projects/services/store-projects.service';
import { ApiSuppliersService } from '../../../suppliers/services/api-suppliers.service';
import { ApiExpensesService } from '../../services/api-expenses.service';
import { firstValueFrom } from 'rxjs';
import { DynamicDialogRef } from '@openng/optimus-ui/dynamicdialog';

const FIELD_IS_REQUIRED = 'Field is required';

const schemaExpences: Schema<string> = schema((path) => {
  required(path, { message: `Field is required` });
  minLength(path, 2, { message: `Fiels shoulb be longer as 3 characters` })
})

@Component({
  selector: 'app-expenses-form',
  imports: [
    InputGroupModule,
    InputGroupAddonModule,
    InputTextModule,
    SelectModule,
    DatePickerModule,
    TreeSelectModule,
    FormsModule,
    AutoCompleteModule,
    CategoriesTreeSelectComponent,
    FormField,
  ],
  templateUrl: './expenses-form.component.html',
  styleUrl: './expenses-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExpensesFormComponent {
  private categoriesTreeNodes = inject(CategoriesNodeTreeService);
  private apiExpences = inject(ApiExpensesService);
  private storeProjects = inject(StoreProjectsService);
  private apiSuppliers = inject(ApiSuppliersService);
  public dialogRef = inject(DynamicDialogRef);

  constructor() {
    this.loadSuppliers();
  }

  public currencies = CURRENCY_CODES;
  public categories = this.categoriesTreeNodes.categoriesTree;
  public units = EXPENSE_UNITS;

  public receiptPreview = signal<string | null>(null);
  public supplierValue: string | ISupplierData | null = '';
  public supplierSuggestions = signal<ISupplierData[]>([]);
  public supplierLoadError = signal<string | null>(null);

  private suppliers = signal<ISupplierData[]>([]);

  public expenseModel = signal<ICreateExpense>(this.initialForm());

  public formExpense = form(this.expenseModel, (scheme) => {
    apply(scheme.name, schemaExpences)
    apply(scheme.categoryId, schemaExpences);

    required(scheme.date, { message: FIELD_IS_REQUIRED });
    // required(scheme.name, { message: FIELD_IS_REQUIRED });
    // required(scheme.categoryId, { message: FIELD_IS_REQUIRED });
    required(scheme.quantity, { message: FIELD_IS_REQUIRED });
    required(scheme.unitPrice, { message: FIELD_IS_REQUIRED });
    required(scheme.exchangeRate, { message: "Profide Exange Rate" })
  });

  public total = computed(() => {
    // eslint-disable-next-line prefer-const
    let { quantity, unitPrice, currency } = this.formExpense().value();
    quantity = Number.isNaN(quantity) ? 0 : quantity
    unitPrice = Number.isNaN(unitPrice) ? 0 : unitPrice
    return `${((quantity ?? 0) * (unitPrice ?? 0)).toLocaleString('uk-UA')} ${currency ?? ''}`;
  });

  public totalUsd = computed(() => {
    const { quantity, unitPrice, exchangeRate } = this.formExpense().value();
    return exchangeRate ? (((quantity ?? 0) * (unitPrice ?? 0)) / exchangeRate).toFixed(2) : '0.00';
  });

  public searchSuppliers(event: AutoCompleteCompleteEvent): void {
    const query = event.query.trim().toLocaleLowerCase();
    this.supplierSuggestions.set(
      this.suppliers().filter((supplier) => supplier.name.toLocaleLowerCase().includes(query)),
    );
  }

  public onSupplierChanged(value: string | ISupplierData | null): void {
    this.supplierValue = value;
    const supplierId = typeof value === 'string' ? value.trim() : (value?.id ?? '');
    this.expenseModel.update((expense) => ({ ...expense, supplierId }));
  }

  private loadSuppliers(): void {
    const projectId = this.storeProjects.getSelectedProject()?.id;
    if (!projectId) {
      this.supplierLoadError.set('Не вибрано проєкт — список постачальників недоступний.');
      return;
    }

    this.apiSuppliers.getSuppliersForProject(projectId).subscribe({
      next: (suppliers) => {
        this.suppliers.set(suppliers);
        this.supplierLoadError.set(null);
      },
      error: (error) => {
        this.supplierLoadError.set('Не вдалося завантажити список постачальників.');
        console.error('Failed to load suppliers', error);
      },
    });
  }

  public onReceiptSelected(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => this.receiptPreview.set(reader.result as string);
      reader.readAsDataURL(file);
    } else {
      this.receiptPreview.set(null);
    }
  }

  public save() {
    if (this.formExpense().valid()) {
      submit(this.formExpense, async (form) => {
        const res = await firstValueFrom(this.apiExpences.createExpense(form().value()))
        console.log('!!!!!!!!!!!! RESPONSE', res)
        form().reset(this.initialForm())
        this.dialogRef.close()
        return undefined
      })

      // const value = this.formExpense().value()
      // this.apiExpences.createExpense(value).subscribe({
      //   next: (res) => {
      //     console.log(res, '!!!!!!!!!!!!!!')
      //     this.formExpense().reset(this.initialForm())
      //     this.supplierValue = '';
      //     this.receiptPreview.set(null);
      //     console.log(this.formExpense().value())
      //     // this.expenseModel.set(this.formExpense().value())
      //   },
      //   error: (error) => {
      //     console.error(error)
      //   }
      // })
    } else {
      this.formExpense().markAsTouched();
      console.error('Invalid Form', this.formExpense().errors())
      for (const key of Object.keys(this.initialForm()) as (keyof ICreateExpense)[]) {
        const field = this.formExpense[key]();

        if (field.invalid()) {
          console.log(key, field.errors());
        }
      }
    }

  }

  private initialForm(): ICreateExpense {
    return {
      categoryId: '',
      supplierId: '',
      name: '',
      description: '',
      date: new Date(),
      quantity: NaN,
      unit: ExpenseUnit.PC,
      unitPrice: NaN,
      currency: CurrencyCode.UAH,
      comment: '',
      amount: 0,
      exchangeRate: null,
    }
  }
}
