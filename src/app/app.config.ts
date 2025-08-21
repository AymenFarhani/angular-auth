import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';

import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { mockBackendInterceptor } from './mock-backend.interceptor';
import { authInterceptor } from './auth.interceptor';
import { appRoutes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(appRoutes),
    provideHttpClient(
      withInterceptors([
        // Order matters: mock backend first, then auth header
        mockBackendInterceptor,
        authInterceptor,
      ])
    ),
  ],
};
