import { Provider } from '@angular/core';
import { DateTimeAdapter } from '../date-time-adapter.class';
import { UnixTimestampDateTimeAdapter } from './unix-timestamp-date-time-adapter.class';
import { mergeOwlDateTimeFormats, OWL_DATE_TIME_FORMATS } from '../date-time-format.class';
import {
    OWL_UNIX_TIMESTAMP_DATE_TIME_FORMATS,
    OwlUnixTimestampDateTimeFormats
} from './unix-timestamp-date-time-format.class';

/**
 * Provides the adapter for the Unix timestamps (milliseconds) and its formats.
 * It works on any level: in the application config, in the providers of a route and of a component.
 *
 * @param formats The formats to change, the others are the default ones (OWL_UNIX_TIMESTAMP_DATE_TIME_FORMATS)
 *
 * @example
 * ```typescript
 * bootstrapApplication(AppComponent, {
 *   providers: [provideOwlUnixTimestampDateTime()]
 * });
 * ```
 */
export function provideOwlUnixTimestampDateTime(
    formats: Partial<OwlUnixTimestampDateTimeFormats> = {}
): Provider[] {
    return [
        { provide: DateTimeAdapter, useClass: UnixTimestampDateTimeAdapter },
        {
            provide: OWL_DATE_TIME_FORMATS,
            useValue: mergeOwlDateTimeFormats(OWL_UNIX_TIMESTAMP_DATE_TIME_FORMATS, formats)
        }
    ];
}
