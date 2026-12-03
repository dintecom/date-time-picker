import {
    Component,
    createEnvironmentInjector,
    EnvironmentInjector,
    inject,
    Provider,
    Type
} from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import {
    BlockScrollStrategy,
    NoopScrollStrategy,
    Overlay,
    ScrollStrategy
} from '@angular/cdk/overlay';
import { OwlDateTimeInputDirective } from './date-time-picker-input.directive';
import { OwlDateTimeComponent } from './date-time-picker.component';
import { OwlDateTimeInlineComponent } from './date-time-inline.component';
import { OwlCalendarComponent } from './calendar.component';
import { OwlTimerComponent } from './timer.component';
import { OwlTimerBoxComponent } from './timer-box.component';
import { OwlHourInputComponent } from './hour-input.component';
import { OwlMonthViewComponent } from './calendar-month-view.component';
import { OwlDateTimeTriggerDirective } from './date-time-picker-trigger.directive';
import { provideOwlNativeDateTime } from './adapter/provide-native-date-time';
import {
    defaultOwlDateTimeOptions,
    OWL_DATE_TIME_OPTIONS,
    OwlDateTimeOptions,
    provideOwlDateTime
} from './options';

const TEMPLATE = `<input [owlDateTime]="d"><owl-date-time #d></owl-date-time>`;
const IMPORTS = [OwlDateTimeInputDirective, OwlDateTimeComponent];

@Component({ template: TEMPLATE, imports: IMPORTS })
class PlainComponent {}

@Component({
    template: TEMPLATE,
    imports: IMPORTS,
    providers: [provideOwlDateTime({ wrapTimer: true, multiYear: { yearRows: 5 } })]
})
class PageOptionsComponent {}

@Component({
    template: `
        <input [owlDateTime]="d" [strictFormat]="false" [rangeSeparator]="'~'">
        <owl-date-time [wrapTimer]="false" [stepMinute]="5" [scrollStrategy]="strategy" #d></owl-date-time>
    `,
    imports: IMPORTS,
    providers: [provideOwlDateTime({ wrapTimer: true, stepMinute: 15 })]
})
class InputsComponent {
    readonly strategy: ScrollStrategy = inject(Overlay).scrollStrategies.noop();
}

@Component({
    template: TEMPLATE,
    imports: IMPORTS,
    providers: [
        provideOwlDateTime({
            scrollStrategy: () => inject(Overlay).scrollStrategies.noop()
        })
    ]
})
class PageScrollStrategyComponent {}

@Component({
    template: `
        <owl-date-time-inline></owl-date-time-inline>
        <owl-date-time-calendar></owl-date-time-calendar>
        <owl-date-time-month-view></owl-date-time-month-view>
        <owl-date-time-timer></owl-date-time-timer>
        <owl-date-time-timer-box [min]="0" [max]="59"></owl-date-time-timer-box>
        <owl-hour-input></owl-hour-input>
        <button [owlDateTimeTrigger]="d">Open</button>
        <input [owlDateTime]="d"><owl-date-time #d></owl-date-time>
    `,
    imports: [
        ...IMPORTS,
        OwlDateTimeInlineComponent,
        OwlCalendarComponent,
        OwlMonthViewComponent,
        OwlTimerComponent,
        OwlTimerBoxComponent,
        OwlHourInputComponent,
        OwlDateTimeTriggerDirective
    ]
})
class AllComponentsComponent {}

