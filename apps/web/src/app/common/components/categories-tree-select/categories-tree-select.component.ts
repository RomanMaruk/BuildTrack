import { ChangeDetectionStrategy, Component, computed, input, model, signal } from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';
import { TreeNode } from '@openng/optimus-ui/api';
import { findNodeByKey } from '../../Utils/category-select';
import { ICategoryTree } from '../../../features/categories/models/categories.model';
import { TreeSelectModule } from '@openng/optimus-ui/treeselect';
import { Button } from '@openng/optimus-ui/button';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-categories-tree-select',
  imports: [TreeSelectModule, Button, FormsModule],
  templateUrl: './categories-tree-select.component.html',
  styleUrl: './categories-tree-select.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CategoriesTreeSelectComponent implements FormValueControl<string | null> {
  readonly value = model<string | null>(null);
  readonly invalid = input(false);
  readonly options = input.required<TreeNode<ICategoryTree>[]>();

  protected readonly node = computed(() => findNodeByKey<ICategoryTree>(this.options(), this.value()));

  filterText = signal('');
  newCategoryName = computed(() => this.filterText().trim());

  createNewCategory(name: string) {
    console.log('NAME ', name);
    // if (typeof name === 'string' && name.trim() !== '') {
    //   const newCategory: ICategoryPost = { name: name.trim() };
    //   this.categoryApi.createCategory(newCategory).subscribe({
    //     next: () => {
    //       this.value = null;
    //       this.categoryNodeTree.categoriesTreeByResource.reload();
    //       this.dialogRef.close(true);
    //     },
    //     error: (err) => {
    //       console.error('Failed to create category', err);
    //     },
    //   });
    // } else {
    //   console.error('Invalid category name');
    // }
  }

  onFilterInput(event: Event): void {
    const target = event.target;

    if (target instanceof HTMLInputElement) {
      this.filterText.set(target.value);
    }
  }
}
