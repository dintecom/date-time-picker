
/**
 * Creates a date with the given year, month, date, hour, minute and second. Does not allow over/under-flow of the
 * month and date.
 */
export function createDate(
    year: number,
    month: number,
    date: number,
    hours = 0,
    minutes = 0,
    seconds = 0
): Date {
    if (month < 0 || month > 11) {
        throw Error(
            `Invalid month index "${month}". Month index has to be between 0 and 11.`
        );
    }

    if (date < 1) {
        throw Error(
            `Invalid date "${date}". Date has to be greater than 0.`
        );
    }

    if (hours < 0 || hours > 23) {
        throw Error(
            `Invalid hours "${hours}". Hours has to be between 0 and 23.`
        );
    }

    if (minutes < 0 || minutes > 59) {
        throw Error(
            `Invalid minutes "${minutes}". Minutes has to between 0 and 59.`
        );
    }

    if (seconds < 0 || seconds > 59) {
        throw Error(
            `Invalid seconds "${seconds}". Seconds has to be between 0 and 59.`
        );
    }

    const result = createDateWithOverflow(
        year,
        month,
        date,
        hours,
        minutes,
        seconds
    );

    // Check that the date wasn't above the upper bound for the month, causing the month to overflow
    // For example, createDate(2017, 1, 31) would try to create a date 2017/02/31 which is invalid
    if (result.getMonth() !== month) {
        throw Error(
            `Invalid date "${date}" for month with index "${month}".`
        );
    }

    return result;
}

/** Gets the number of days in the month of the given date. */
export function getNumDaysInMonth(date: Date): number {
    const lastDateOfMonth = createDateWithOverflow(
        date.getFullYear(),
        date.getMonth() + 1,
        0
    );

    return lastDateOfMonth.getDate();
}

/** Creates a date but allows the month and date to overflow. */
function createDateWithOverflow(
    year: number,
    month: number,
    date: number,
    hours = 0,
    minutes = 0,
    seconds = 0
): Date {
    const result = new Date(year, month, date, hours, minutes, seconds);

    if (year >= 0 && year < 100) {
        result.setFullYear(result.getFullYear() - 1900);
    }
    return result;
}

/** The parts of an Intl format that parseIntlFormat reads from the text. */
type IntlField =
    | 'year'
    | 'month'
    | 'day'
    | 'hour'
    | 'minute'
    | 'second'
    | 'dayPeriod';

/**
 * Parses the text that the formatter writes,
 * e.g. `13.02.2026, 13:05` for `ru-RU` and the full input format.
 * The text is read by the same formatter that displays the date,
 * so the day and the month are never swapped, unlike with Date.parse.
 * Returns null if the text does not match the format or is not a real date (31.02.2026).
 * - The year needs all its digits: 4, or 2 for a 2-digit year format.
 * - Whitespace in the format matches any whitespace,
 *   since Intl puts non-breaking spaces where the user types plain ones.
 * - Digits may be the locale's own or the Latin ones.
 * - The fields that the format lacks start their period if they are smaller than the typed ones:
 *   the month and the day are 1, the time is 0 (`9/2026` is September 1, 00:00).
 *   The ones larger than the typed ones come from `base`: the date of a time format, the year of a day and month format.
 * - Only the Gregorian calendar is supported, any text is rejected for the other ones.
 * @param dtf the formatter the adapter displays the date with, it must be in the UTC time zone
 */
