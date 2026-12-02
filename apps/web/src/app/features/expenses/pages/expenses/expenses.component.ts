import { Component, inject } from '@angular/core';
import { ButtonModule } from '@openng/optimus-ui/button';
import { InputGroupModule } from '@openng/optimus-ui/inputgroup';
import { InputGroupAddonModule } from '@openng/optimus-ui/inputgroupaddon';
import { InputTextModule } from '@openng/optimus-ui/inputtext';
import { SelectModule } from '@openng/optimus-ui/select';
import { TreeSelectModule } from '@openng/optimus-ui/treeselect';
import { CategoriesNodeTreeService } from '../../../categories/services/categories-node-tree.service';
import { DatePickerModule } from '@openng/optimus-ui/datepicker';
import { ExpensesFormComponent } from '../../components/expenses-form/expenses-form.component';

@Component({
  selector: 'app-expenses',
  imports: [
    ButtonModule,
    InputTextModule,
    InputGroupModule,
    InputGroupAddonModule,
    SelectModule,
    TreeSelectModule,
    DatePickerModule,
    ExpensesFormComponent,
  ],
  templateUrl: './expenses.component.html',
  styleUrl: './expenses.component.scss',
})
export class ExpensesComponent {
  private categoriesTreeNodes = inject(CategoriesNodeTreeService);
  public categories = this.categoriesTreeNodes.categoriesTree;
}
