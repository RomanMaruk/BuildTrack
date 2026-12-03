import { Injectable, inject } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { ICreateExpense, IExpenseData } from '@build-track/types';
import { StoreProjectsService } from '../../projects/services/store-projects.service';

export interface GetExpensesParams {
  projectId: string;
  categoryId?: string;
  supplierId?: string;
  dateFrom?: string;
  dateTo?: string;
}

@Injectable({
  providedIn: 'root',
})
export class ApiExpensesService {
  private baseUrl = environment.apiUrl;
  private apiUrl = '/api/project/expenses';
  private storeProject = inject(StoreProjectsService)

  private http = inject(HttpClient);

  getExpenses(param: GetExpensesParams) {
    let url = `${this.baseUrl}${this.apiUrl}/${param.projectId}`;
    const { projectId, ...params } = param;
    url += '?' + new URLSearchParams(params as Record<string, string>).toString();

    return this.http.get<IExpenseData[]>(url);
  }

  public createExpense(body: ICreateExpense) {
    const projectId = this.getSelectedProject()?.id ?? '';
    const url = `${this.baseUrl}${this.apiUrl}/${projectId}`;
    const { supplierId, ...expense } = body;
    const payload = supplierId ? { ...expense, supplierId } : expense;

    return this.http.post(url, payload);
  }

  private getSelectedProject() {
    return this.storeProject.getSelectedProject()
  }
}