export function parseIntlFormat(
    value: string,
    dtf: Intl.DateTimeFormat,
    base: Date = new Date()
): Date | null {
    const {
        locale,
        calendar,
        numberingSystem,
        hourCycle
    } = dtf.resolvedOptions();
    if (calendar !== 'gregory') {
        return null;
    }

    // Without the directionality characters, they are not typed and the adapters strip them
    const clean = (text: string) =>
        toLatinDigits(
            text.replace(/[\u200e\u200f\u061c]/g, ''),
            locale,
            numberingSystem
        );
    const toPattern = (text: string) =>
        clean(text)
            .replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')
            .replace(/\s+/g, '\\s+');
    const toAlternatives = (texts: string[]) =>
        [...texts]
            .sort((a, b) => b.length - a.length)
            .map(toPattern)
            .join('|');
    // The form to compare the names in: month names and AM/PM
    const toKey = (text: string) =>
        clean(text)
            .replace(/\s+/g, ' ')
            .trim()
            .toLocaleLowerCase(locale);
    // The formatter is in UTC, so it writes the fields of the UTC date as they are
    const partsAt = (month: number, hour: number) =>
        dtf.formatToParts(new Date(Date.UTC(2017, month, 1, hour)));
    const nameAt = (type: IntlField, month: number, hour: number) =>
        partsAt(month, hour).find(part => part.type === type)?.value ?? '';

    const fields: IntlField[] = [];
    let twoDigitYear = false;
    let monthNames: string[] | null = null;
    let dayPeriods: string[] = [];
    let pattern = '';
    for (const part of partsAt(0, 0)) {
        let field: string;
        switch (part.type) {
            case 'year':
                twoDigitYear = clean(part.value).length === 2;
                field = twoDigitYear ? '[0-9]{2}' : '[0-9]{4}';
                break;
            case 'month':
                if (/^[0-9]+$/.test(clean(part.value))) {
                    field = '0?[1-9]|1[0-2]';
                } else {
                    const names = Array.from({ length: 12 }, (_, month) =>
                        nameAt('month', month, 0)
                    );
                    monthNames = names.map(toKey);
                    field = toAlternatives(names);
                }
                break;
            case 'day':
                field = '0?[1-9]|[12][0-9]|3[01]';
                break;
            case 'hour':
                field =
                    hourCycle === 'h12'
                        ? '0?[1-9]|1[0-2]'
                        : hourCycle === 'h11'
                            ? '0?[0-9]|1[01]'
                            : hourCycle === 'h24'
                                ? '0?[1-9]|1[0-9]|2[0-4]'
                                : '[01]?[0-9]|2[0-3]';
                break;
            case 'minute':
            case 'second':
                field = '[0-5]?[0-9]';
                break;
            case 'dayPeriod': {
                const names = [nameAt('dayPeriod', 0, 1), nameAt('dayPeriod', 0, 13)];
                dayPeriods = names.map(toKey);
                // AM and PM can be shortened to A and P
                const short = dayPeriods.join() === 'am,pm' ? ['a', 'p'] : [];
                field = toAlternatives([...names, ...short]);
                break;
            }
            case 'literal':
                pattern += toPattern(part.value);
                continue;
            default:
                // Weekday, era, time zone name: any text, it is not read
                pattern += '.+?';
                continue;
        }
        fields.push(part.type);
        pattern += `(${field})`;
    }

    const match = new RegExp(`^${pattern}$`, 'i').exec(clean(value).trim());
    if (!match) {
        return null;
    }

    const textOf = (field: IntlField): string | undefined => {
        const index = fields.indexOf(field);
        return index < 0 ? undefined : match[index + 1];
    };
    const numberOf = (field: IntlField, missing: number): number => {
        const text = textOf(field);
        return text === undefined ? missing : Number(text);
    };

    let year = numberOf('year', base.getFullYear());
    if (twoDigitYear) {
        // The century that puts the year closest to the base one
        year += Math.round((base.getFullYear() - year) / 100) * 100;
    }

    // A missing field smaller than the typed ones starts its period: 9/2026 is September 1.
    // A missing field larger than them comes from the base date: the timer keeps the date of the value.
    const hasTime = fields.some(field => field === 'hour' || field === 'minute' || field === 'second');
    const hasDay = hasTime || fields.includes('day');

    const monthText = textOf('month');
    const month =
        monthText === undefined
            ? hasDay ? base.getMonth() : 0
            : monthNames
                ? monthNames.indexOf(toKey(monthText))
                : Number(monthText) - 1;

    let hours = numberOf('hour', 0);
    const dayPeriod = textOf('dayPeriod');
    if (dayPeriod !== undefined && (hourCycle === 'h12' || hourCycle === 'h11')) {
        const period = toKey(dayPeriod);
        const isPm =
            period === dayPeriods[1] ||
            (period !== dayPeriods[0] && period.startsWith('p'));
        hours = (hours % 12) + (isPm ? 12 : 0);
    } else if (hourCycle === 'h24') {
        hours = hours % 24;
    }

    try {
        return createDate(
            year,
            month,
            numberOf('day', hasTime ? base.getDate() : 1),
            hours,
            numberOf('minute', 0),
            numberOf('second', 0)
        );
    } catch {
        return null;
    }
}

/** Replaces the digits of the numbering system with the Latin ones, e.g. `٢٠٢٦` with `2026`. */
function toLatinDigits(
    text: string,
    locale: string,
    numberingSystem: string
): string {
    if (numberingSystem === 'latn') {
        return text;
    }

    const digits = Array.from(
        new Intl.NumberFormat(locale, {
            numberingSystem,
            useGrouping: false
        }).format(9876543210)
    ).reverse();
    if (digits.length !== 10) {
        return text;
    }

    return Array.from(text, char => {
        const digit = digits.indexOf(char);
        return digit < 0 ? char : String(digit);
    }).join('');
}

/** The week info of Intl.Locale: the browsers have it, the ES2022 lib of TypeScript does not */
type LocaleWithWeekInfo = Intl.Locale & { getWeekInfo(): { firstDay: number } };

/**
 * The first day of the week of the locale, from the week info of Intl: 0 is Sunday, 6 is Saturday.
 * Sunday for a text that is not a locale.
 */
export function getFirstDayOfWeek(locale: string): number {
    try {
        const { firstDay } = (new Intl.Locale(locale) as LocaleWithWeekInfo).getWeekInfo();
        // Intl counts the days from 1 (Monday) to 7 (Sunday)
        return firstDay % 7;
    } catch {
        return 0;
    }
}

/** The ISO 8601 week number of the date: the week with the first Thursday of the year is the week 1 */
export function getIsoWeek(year: number, month: number, date: number): number {
    const thursday = new Date(Date.UTC(year, month, date));
    // The Thursday of the week of the date, Sunday is the day 7 of the week
    thursday.setUTCDate(thursday.getUTCDate() + 4 - (thursday.getUTCDay() || 7));
    const yearStart = Date.UTC(thursday.getUTCFullYear(), 0, 1);
    return Math.ceil(((thursday.getTime() - yearStart) / 86_400_000 + 1) / 7);
}
