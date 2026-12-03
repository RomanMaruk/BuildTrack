import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { ISupplierData } from '@build-track/types';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ApiSuppliersService {
  private readonly http = inject(HttpClient);

  getSuppliersForProject(projectId: string) {
    const url = `${environment.apiUrl}/api/project/${projectId}/suppliers`;
    return this.http.get<ISupplierData[]>(url);
  }
}
