import { OwlDateTimeFormats } from '../date-time-format';

/**
 * The formats of the Unix timestamp adapter: Intl.DateTimeFormatOptions.
 * It does not parse by a format, parseInput is null.
 */
export type OwlUnixTimestampDateTimeFormats = OwlDateTimeFormats<Intl.DateTimeFormatOptions, null>;

export const OWL_UNIX_TIMESTAMP_DATE_TIME_FORMATS: OwlUnixTimestampDateTimeFormats = {
    parseInput: null,
    fullPickerInput: {year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric'},
    datePickerInput: {year: 'numeric', month: 'numeric', day: 'numeric'},
    timePickerInput: {hour: 'numeric', minute: 'numeric'},
    monthPickerInput: {year: 'numeric', month: 'numeric'},
    yearPickerInput: {year: 'numeric'},
    monthYearLabel: {year: 'numeric', month: 'short'},
    dateA11yLabel: {year: 'numeric', month: 'long', day: 'numeric'},
    monthYearA11yLabel: {year: 'numeric', month: 'long'},
};
