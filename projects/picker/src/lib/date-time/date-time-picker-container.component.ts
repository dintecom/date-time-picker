import {
    afterNextRender,
    AfterViewInit,
    AnimationCallbackEvent,
    Component,
    ElementRef,
    inject,
    OnDestroy,
    OnInit,
    signal,
    viewChild
} from '@angular/core';
import { CdkTrapFocus } from '@angular/cdk/a11y';
import { Subject } from 'rxjs';
import { injectDateTimeAdapter } from './adapter/date-time-adapter.class';
import { OwlCalendarComponent } from './calendar.component';
import { OwlDateTimeIntl } from './date-time-picker-intl.service';
import { OwlDateTime } from './date-time.class';
import { OwlTimerComponent } from './timer.component';

/**
 * The content of a picker: the calendar, the timer, the range info and the buttons.
 * owl-date-time shows it in a popup or a dialog, owl-date-time-inline in its own template.
 */
@Component({
    selector: 'owl-date-time-container',
    exportAs: 'owlDateTimeContainer',
    templateUrl: './date-time-picker-container.component.html',
    host: {
        class: 'owl-dt-container',
        '[class.owl-dt-popup-container]': "picker.pickerMode() === 'popup'",
        '[class.owl-dt-dialog-container]': "picker.pickerMode() === 'dialog'",
        '[class.owl-dt-inline-container]': "picker.pickerMode() === 'inline'",
        '[class.owl-dt-container-disabled]': 'picker.isDisabled()',
        '[attr.id]': 'picker.id',
        '(animate.enter)': 'onAnimateEnter($event)'
    },
    imports: [CdkTrapFocus, OwlCalendarComponent, OwlTimerComponent]
})
export class OwlDateTimeContainerComponent<T> implements OnInit, AfterViewInit, OnDestroy {
    private readonly elmRef = inject<ElementRef<HTMLElement>>(ElementRef);
    private readonly dateTimeAdapter = injectDateTimeAdapter<T>();
    protected readonly pickerIntl = inject(OwlDateTimeIntl);

    /** The picker the container is the content of: owl-date-time or owl-date-time-inline */
    protected readonly picker = inject<OwlDateTime<T>>(OwlDateTime);

    private readonly calendar = viewChild(OwlCalendarComponent);
    private readonly timer = viewChild(OwlTimerComponent);

    /** The end of the range that the calendar and the timer change: 0 is 'from', 1 is 'to' */
    readonly activeSelectedIndex = signal(0);

    private readonly _pickerMoment = signal<T | null>(null);

    /**
     * The picker moment: the date the calendar shows the period of and the timer shows the time of,
     * the one the keyboard navigation moves.
     */
    readonly pickerMoment = this._pickerMoment.asReadonly();

    /** The times of the range ends, a new day of an end keeps the time of the end */
    private retainStartTime: T | null = null;
    private retainEndTime: T | null = null;

    private readonly hidePicker$ = new Subject<void>();
    private readonly confirmSelected$ = new Subject<void>();
    private readonly beforePickerOpened$ = new Subject<void>();
    private readonly pickerOpened$ = new Subject<void>();

    /** Emits when the picker is to close without confirming the selection */
    readonly hidePickerStream = this.hidePicker$.asObservable();

    /** Emits when the selection is confirmed */
    readonly confirmSelectedStream = this.confirmSelected$.asObservable();

    /** Emits when the enter animation starts: at once when the animations are disabled */
    readonly beforePickerOpenedStream = this.beforePickerOpened$.asObservable();

    /** Emits when the enter animation is done: at once when the animations are disabled */
    readonly pickerOpenedStream = this.pickerOpened$.asObservable();

    /** Whether Angular has run the enter animation: it does not when the animations are disabled */
    private animated = false;

    protected get fromFormattedValue(): string {
        return this.formatValue(this.picker.selecteds()[0]);
    }

    protected get toFormattedValue(): string {
        return this.formatValue(this.picker.selecteds()[1]);
    }

    /**
     * The Cancel and Set buttons are shown in the dialog,
     * and in the popup unless it has the calendar only: a click on a date confirms it there.
     */
    protected get showControlButtons(): boolean {
        const pickerMode = this.picker.pickerMode();
        return pickerMode === 'dialog' || (pickerMode !== 'inline' && this.picker.pickerType() !== 'calendar');
    }

    constructor() {
        // Angular runs the enter animation in the first render, before its read phase.
        // When it has not run by then, the animations are disabled: the picker is open at once.
        afterNextRender({
            read: () => {
                if (!this.animated) {
                    this.beforePickerOpened$.next();
                    this.pickerOpened$.next();
                }
            }
        });
    }

    ngOnInit(): void {
        if (this.picker.selectMode() === 'range') {
            const [from, to] = this.picker.selecteds();
            this.retainStartTime = from ? this.dateTimeAdapter.clone(from) : null;
            this.retainEndTime = to ? this.dateTimeAdapter.clone(to) : null;
        }

        this.setPickerMoment(this.picker.startDate() || this.dateTimeAdapter.now());
        this.activeSelectedIndex.set(this.picker.selectMode() === 'rangeTo' ? 1 : 0);
    }

