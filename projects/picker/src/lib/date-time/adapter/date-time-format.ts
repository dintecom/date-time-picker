import { inject, InjectionToken } from '@angular/core';

/**
 * The formats of the picker. Each adapter has its own type of a format:
 * the native adapters take Intl.DateTimeFormatOptions, see OwlNativeDateTimeFormats.
 *
 * @typeParam TDisplay the type of a display format of the adapter
 * @typeParam TParse the type of the parse format of the adapter
 */
export interface OwlDateTimeFormats<TDisplay = unknown, TParse = TDisplay> {
    /** The format the input parses the typed text by, unless it has strictFormat */
    parseInput: TParse;
    /** The format of the input when the picker has the calendar and the timer */
    fullPickerInput: TDisplay;
    /** The format of the input when the picker has the calendar only */
    datePickerInput: TDisplay;
    /** The format of the input when the picker has the timer only */
    timePickerInput: TDisplay;
    /** The format of the input when the calendar selects a month (yearOnly), datePickerInput when not given */
    monthPickerInput?: TDisplay;
    /** The format of the input when the calendar selects a year (multiyearOnly), datePickerInput when not given */
    yearPickerInput?: TDisplay;
    /** The format of the month and the year in the header of the calendar */
    monthYearLabel: TDisplay;
    /** The format of a day for the screen readers */
    dateA11yLabel: TDisplay;
    /** The format of a month for the screen readers */
    monthYearA11yLabel: TDisplay;
}

/** The formats of the picker, the functions that provide an adapter provide them too. */
export const OWL_DATE_TIME_FORMATS = new InjectionToken<OwlDateTimeFormats>('OWL_DATE_TIME_FORMATS');

/**
 * Injects the formats of the picker. Without them, the error tells how to provide them.
 * @docs-private
 */
export function injectDateTimeFormats(): OwlDateTimeFormats {
    const formats = inject(OWL_DATE_TIME_FORMATS, { optional: true });
    if (!formats) {
        throw Error(
            'OwlDateTimePicker: No provider found for OWL_DATE_TIME_FORMATS. Add provideOwlNativeDateTime(), ' +
                'provideOwlUnixTimestampDateTime() or provide the formats of a custom adapter.'
        );
    }
    return formats;
}

/**
 * The given formats over the default ones of an adapter: the formats that are not given, or undefined, are the default ones.
 * @docs-private
 */
export function mergeOwlDateTimeFormats<F extends OwlDateTimeFormats>(defaults: F, formats: Partial<F>): F {
    const merged = { ...defaults };
    for (const key of Object.keys(formats) as (keyof F)[]) {
        if (formats[key] !== undefined) {
            merged[key] = formats[key];
        }
    }
    return merged;
}
