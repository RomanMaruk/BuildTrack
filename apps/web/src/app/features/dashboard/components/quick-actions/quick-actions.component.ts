import { Component, inject } from '@angular/core';
import { DialogService } from '@openng/optimus-ui/dynamicdialog';
import { ExpensesFormComponent } from '../../../expenses/components/expenses-form/expenses-form.component';

@Component({
  selector: 'app-quick-actions',
  imports: [],
  providers: [DialogService],
  templateUrl: './quick-actions.component.html',
  styleUrl: './quick-actions.component.scss',
})
export class QuickActionsComponent {
  private dialog = inject(DialogService);



  public addExpensess() {
    this.dialog.open(ExpensesFormComponent, {
      header: 'Add Expenses',
      closable: true,
      closeOnEscape: true,
      footer: 'Add some expensess'
    })
  }
}
