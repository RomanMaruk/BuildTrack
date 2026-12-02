import { HttpBackend, HttpResponse, provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { EnvironmentProviders, Provider } from '@angular/core';
import { DynamicDialogConfig, DynamicDialogRef } from '@openng/optimus-ui/dynamicdialog';
import { provideEchartsCore } from 'ngx-echarts';
import * as echarts from 'echarts';
import { of } from 'rxjs';

const providers: (Provider | EnvironmentProviders)[] = [
  provideHttpClient(),
  provideRouter([]),
  { provide: HttpBackend, useValue: { handle: () => of(new HttpResponse({ body: [] })) } },
  { provide: DynamicDialogConfig, useValue: {} },
  { provide: DynamicDialogRef, useValue: { close: () => undefined } },
  provideEchartsCore({ echarts }),
];

export default providers;