describe('provideOwlDateTime', () => {
    function createComponent<C>(
        component: Type<C>,
        providers: Provider[] = []
    ): ComponentFixture<C> {
        TestBed.configureTestingModule({
            imports: [component],
            providers: [
                provideOwlNativeDateTime(),
                ...providers
            ]
        });
        const fixture = TestBed.createComponent(component);
        fixture.detectChanges();
        return fixture;
    }

    function get<D>(fixture: ComponentFixture<unknown>, type: Type<D>): D {
        const element = fixture.debugElement.query(By.directive(type));
        return element.injector.get(type);
    }

    function getInput(fixture: ComponentFixture<unknown>): OwlDateTimeInputDirective<Date> {
        return get(fixture, OwlDateTimeInputDirective) as OwlDateTimeInputDirective<Date>;
    }

    function getPicker(fixture: ComponentFixture<unknown>): OwlDateTimeComponent<Date> {
        return get(fixture, OwlDateTimeComponent) as OwlDateTimeComponent<Date>;
    }

    /** The options as the content of the picker gets them */
    function getOptions(fixture: ComponentFixture<unknown>): OwlDateTimeOptions {
        return fixture.debugElement
            .query(By.directive(OwlDateTimeComponent))
            .injector.get(OWL_DATE_TIME_OPTIONS);
    }

    /** The scroll strategy the popup of the picker is created with */
    function openPopup(fixture: ComponentFixture<unknown>): ScrollStrategy | undefined {
        getPicker(fixture).open();
        fixture.detectChanges();
        return getPicker(fixture)['popupRef']!.getConfig().scrollStrategy;
    }

    describe('without any options', () => {
        it('should have the default options with no providers of the library', () => {
            const fixture = createComponent(PlainComponent);
            const defaults = defaultOwlDateTimeOptions();
            const picker = getPicker(fixture);

            expect(getInput(fixture).strictFormat()).toBe(defaults.strictFormat);
            expect(getInput(fixture).rangeSeparator()).toBe(defaults.rangeSeparator);
            expect(picker.wrapTimer()).toBe(defaults.wrapTimer);
            expect(picker.lazyValidation()).toBe(defaults.lazyValidation);
            expect(picker.timerInputDebounce()).toBe(defaults.timerInputDebounce);
            expect(picker.pickerMode()).toBe(defaults.pickerMode);
            expect(picker.hour12Timer()).toBe(defaults.hour12Timer);
            expect(picker.stepMinute()).toBe(defaults.stepMinute);
            expect(picker.firstDayOfWeek()).toBeNull();
            expect(getOptions(fixture).multiYear).toEqual(defaults.multiYear);
        });

        it('should block the scroll under the popup', () => {
            const fixture = createComponent(PlainComponent);

            expect(openPopup(fixture)).toBeInstanceOf(BlockScrollStrategy);
        });
    });

    describe('in the application config', () => {
        it('should change the given options only', () => {
            const fixture = createComponent(PlainComponent, [
                provideOwlDateTime({ strictFormat: true, multiYear: { yearRows: 4 } })
            ]);
            const defaults = defaultOwlDateTimeOptions();

            expect(getInput(fixture).strictFormat()).toBe(true);
            expect(getPicker(fixture).wrapTimer()).toBe(defaults.wrapTimer);
            expect(getPicker(fixture).timerInputDebounce()).toBe(defaults.timerInputDebounce);
            expect(getOptions(fixture).multiYear).toEqual({
                yearRows: 4,
                yearsPerRow: defaults.multiYear.yearsPerRow
            });
        });

        it('should keep the option of the level above for an undefined one', () => {
            const fixture = createComponent(PlainComponent, [
                provideOwlDateTime({ strictFormat: undefined, timerInputDebounce: 0 })
            ]);

            expect(getInput(fixture).strictFormat()).toBe(false);
            expect(getPicker(fixture).timerInputDebounce()).toBe(0);
        });

        it('should give its options to every component of the library', () => {
            const fixture = createComponent(AllComponentsComponent, [
                provideOwlDateTime({
                    hour12Timer: true,
                    showSecondsTimer: true,
                    stepHour: 2,
                    stepMinute: 15,
                    stepSecond: 10,
                    wrapTimer: true,
                    timerInputDebounce: 0,
                    firstDayOfWeek: 1,
                    hideOtherMonths: true,
                    showCalendarWeeks: true,
                    lazyValidation: true,
                    pickerMode: 'dialog',
                    strictFormat: true,
                    rangeSeparator: '~'
                })
            ]);

            const inline = get(fixture, OwlDateTimeInlineComponent);
            expect(inline.hour12Timer()).toBe(true);
            expect(inline.stepMinute()).toBe(15);
            expect(inline.firstDayOfWeek()).toBe(1);
            expect(inline.lazyValidation()).toBe(true);

            const calendar = get(fixture, OwlCalendarComponent);
            expect(calendar.firstDayOfWeek()).toBe(1);
            expect(calendar.hideOtherMonths()).toBe(true);
            expect(calendar.showCalendarWeeks()).toBe(true);

            // The month view of the calendar, and the one on its own
            for (const element of fixture.debugElement.queryAll(By.directive(OwlMonthViewComponent))) {
                const monthView = element.injector.get(OwlMonthViewComponent);
                expect(monthView.weekStart()).toBe(1);
                expect(monthView.hideOtherMonths()).toBe(true);
            }

            const timer = get(fixture, OwlTimerComponent);
            expect(timer.hour12Timer()).toBe(true);
            expect(timer.showSecondsTimer()).toBe(true);
            expect(timer.stepHour()).toBe(2);
            expect(timer.stepMinute()).toBe(15);
            expect(timer.stepSecond()).toBe(10);
            expect(timer.wrapTimer()).toBe(true);
            expect(timer.timerInputDebounce()).toBe(0);

            const timerBox = get(fixture, OwlTimerBoxComponent);
            expect(timerBox.wrap()).toBe(true);
            expect(timerBox.inputDebounce()).toBe(0);

            const hourInput = get(fixture, OwlHourInputComponent);
            expect(hourInput.hour12Timer()).toBe(true);
            expect(hourInput.step()).toBe(2);

            const picker = getPicker(fixture);
            expect(picker.pickerMode()).toBe('dialog');
            expect(picker.showSecondsTimer()).toBe(true);

            const input = getInput(fixture);
            expect(input.strictFormat()).toBe(true);
            expect(input.rangeSeparator()).toBe('~');
        });
    });

    describe('in a route', () => {
        it('should put its options over the ones of the application', () => {
            TestBed.configureTestingModule({
                providers: [
                    provideOwlDateTime({ strictFormat: true, multiYear: { yearRows: 4 } })
                ]
            });
            const route = createEnvironmentInjector(
                [provideOwlDateTime({ wrapTimer: true, multiYear: { yearsPerRow: 5 } })],
                TestBed.inject(EnvironmentInjector)
            );
            const options = route.get(OWL_DATE_TIME_OPTIONS);

            expect(options.strictFormat).toBe(true);
            expect(options.wrapTimer).toBe(true);
            expect(options.multiYear).toEqual({ yearRows: 4, yearsPerRow: 5 });
            // The application keeps its own options
            expect(TestBed.inject(OWL_DATE_TIME_OPTIONS).wrapTimer).toBe(false);
        });
    });

    describe('in a component', () => {
        it('should put its options over the ones of the application', () => {
            const fixture = createComponent(PageOptionsComponent, [
                provideOwlDateTime({ strictFormat: true, multiYear: { yearsPerRow: 4 } })
            ]);

            expect(getInput(fixture).strictFormat()).toBe(true);
            expect(getPicker(fixture).wrapTimer()).toBe(true);
            expect(getOptions(fixture).multiYear).toEqual({ yearRows: 5, yearsPerRow: 4 });
        });

        it('should put its options over the default ones', () => {
            const fixture = createComponent(PageOptionsComponent);
            const defaults = defaultOwlDateTimeOptions();

            expect(getInput(fixture).strictFormat()).toBe(false);
            expect(getPicker(fixture).wrapTimer()).toBe(true);
            expect(getOptions(fixture).multiYear).toEqual({
                yearRows: 5,
                yearsPerRow: defaults.multiYear.yearsPerRow
            });
        });
    });

    describe('on an element', () => {
        it('should let the inputs win over the options', () => {
            const fixture = createComponent(InputsComponent, [
                provideOwlDateTime({ strictFormat: true, rangeSeparator: '-' })
            ]);

            expect(getInput(fixture).strictFormat()).toBe(false);
            expect(getInput(fixture).rangeSeparator()).toBe('~');
            expect(getPicker(fixture).wrapTimer()).toBe(false);
            expect(getPicker(fixture).stepMinute()).toBe(5);
        });
    });

    describe('scrollStrategy', () => {
        it('should create the strategy of the popup in an injection context', () => {
            let calls = 0;
            const fixture = createComponent(PlainComponent, [
                provideOwlDateTime({
                    scrollStrategy: () => {
                        calls++;
                        return inject(Overlay).scrollStrategies.noop();
                    }
                })
            ]);

            expect(openPopup(fixture)).toBeInstanceOf(NoopScrollStrategy);
            expect(calls).toBe(1);
        });

        it('should take the strategy of the component over the one of the application', () => {
            const fixture = createComponent(PageScrollStrategyComponent, [
                provideOwlDateTime({
                    scrollStrategy: () => inject(Overlay).scrollStrategies.reposition()
                })
            ]);

            expect(openPopup(fixture)).toBeInstanceOf(NoopScrollStrategy);
        });

        it('should let the input win over the option', () => {
            const fixture = createComponent(InputsComponent, [
                provideOwlDateTime({
                    scrollStrategy: () => inject(Overlay).scrollStrategies.reposition()
                })
            ]);

            expect(openPopup(fixture)).toBe(fixture.componentInstance.strategy);
        });
    });
});
