import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import {
  OWL_DATE_TIME_LOCALE,
  provideOwlDateTime,
  provideOwlNativeDateTime
} from '../../projects/picker/src/public-api';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideOwlNativeDateTime(),
    // Custom options for multi-year view
    provideOwlDateTime({
      multiYear: {
        yearRows: 5,
        yearsPerRow: 3
      }
    }),
    { provide: OWL_DATE_TIME_LOCALE, useValue: 'en-US' }
  ]
};