    ngAfterViewInit(): void {
        this.focusPicker();
    }

    ngOnDestroy(): void {
        // The enter animation ends in a promise. When the container is destroyed before it ends,
        // the completed streams ignore the late event: the picker is not told that it is open.
        this.beforePickerOpened$.complete();
        this.pickerOpened$.complete();
        this.hidePicker$.complete();
        this.confirmSelected$.complete();
    }

    /** Sets the picker moment, clamped between the min and the max. A missing date does not change it. */
    setPickerMoment(value: T | null | undefined): void {
        if (value) {
            this._pickerMoment.set(
                this.dateTimeAdapter.clampDate(value, this.picker.minDateTime(), this.picker.maxDateTime())
            );
        }
    }

    /**
     * Plays the leave animation of the popup and of the dialog, resolves when it is done.
     * The picker plays it before it removes the container: the overlay goes away with the container at once.
     * Null when there is no leave animation: the animations are disabled, the container has not entered yet,
     * or its duration is 0.
     */
    animateLeave(): Promise<void> | null {
        const element = this.elmRef.nativeElement;
        if (!this.animated || !element.isConnected || typeof element.animate !== 'function') {
            return null;
        }
        const duration = this.parseCssVariableDuration(element, '--container-leave-animation-duration');
        if (duration === 0) {
            return null;
        }
        return element
            .animate([{ opacity: 1 }, { opacity: 0 }], {
                duration: duration ?? 100,
                easing: 'linear',
                fill: 'forwards'
            })
            .finished.then(
                () => undefined,
                () => undefined
            );
    }

    /** A date is selected in the calendar */
    protected dateSelected(date: T): void {
        if (this.picker.isInSingleMode) {
            const result = this.dateSelectedInSingleMode(date);
            if (result) {
                this.setPickerMoment(result);
                this.picker.select(result);
            } else if (this.picker.pickerType() === 'calendar') {
                // The selected day is clicked again: the calendar picker closes
                this.hidePicker$.next();
            }
            return;
        }

        const result = this.dateSelectedInRangeMode(date);
        if (result) {
            this.setPickerMoment(result[this.activeSelectedIndex()]);
            this.picker.select(result);
        }
    }

    /** A time is selected in the timer */
    protected timeSelected(time: T): void {
        this.setPickerMoment(this.dateTimeAdapter.clone(time));
        const moment = this.pickerMoment();

        if (!moment || !this.picker.dateTimeChecker(moment)) {
            return;
        }

        if (this.picker.isInSingleMode) {
            this.picker.select(moment);
            return;
        }

        const selecteds = [...this.picker.selecteds()];
        if (!this.picker.lazyValidation() && this.isRangeInverted(selecteds)) {
            // 'from' is after 'to', or 'to' is before 'from': both become the same
            selecteds[0] = moment;
            selecteds[1] = moment;
        } else {
            selecteds[this.activeSelectedIndex()] = moment;
        }

        if (selecteds[0]) {
            this.retainStartTime = this.dateTimeAdapter.clone(selecteds[0]);
        }
        if (selecteds[1]) {
            this.retainEndTime = this.dateTimeAdapter.clone(selecteds[1]);
        }
        this.picker.select(selecteds);
    }

    protected onCancelClicked(): void {
        this.hidePicker$.next();
    }

    protected onSetClicked(): void {
        this.checkInvertedRange();

        if (this.picker.dateTimeChecker(this.pickerMoment())) {
            this.confirmSelected$.next();
        } else {
            this.hidePicker$.next();
        }
    }

    protected handleClickOnInfoGroup(event: Event, index: number): void {
        this.setActiveSelectedIndex(index);
        event.preventDefault();
        event.stopPropagation();
    }

    /** The arrow keys move between the 'from' and the 'to' of the range info, the space activates one */
    protected handleKeydownOnInfoGroup(event: KeyboardEvent, next: HTMLElement, index: number): void {
        switch (event.key) {
            case 'ArrowDown':
            case 'ArrowRight':
            case 'ArrowUp':
            case 'ArrowLeft':
                next.focus();
                this.setActiveSelectedIndex(index === 0 ? 1 : 0);
                break;

            case ' ':
                this.setActiveSelectedIndex(index);
                break;

            default:
                return;
        }
        event.preventDefault();
        event.stopPropagation();
    }

    protected onAnimateEnter(event: AnimationCallbackEvent): void {
        this.animated = true;
        this.beforePickerOpened$.next();
        const done = () => {
            this.pickerOpened$.next();
            event.animationComplete();
        };

        const duration = this.parseCssVariableDuration(event.target, '--container-enter-animation-duration');
        if (duration === 0) {
            done();
            return;
        }
        event.target
            .animate(
                [
                    { opacity: 0, transform: 'scaleY(0)' },
                    { opacity: 1, transform: 'scaleY(1)' }
                ],
                {
                    duration: duration ?? 400,
                    easing: 'cubic-bezier(0.25, 0.8, 0.25, 1)',
                    fill: 'forwards'
                }
            )
            .finished.then(done);
    }

