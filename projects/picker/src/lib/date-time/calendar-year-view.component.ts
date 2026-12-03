import {
    Component,
    computed,
    input,
    output,
    viewChild
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
    CalendarCell,
    OwlCalendarBodyComponent
} from './calendar-body.component';
import { injectDateTimeAdapter } from './adapter/date-time-adapter.class';
import { injectDateTimeFormats } from './adapter/date-time-format.class';
import { dateInput, SelectMode } from './date-time.class';

const MONTHS_PER_YEAR = 12;
const MONTHS_PER_ROW = 3;

@Component({
    selector: 'owl-date-time-year-view',
    exportAs: 'owlYearView',
    templateUrl: './calendar-year-view.component.html',
    host: {
        class: 'owl-dt-calendar-view'
    },
    imports: [OwlCalendarBodyComponent]
})
export class OwlYearViewComponent<T> {
    private readonly dateTimeAdapter = injectDateTimeAdapter<T>();
    private readonly toDate = dateInput(this.dateTimeAdapter);
    private readonly dateTimeFormats = injectDateTimeFormats();
    private readonly locale = toSignal(this.dateTimeAdapter.localeChanges, {
        initialValue: this.dateTimeAdapter.getLocale()
    });

    /** The select mode of the picker */
    readonly selectMode = input<SelectMode>('single');

    /** The currently selected date. */
    readonly selected = input<T | null, unknown>(null, { transform: this.toDate });

    /** The selected dates in the range modes */
    readonly selecteds = input<(T | null)[], unknown[] | null | undefined>([], {
        transform: values => (values ?? []).map(value => this.toDate(value))
    });

    /** The date the view shows the year of and the active cell for */
    readonly pickerMoment = input<T, unknown>(this.dateTimeAdapter.now(), {
        transform: value => this.toDate(value) ?? this.dateTimeAdapter.now()
    });

    /** A function used to filter which dates are selectable */
    readonly dateFilter = input<((date: T) => boolean) | null | undefined>(null);

    /** The minimum selectable date. */
    readonly minDate = input<T | null, unknown>(null, { transform: this.toDate });

    /** The maximum selectable date. */
    readonly maxDate = input<T | null, unknown>(null, { transform: this.toDate });

    /** Emits the picker moment in the selected month */
    readonly selectedChange = output<T>();

    /** Emits the selected month. This doesn't imply a change on the selected date */
    readonly monthSelected = output<T>();

    /** Emits when any date is activated. */
    readonly pickerMomentChange = output<T>();

    /** Emits when use keyboard enter to select a calendar cell */
    readonly keyboardEnter = output<void>();

    /** The body of calendar table */
    readonly calendarBodyElm = viewChild.required(OwlCalendarBodyComponent);

    /** The year the view shows */
    private readonly year = computed(() => this.dateTimeAdapter.getYear(this.pickerMoment()));

    readonly months = computed(() => {
        // The names and the labels of the cells follow the locale
        this.locale();
        const year = this.year();
        const monthNames = this.dateTimeAdapter.getMonthNames('short');

        const months: CalendarCell[][] = [];
        for (let i = 0; i < MONTHS_PER_YEAR / MONTHS_PER_ROW; i++) {
            const row: CalendarCell[] = [];
            for (let j = 0; j < MONTHS_PER_ROW; j++) {
                const month = j + i * MONTHS_PER_ROW;
                row.push(this.createMonthCell(year, month, monthNames[month]));
            }
            months.push(row);
        }
        return months;
    });

    readonly activeCell = computed(() => this.dateTimeAdapter.getMonth(this.pickerMoment()));

    readonly todayMonth = computed(() => this.getMonthInCurrentYear(this.dateTimeAdapter.now(), this.year()));

    /**
     * The months of the selected dates in the year.
     * In single mode, it has only one value which represent the month the selected date in
     * In range mode, it would has two values, one for the month the fromValue in and the other for the month the toValue in
     */
    readonly selectedMonths = computed<(number | null)[]>(() => {
        const year = this.year();
        if (this.selectMode() === 'single') {
            const selected = this.selected();
            return selected ? [this.getMonthInCurrentYear(selected, year)] : [];
        }
        const selecteds = this.selecteds();
        return [
            this.getMonthInCurrentYear(selecteds[0], year),
            this.getMonthInCurrentYear(selecteds[1], year)
        ];
    });

