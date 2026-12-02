import { ChangeDetectionStrategy, Component, computed, effect, inject, output, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
// import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { form, FormField, required } from '@angular/forms/signals';
import { CURRENCY_CODES, CurrencyCode, EXPENSE_UNITS, ExpenseUnit, ICreateExpense } from '@build-track/types';
import { TreeNode } from '@openng/optimus-ui/api';
import { Button } from '@openng/optimus-ui/button';
import { DatePickerModule } from '@openng/optimus-ui/datepicker';
import { InputGroupModule } from '@openng/optimus-ui/inputgroup';
import { InputGroupAddonModule } from '@openng/optimus-ui/inputgroupaddon';
import { InputTextModule } from '@openng/optimus-ui/inputtext';
import { SelectModule } from '@openng/optimus-ui/select';
import { TreeSelectModule } from '@openng/optimus-ui/treeselect';
import { ICategoryTree } from '../../../categories/models/categories.model';
import { CategoriesNodeTreeService } from '../../../categories/services/categories-node-tree.service';
import { CategoriesTreeSelectComponent } from '../../../../common/components/categories-tree-select/categories-tree-select.component';

const FIELD_IS_REQUIRED = 'Field is required'

@Component({
  selector: 'app-expenses-form',
  imports: [
    // ReactiveFormsModule,
    InputGroupModule,
    InputGroupAddonModule, InputTextModule,
    SelectModule,
    DatePickerModule,
    TreeSelectModule,
    FormsModule,
    CategoriesTreeSelectComponent,
    FormField
  ],
  templateUrl: './expenses-form.component.html',
  styleUrl: './expenses-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ExpensesFormComponent {
  private categoriesTreeNodes = inject(CategoriesNodeTreeService);

  constructor() {
    effect(() => {
      console.log(this.formExpense().value(), '!!!!!!!!!!!!!')
    })
  }

  public currencies = CURRENCY_CODES;
  public categories = this.categoriesTreeNodes.categoriesTree;
  public units = EXPENSE_UNITS

  public receiptPreview = signal<string | null>(null);

  public expenseModel = signal<ICreateExpense>({
    categoryId: '',
    supplierId: '',
    name: '',
    description: '',
    date: '',
    quantity: 0,
    unit: ExpenseUnit.PC,
    unitPrice: 0,
    currency: CurrencyCode.UAH,
    comment: '',
    amount: 0,
    rate: 0
  })

  public formExpense = form(this.expenseModel, (scheme) => {
    required(scheme.date, { message: FIELD_IS_REQUIRED });
    required(scheme?.name, { message: FIELD_IS_REQUIRED });
    required(scheme.categoryId, { message: FIELD_IS_REQUIRED })
  })

  public total = computed(() => {
    const { quantity, unitPrice, currency } = this.formExpense().value();
    return `${((quantity ?? 0) * (unitPrice ?? 0)).toLocaleString('uk-UA')} ${currency ?? ''}`;
  });

  public totalUsd = computed(() => {
    const { quantity, unitPrice, rate } = this.formExpense().value();
    return rate ? (((quantity ?? 0) * (unitPrice ?? 0)) / rate).toFixed(2) : '0.00';
  });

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
    // if (this.form.valid) {
    //   this.submitted.emit(this.form.getRawValue());
    //   console.log('!!!!!!!!!!! SAVE', this.form.getRawValue())
    // }
  }

}