    private formatValue(value: T | null | undefined): string {
        return value ? this.dateTimeAdapter.format(value, this.picker.formatString()) : '';
    }

    private setActiveSelectedIndex(index: number): void {
        if (this.picker.selectMode() !== 'range' || this.activeSelectedIndex() === index) {
            return;
        }

        this.activeSelectedIndex.set(index);
        const selected = this.picker.selecteds()[index];
        if (selected) {
            this.setPickerMoment(this.dateTimeAdapter.clone(selected));
        }
        this.checkInvertedRange();
    }

    /** The date to select in the single mode, null when the selected day is clicked again */
    private dateSelectedInSingleMode(date: T): T | null {
        return this.dateTimeAdapter.isSameDay(date, this.picker.selected())
            ? null
            : this.updateAndCheckCalendarDate(date);
    }

    /** The dates to select in the range modes, null when the date is not selectable */
    private dateSelectedInRangeMode(date: T): (T | null)[] | null {
        const result = this.updateAndCheckCalendarDate(date);
        if (!result) {
            return null;
        }

        let [from, to] = this.picker.selecteds();
        switch (this.picker.selectMode()) {
            case 'range':
                if (from && !to && (this.dateTimeAdapter.differenceInCalendarDays(result, from) ?? -1) >= 0) {
                    // The day of 'from' or a day after it: it is the 'to'
                    to = this.withTimeOf(result, this.retainEndTime ?? this.picker.endDate());
                    this.activeSelectedIndex.set(1);
                } else {
                    // Otherwise a new range starts
                    from = this.withTimeOf(result, this.retainStartTime ?? this.picker.startDate());
                    to = null;
                    this.activeSelectedIndex.set(0);
                }
                break;

            case 'rangeFrom':
                from = result;
                if (to && this.dateTimeAdapter.compare(from, to) > 0) {
                    to = null;
                }
                break;

            case 'rangeTo':
                to = result;
                if (from && this.dateTimeAdapter.compare(from, to) > 0) {
                    from = null;
                }
                break;
        }

        return [from ?? null, to ?? null];
    }

    /** The day of the date with the time of another date, the date itself when there is no other one */
    private withTimeOf(date: T, time: T | null): T {
        return time
            ? this.dateTimeAdapter.createDate(
                  this.dateTimeAdapter.getYear(date),
                  this.dateTimeAdapter.getMonth(date),
                  this.dateTimeAdapter.getDate(date),
                  this.dateTimeAdapter.getHours(time),
                  this.dateTimeAdapter.getMinutes(time),
                  this.dateTimeAdapter.getSeconds(time)
              )
            : date;
    }

    /**
     * The date time of a day of the calendar, null when it is not selectable.
     * A day of the calendar has no time: with the timer shown, it takes the time of the picker moment.
     */
    private updateAndCheckCalendarDate(date: T): T | null {
        const result =
            this.picker.pickerType() === 'both'
                ? this.dateTimeAdapter.clampDate(
                      this.withTimeOf(date, this.pickerMoment()),
                      this.picker.minDateTime(),
                      this.picker.maxDateTime()
                  )
                : this.dateTimeAdapter.clone(date);

        return this.picker.dateTimeChecker(result) ? result : null;
    }

    /** Whether the picker moment of the active end is after 'to', or before 'from' */
    private isRangeInverted(selecteds: (T | null)[]): boolean {
        const moment = this.pickerMoment();
        const [from, to] = selecteds;
        if (!moment) {
            return false;
        }
        return this.activeSelectedIndex() === 0
            ? !!to && this.dateTimeAdapter.compare(moment, to) > 0
            : !!from && this.dateTimeAdapter.compare(moment, from) < 0;
    }

    /** With lazyValidation, sets both the 'from' and the 'to' to the picker moment when the range is inverted */
    private checkInvertedRange(): void {
        if (!this.picker.lazyValidation() || !this.picker.isInRangeMode) {
            return;
        }

        if (this.isRangeInverted(this.picker.selecteds())) {
            const moment = this.pickerMoment();
            this.picker.select([moment, moment]);
        }
    }

    /** The popup and the dialog take the focus: to the active date, or to the timer when there is no calendar */
    private focusPicker(): void {
        if (this.picker.pickerMode() === 'inline') {
            return;
        }

        const calendar = this.calendar();
        if (calendar) {
            calendar.focusActiveCell();
        } else {
            this.timer()?.focus();
        }
    }

    /** The duration in milliseconds of a CSS variable, undefined when it is not set */
    private parseCssVariableDuration(element: Element, cssVariableName: string): number | undefined {
        const text = getComputedStyle(element).getPropertyValue(cssVariableName).trim();
        if (!text) {
            return undefined;
        }

        const value = parseFloat(text);
        if (isNaN(value)) {
            return undefined;
        }
        return text.endsWith('s') && !text.endsWith('ms') ? value * 1000 : value;
    }
}
