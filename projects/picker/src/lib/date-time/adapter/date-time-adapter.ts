import { inject, InjectionToken, LOCALE_ID } from '@angular/core';
import { Observable, Subject } from 'rxjs';

/** The locale of the dates of the picker, the LOCALE_ID of the application by default. */
export const OWL_DATE_TIME_LOCALE = new InjectionToken<string>('OWL_DATE_TIME_LOCALE', {
    providedIn: 'root',
    factory: () => inject(LOCALE_ID)
});

/**
 * Adapts a date implementation to the picker: `T` is the type of a date.
 * The picker reads and builds its dates through the adapter only.
 */
export abstract class DateTimeAdapter<T> {
    /** The locale to use for all dates. */
    protected locale = '';

    private readonly _localeChanges = new Subject<string>();

    /** A stream that emits when the locale changes. */
    readonly localeChanges: Observable<string> = this._localeChanges.asObservable();

    /** Get the year of the given date */
    abstract getYear(date: T): number;

    /**
     * Get the month of the given date
     * 0 -- January
     * 11 -- December
     */
    abstract getMonth(date: T): number;

    /**
     * Get the day of the week of the given date
     * 0 -- Sunday
     * 6 -- Saturday
     */
    abstract getDay(date: T): number;

    /** Get the day num of the given date */
    abstract getDate(date: T): number;

    /** Get the hours of the given date */
    abstract getHours(date: T): number;

    /** Get the minutes of the given date */
    abstract getMinutes(date: T): number;

    /** Get the seconds of the given date */
    abstract getSeconds(date: T): number;

    /** Get the milliseconds timestamp of the given date */
    abstract getTime(date: T): number;

    /** Gets the number of days in the month of the given date. */
    abstract getNumDaysInMonth(date: T): number;

    /**
     * Get the number of calendar days between the given dates.
     * If dateLeft is before dateRight, it would return positive value
     * If dateLeft is after dateRight, it would return negative value
     * Null when either date is invalid
     */
    abstract differenceInCalendarDays(dateLeft: T, dateRight: T): number | null;

    /** Gets the name for the year of the given date. */
    abstract getYearName(date: T): string;

    /** Get a list of month names */
    abstract getMonthNames(style: 'long' | 'short' | 'narrow'): string[];

    /** Get a list of week names */
    abstract getDayOfWeekNames(style: 'long' | 'short' | 'narrow'): string[];

    /** Gets a list of names for the dates of the month. */
    abstract getDateNames(): string[];

    /** Return a Date object as a string, using the ISO standard */
    abstract toIso8601(date: T): string;

    /** Check if the give dates are equal */
    abstract isEqual(dateLeft: T | null, dateRight: T | null): boolean;

    /** Check if the give dates are the same day */
    abstract isSameDay(dateLeft: T | null, dateRight: T | null): boolean;

    /** Checks whether the given date is valid. */
    abstract isValid(date: T): boolean;

    /** Gets date instance that is not valid. */
    abstract invalid(): T;

    /** Checks whether the given object is considered a date instance by this DateTimeAdapter. */
    abstract isDateInstance(obj: unknown): boolean;

    /** Add the specified number of years to the given date */
    abstract addCalendarYears(date: T, amount: number): T;

    /** Add the specified number of months to the given date */
    abstract addCalendarMonths(date: T, amount: number): T;

    /** Add the specified number of days to the given date */
    abstract addCalendarDays(date: T, amount: number): T;

    /** Set the hours to the given date. */
    abstract setHours(date: T, amount: number): T;

    /** Set the minutes to the given date. */
    abstract setMinutes(date: T, amount: number): T;

    /** Set the seconds to the given date. */
    abstract setSeconds(date: T, amount: number): T;

    /**
     * Creates a date with the given year, month, date, hour, minute and second. Does not allow over/under-flow of the
     * month and date.
     */
    abstract createDate(year: number, month: number, date: number): T;
    abstract createDate(
        year: number,
        month: number,
        date: number,
        hours: number,
        minutes: number,
        seconds: number
    ): T;

