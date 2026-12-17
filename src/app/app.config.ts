import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core'
import { provideRouter, withComponentInputBinding } from '@angular/router'

import { provideHttpClient, withInterceptors } from '@angular/common/http'
import { environment } from '../environments/environment'
import { routes } from './app.routes'
import { API_CONFIG } from './core/config/api.config'
import { authorIdInterceptor } from './core/interceptors/author-id.interceptor'

export const appConfig: ApplicationConfig = {
  providers: [
    {
      provide: API_CONFIG,
      useValue: {
        baseUrl: environment.apiUrl,
        authorId: 'YOUR_AUTHOR_ID',
      },
    },
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(withInterceptors([authorIdInterceptor]))
  ],
};