    selectCalendarCell(cell: CalendarCell): void {
        this.selectMonth(cell.value);
    }

    private selectMonth(month: number): void {
        const moment = this.pickerMoment();
        const year = this.dateTimeAdapter.getYear(moment);
        const firstDateOfMonth = this.dateTimeAdapter.createDate(year, month, 1);

        this.monthSelected.emit(firstDateOfMonth);

        const daysInMonth = this.dateTimeAdapter.getNumDaysInMonth(firstDateOfMonth);
        const result = this.dateTimeAdapter.createDate(
            year,
            month,
            Math.min(daysInMonth, this.dateTimeAdapter.getDate(moment)),
            this.dateTimeAdapter.getHours(moment),
            this.dateTimeAdapter.getMinutes(moment),
            this.dateTimeAdapter.getSeconds(moment)
        );

        this.selectedChange.emit(result);
    }

    handleCalendarKeydown(event: KeyboardEvent): void {
        const adapter = this.dateTimeAdapter;
        const moment = this.pickerMoment();
        let next: T | undefined;
        switch (event.key) {
            // minus 1 month
            case 'ArrowLeft':
                next = adapter.addCalendarMonths(moment, -1);
                break;

            // add 1 month
            case 'ArrowRight':
                next = adapter.addCalendarMonths(moment, 1);
                break;

            // minus 3 months
            case 'ArrowUp':
                next = adapter.addCalendarMonths(moment, -3);
                break;

            // add 3 months
            case 'ArrowDown':
                next = adapter.addCalendarMonths(moment, 3);
                break;

            // move to first month of current year
            case 'Home':
                next = adapter.addCalendarMonths(moment, -adapter.getMonth(moment));
                break;

            // move to last month of current year
            case 'End':
                next = adapter.addCalendarMonths(moment, 11 - adapter.getMonth(moment));
                break;

            // minus 1 year (or 10 year)
            case 'PageUp':
                next = adapter.addCalendarYears(moment, event.altKey ? -10 : -1);
                break;

            // add 1 year (or 10 year)
            case 'PageDown':
                next = adapter.addCalendarYears(moment, event.altKey ? 10 : 1);
                break;

            // Select current month
            case 'Enter':
                this.selectMonth(adapter.getMonth(moment));
                this.keyboardEnter.emit();
                break;
            default:
                return;
        }

        if (next) {
            this.pickerMomentChange.emit(next);
        }
        this.focusActiveCell();
        event.preventDefault();
    }

    private createMonthCell(year: number, month: number, monthName: string): CalendarCell {
        const startDateOfMonth = this.dateTimeAdapter.createDate(year, month, 1);
        const ariaLabel = this.dateTimeAdapter.format(
            startDateOfMonth,
            this.dateTimeFormats.monthYearA11yLabel
        );
        const cellClass = 'owl-dt-month-' + month;
        return new CalendarCell(
            month,
            monthName,
            ariaLabel,
            this.isMonthEnabled(year, month),
            false,
            cellClass
        );
    }

    private isMonthEnabled(year: number, month: number): boolean {
        const dateFilter = this.dateFilter();
        const minDate = this.minDate();
        const maxDate = this.maxDate();

        // If any date in the month is selectable,
        // we count the month as enable
        for (
            let date = this.dateTimeAdapter.createDate(year, month, 1);
            this.dateTimeAdapter.getMonth(date) === month;
            date = this.dateTimeAdapter.addCalendarDays(date, 1)
        ) {
            if (
                !!date &&
                (!dateFilter || dateFilter(date)) &&
                (!minDate || this.dateTimeAdapter.compare(date, minDate) >= 0) &&
                (!maxDate || this.dateTimeAdapter.compare(date, maxDate) <= 0)
            ) {
                return true;
            }
        }

        return false;
    }

    /**
     * Gets the month in the given year that the given Date falls on.
     * Returns -1 for a date of a year before it, 12 for a year after it, null for no date.
     */
    private getMonthInCurrentYear(value: T | null, year: number): number | null {
        const date = this.toDate(value);
        if (!date) {
            return null;
        }

        const dateYear = this.dateTimeAdapter.getYear(date);
        if (dateYear < year) {
            return -1;
        } else if (dateYear > year) {
            return 12;
        } else {
            return this.dateTimeAdapter.getMonth(date);
        }
    }

    private focusActiveCell() {
        this.calendarBodyElm().focusActiveCell();
    }
}