    /** Clone the given date */
    abstract clone(date: T): T;

    /** Get a new moment */
    abstract now(): T;

    /** Formats a date as a string according to the given format. */
    abstract format(date: T, displayFormat: unknown): string;

    /** Parse a user-provided value to a Date Object */
    abstract parse(value: unknown, parseFormat: unknown): T | null;

    /**
     * Parse the text typed into an input that has strictFormat.
     * The text must be in the display format, the one the picker shows its value in:
     * an invalid date is returned for any other text, and null for an empty one.
     * The fields that the format lacks start their period if they are smaller than the typed ones (9/2026 is September 1),
     * the larger ones come from the base date, or from today (the timer has no date).
     * Returns undefined if the adapter has no strict parsing (the default), the input uses parse() then.
     */
    parseStrict(_value: string, _displayFormat: unknown, _base?: T | null): T | null | undefined {
        return undefined;
    }

    /**
     * Compare two given dates
     * 1 if the first date is after the second,
     * -1 if the first date is before the second
     * 0 if dates are equal.
     */
    compare(first: T, second: T): number {
        if (!this.isValid(first) || !this.isValid(second)) {
            throw Error('DateTimeAdapter: Cannot compare invalid dates.');
        }

        // The clones have no milliseconds: the picker works with seconds
        return Math.sign(this.getTime(this.clone(first)) - this.getTime(this.clone(second)));
    }

    /**
     * Check if two given dates are in the same year
     * 1 if the first date's year is after the second,
     * -1 if the first date's year is before the second
     * 0 if two given dates are in the same year
     */
    compareYear(first: T, second: T): number {
        if (!this.isValid(first) || !this.isValid(second)) {
            throw Error('DateTimeAdapter: Cannot compare invalid dates.');
        }

        return Math.sign(this.getYear(first) - this.getYear(second));
    }

    /**
     * Attempts to deserialize a value to a valid date object. This is different from parsing in that
     * deserialize should only accept non-ambiguous, locale-independent formats (e.g. a ISO 8601
     * string). The default implementation does not allow any deserialization, it simply checks that
     * the given value is already a valid date object or null. The picker calls this method on all
     * of its inputs that accept dates. It is therefore possible to support passing values from your
     * backend directly to these inputs by overriding this method to also deserialize the format
     * used by your backend.
     */
    deserialize(value: unknown): T | null {
        if (value == null || (this.isDateInstance(value) && this.isValid(value as T))) {
            return value as T | null;
        }
        return this.invalid();
    }

    /** Returns the given value if it is a valid date of this adapter, null otherwise. */
    getValidDateOrNull(obj: unknown): T | null {
        return this.isDateInstance(obj) && this.isValid(obj as T) ? (obj as T) : null;
    }

    /** Sets the locale used for all dates. */
    setLocale(locale: string): void {
        this.locale = locale;
        this._localeChanges.next(locale);
    }

    /** Get the locale used for all dates. */
    getLocale(): string {
        return this.locale;
    }

    /** Clamp the given date between min and max dates. */
    clampDate(date: T, min?: T | null, max?: T | null): T {
        if (min && this.compare(date, min) < 0) {
            return min;
        }
        if (max && this.compare(date, max) > 0) {
            return max;
        }
        return date;
    }
}

/**
 * Injects the adapter of the dates. Without one, the error tells how to provide it.
 * @docs-private
 */
export function injectDateTimeAdapter<T>(): DateTimeAdapter<T> {
    const adapter = inject<DateTimeAdapter<T>>(DateTimeAdapter, { optional: true });
    if (!adapter) {
        throw Error(
            'OwlDateTimePicker: No provider found for DateTimeAdapter. Add provideOwlNativeDateTime(), ' +
                'provideOwlUnixTimestampDateTime() or a custom adapter to the providers of the application.'
        );
    }
    return adapter;
}
