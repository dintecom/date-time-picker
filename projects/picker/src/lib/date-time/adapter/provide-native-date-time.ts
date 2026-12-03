import { Provider } from '@angular/core';
import { DateTimeAdapter } from './date-time-adapter.class';
import { NativeDateTimeAdapter } from './native-date-time-adapter.class';
import { mergeOwlDateTimeFormats, OWL_DATE_TIME_FORMATS } from './date-time-format.class';
import { OWL_NATIVE_DATE_TIME_FORMATS, OwlNativeDateTimeFormats } from './native-date-time-format.class';

/**
 * Provides the adapter for the native JavaScript `Date` and its formats.
 * It works on any level: in the application config, in the providers of a route and of a component.
 *
 * @param formats The formats to change, the others are the default ones (OWL_NATIVE_DATE_TIME_FORMATS)
 *
 * @example
 * ```typescript
 * bootstrapApplication(AppComponent, {
 *   providers: [
 *     provideOwlNativeDateTime({ datePickerInput: { year: 'numeric', month: 'short', day: 'numeric' } })
 *   ]
 * });
 * ```
 */
export function provideOwlNativeDateTime(formats: Partial<OwlNativeDateTimeFormats> = {}): Provider[] {
    return [
        { provide: DateTimeAdapter, useClass: NativeDateTimeAdapter },
        { provide: OWL_DATE_TIME_FORMATS, useValue: mergeOwlDateTimeFormats(OWL_NATIVE_DATE_TIME_FORMATS, formats) }
    ];
}
