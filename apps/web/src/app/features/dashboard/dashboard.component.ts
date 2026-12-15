import { AsyncPipe, DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { form } from '@angular/forms/signals';
import { DatePickerModule } from '@openng/optimus-ui/datepicker';
import type { Observable } from 'rxjs';
import { catchError, map, of } from 'rxjs';
import { CardAmountComponent } from '../../common/components/card-amount/card-amount.component';
import { ApiExpensesService } from '../expenses/services/api-expenses.service';
import { StoreProjectsService } from '../projects/services/store-projects.service';
import { ExpenseByCategoryComponent } from './components/expense-by-category/expense-by-category.component';
import { ExpenseTrendComponent } from './components/expense-trend/expense-trend.component';
import { QuickActionsComponent } from './components/quick-actions/quick-actions.component';
import { RecentExpensesComponent } from './components/recent-expenses/recent-expenses.component';
import { DashboardService, IDataDashboard } from './services/dashboard.service';

@Component({
  selector: 'app-dashboard',
  imports: [
    AsyncPipe,
    CardAmountComponent,
    DatePickerModule,
    FormsModule,
    ExpenseByCategoryComponent,
    QuickActionsComponent,
    RecentExpensesComponent,
    ExpenseTrendComponent,
    DecimalPipe
  ],
  providers: [DashboardService],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
})
export class DashboardComponent {
  positive = true;
  private storeProject = inject(StoreProjectsService);
  private apiExpenses = inject(ApiExpensesService);
  private dashboardService = inject(DashboardService);

  public initialDateRange: [Date, Date] = [this.toDate(this.storeProject.getSelectedProject()?.createdAt), new Date()];
  readonly rangeDatesModel = signal<[Date, Date]>(this.initialDateRange);
  readonly rangeDatesFormSignal = form(this.rangeDatesModel);

  public dashboardData$: Observable<IDataDashboard & { error?: HttpErrorResponse }> = this.apiExpenses
    .getExpenses({ projectId: this.storeProject.getSelectedProject()?.id ?? '' })
    .pipe(
      map((expenses) => this.dashboardService.getDashboardData(expenses)),
      catchError((error: HttpErrorResponse) => {
        console.error('Error fetching dashboard data:', error);
        return of({
          error: error,
          totalExpensesUAH: 0,
          totalExpensesUSD: 0,
          totalToDay: {
            totalUah: 0,
            totalUsd: 0
          },
          totalThisMonth: 0,
          amountBaying: 0,
          amountOfMounth: 0,
        });
      }),
    );

  constructor() {
    effect(() => {
      console.log(this.rangeDatesModel());
    });
  }

  private toDate(value: Date | string | null | undefined): Date {
    if (!value) {
      return new Date();
    }

    const date = typeof value === 'string' ? new Date(value) : new Date(value);
    return Number.isNaN(date.getTime()) ? new Date() : date;
  }
}
