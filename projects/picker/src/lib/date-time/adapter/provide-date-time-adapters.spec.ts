/**
 * provide-date-time-adapters.spec: the adapter providers and their partial formats
 */

import { TestBed } from '@angular/core/testing';
import { DateTimeAdapter } from './date-time-adapter.class';
import { OWL_DATE_TIME_FORMATS } from './date-time-format.class';
import { NativeDateTimeAdapter } from './native-date-time-adapter.class';
import { OWL_NATIVE_DATE_TIME_FORMATS } from './native-date-time-format.class';
import { provideOwlNativeDateTime } from './provide-native-date-time';
import { UnixTimestampDateTimeAdapter } from './unix-timestamp-adapter/unix-timestamp-date-time-adapter.class';
import { OWL_UNIX_TIMESTAMP_DATE_TIME_FORMATS } from './unix-timestamp-adapter/unix-timestamp-date-time-format.class';
import { provideOwlUnixTimestampDateTime } from './unix-timestamp-adapter/provide-unix-timestamp-date-time';

describe('adapter providers', () => {
    it('should provide the native adapter with its default formats', () => {
        TestBed.configureTestingModule({ providers: [provideOwlNativeDateTime()] });

        expect(TestBed.inject(DateTimeAdapter)).toBeInstanceOf(NativeDateTimeAdapter);
        expect(TestBed.inject(OWL_DATE_TIME_FORMATS)).toEqual(OWL_NATIVE_DATE_TIME_FORMATS);
    });

    it('should change only the given formats of the native adapter', () => {
        const datePickerInput: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'short', day: 'numeric' };
        TestBed.configureTestingModule({
            providers: [provideOwlNativeDateTime({ datePickerInput, monthYearLabel: undefined })]
        });

        const formats = TestBed.inject(OWL_DATE_TIME_FORMATS);
        expect(formats.datePickerInput).toBe(datePickerInput);
        // undefined keeps the default format
        expect(formats.monthYearLabel).toBe(OWL_NATIVE_DATE_TIME_FORMATS.monthYearLabel);
        expect(formats.fullPickerInput).toBe(OWL_NATIVE_DATE_TIME_FORMATS.fullPickerInput);
        // The default formats are not changed
        expect(OWL_NATIVE_DATE_TIME_FORMATS.datePickerInput).not.toBe(datePickerInput);
    });

    it('should change only the given formats of the Unix timestamp adapter', () => {
        const timePickerInput: Intl.DateTimeFormatOptions = { hour: '2-digit', minute: '2-digit', second: '2-digit' };
        TestBed.configureTestingModule({
            providers: [provideOwlUnixTimestampDateTime({ timePickerInput })]
        });

        expect(TestBed.inject(DateTimeAdapter)).toBeInstanceOf(UnixTimestampDateTimeAdapter);
        const formats = TestBed.inject(OWL_DATE_TIME_FORMATS);
        expect(formats.timePickerInput).toBe(timePickerInput);
        expect(formats.datePickerInput).toBe(OWL_UNIX_TIMESTAMP_DATE_TIME_FORMATS.datePickerInput);
    });
});
