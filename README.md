# :date: :clock1: Angular Date/Time Picker

[![npm](https://img.shields.io/npm/v/@dintecom/ngx-datetime-picker.svg?maxAge=2592000?style=flat-square)](https://www.npmjs.com/package/@dintecom/ngx-datetime-picker)
[![npm](https://img.shields.io/npm/dm/@dintecom/ngx-datetime-picker.svg)](https://www.npmjs.com/package/@dintecom/ngx-datetime-picker)

**The current version of this package supports Angular 22**

If you need support for other Angular version, see _Breaking Changes_ below.

## Breaking Changes

-   The modules (`OwlDateTimeModule`, `OwlNativeDateTimeModule`, `OwlUnixTimestampDateTimeModule`) are removed, the inputs are signal inputs and the options are set with `provideOwlDateTime`. See [MIGRATION_GUIDE.md](MIGRATION_GUIDE.md).
-   Version 22.3.0 and later needs Angular 22. The earlier 22.x.x versions also support Angular 21.
-   Version 21.x.x is the official release for Angular 21 and it also supports Angular 20.
-   Version 20.x.x is the official release for Angular 20 and it also supports Angular 19.
-   Version 19.x.x >= no longer supports ng 18. If you need ng 18 support, stick with version 18.x.x.
-   Version 18.x.x >= no longer supports ng 17. If you need ng 17 support, stick with version 17.x.x.
-   Version 17.x.x >= no longer supports ng 16 - 13. If you need ng 16-13 support, stick with version 16.x.x.
-   Version 14.x.x >= no longer supports < ng 13. If you need View Engine support, stick with version 13.x.x.
-   Version 13.1.0+ no longer supports the `MomentJs` time adapter natively. If you want to use the MomentJs adapter, see [GitHub](https://github.com/dintecom/date-time-picker-moment-adapter) or [npm](https://www.npmjs.com/package/@dintecom/ngx-datetime-picker-moment-adapter).
-   If you need ng 8 support, please stick with: https://github.com/DanielYKPan/date-time-picker

## Description

Simple Angular date time picker. Online doc is [here](https://daniel-projects.firebaseapp.com/owlng/date-time-picker), Online demos(StackBlitz) are [here](https://stackblitz.com/edit/angular-vvp849) and [here](https://stackblitz.com/edit/angular-i7ykf5).
This picker is responsive design, so feel free to try it in your desktops, tablets and mobile devices.

## How to Use

1.  Install with [npm](https://www.npmjs.com): `npm install @dintecom/ngx-datetime-picker --save`
2.  Install [`@angular/cdk`](https://material.angular.io/cdk/categories), which is a peer dependency and provides the overlay used by the picker: `npm install @angular/cdk --save`.
    If your app already uses [Angular Material](https://material.angular.io), the CDK is installed for you and this step (and the overlay styles below) is already covered.
3.  Add styles.
    The picker renders its popup/dialog inside a CDK overlay, so you need both the picker styles and the CDK's prebuilt overlay styles. If you are **not** using Angular Material, add them once — either in your `styles.scss`:
    ```scss
    @use '@angular/cdk/overlay-prebuilt.css';
    @use '@dintecom/ngx-datetime-picker/assets/style/picker.min.css';
    ```
    or via the `styles` array in `angular.json`:
    ```json
    "styles": [
        "node_modules/@angular/cdk/overlay-prebuilt.css",
        "node_modules/@dintecom/ngx-datetime-picker/assets/style/picker.min.css",
        "src/styles.scss"
    ]
    ```
    (If you already import Angular Material's theme, the CDK overlay styles are included and you only need the picker styles.)


### Application configuration

A date adapter is the only provider the library needs. Add it to the application config:

```typescript
import { bootstrapApplication } from '@angular/platform-browser';
import { provideOwlNativeDateTime } from '@dintecom/ngx-datetime-picker';
import { AppComponent } from './app/app.component';

bootstrapApplication(AppComponent, {
  providers: [
    provideOwlNativeDateTime(),
    //...
  ]
});
```

To change the options of the pickers, add `provideOwlDateTime({...})`, see [Global options](#global-options).

Then import the components and directives where they are used:

```typescript
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  OwlDateTimeComponent,
  OwlDateTimeTriggerDirective,
  OwlDateTimeInputDirective
} from '@dintecom/ngx-datetime-picker';

@Component({
  selector: 'app-example',
  imports: [
    FormsModule,
    OwlDateTimeComponent,
    OwlDateTimeTriggerDirective,
    OwlDateTimeInputDirective
  ],
  template: `
    <input
      [(ngModel)]="selectedDate"
      [owlDateTime]="dt1"
      [owlDateTimeTrigger]="dt1"
      placeholder="Date Time">
    <owl-date-time #dt1></owl-date-time>
  `
})
export class ExampleComponent {
  selectedDate = new Date();
}
```

An NgModule application adds the same providers to the `providers` of its module and imports the components
and directives into the modules that declare the components using them.

### Basic Usage

Connecting a picker to an input and a trigger:

```html
<input [owlDateTime]="dt1" [owlDateTimeTrigger]="dt1" placeholder="Date Time" />
<owl-date-time #dt1></owl-date-time>
```

With a separate trigger button:

```html
<input [owlDateTime]="dt2" placeholder="Date Time" />
<span [owlDateTimeTrigger]="dt2"><i class="fa fa-calendar"></i></span>
<owl-date-time #dt2></owl-date-time>
```

The examples above are quite basic. The picker has much more features,
and you could learn more about those from [demo page](https://danielykpan.github.io/date-time-picker/).

The inputs of the components and directives are signal inputs, and so is their state read from the code:

```typescript
readonly picker = viewChild.required<OwlDateTimeComponent<Date>>('dt1');
readonly input = viewChild.required(OwlDateTimeInputDirective);

isOpen = computed(() => this.picker().isOpen());
value = computed(() => this.input().currentValue());
```

### Animation

The picker animates its container with `animate.enter` of Angular and the Web Animations API, no animation
providers are needed. The popup and the dialog play the leave animation before they are removed, between
`beforePickerClose` and `afterPickerClosed`. The durations are CSS variables of the container:
`--container-enter-animation-duration` and `--container-leave-animation-duration`, `0` turns the animation off.

Where the animations of Angular are disabled, as in a `TestBed` by default, the picker opens and closes at once:
`beforePickerOpen` and `afterPickerOpen` come one after the other in the first render of the container,
`close()` removes the popup or the dialog and emits `afterPickerClosed` before it returns.
So the tests of an application wait for the picker with `await fixture.whenStable()`, no timers are needed.

## Zoneless Support

The library does not need zone.js: its components are `OnPush` and keep their state in signals.
An Angular application runs without zone.js by default, and the library works the same in an application
that has `provideZoneChangeDetection()`.

## Choose a date implementation

The date-time picker was built to be date implementation agnostic.
Developers need to make sure to provide the appropriate pieces for the picker to work with their chosen implementation.
There are two pre-made adapters, provide one of them or build your own one (learn more about this from [here](https://danielykpan.github.io/date-time-picker/#locale-formats)).

-   `provideOwlNativeDateTime(formats?)` - support for native JavaScript Date object
-   `provideOwlUnixTimestampDateTime(formats?)` - support for milliseconds since Epoch (number)

Both work on any level: in the application config, in the `providers` of a route and of a component.

The formats are optional and partial: the ones given replace the default ones of the adapter
(`OWL_NATIVE_DATE_TIME_FORMATS`, `OWL_UNIX_TIMESTAMP_DATE_TIME_FORMATS`), the others stay.
Each adapter has its own type of the formats, `OwlNativeDateTimeFormats` and `OwlUnixTimestampDateTimeFormats`:
a format of these adapters is `Intl.DateTimeFormatOptions`.

```typescript
provideOwlNativeDateTime({
  datePickerInput: { year: 'numeric', month: 'short', day: 'numeric' }
})
```

An adapter of another package types its formats with `OwlDateTimeFormats<TDisplay, TParse>`.

##### Date/Time Adapter Extensions

<img src="https://day.js.org/img/logo.png" width="50"/> https://day.js.org/

-   `OwlDayJsDateTimeModule` - support for DayJs
    -   You must install an optional adapater to use this. see [here](https://github.com/danielmoncada/date-time-picker-dayjs-adapter), [npm](https://www.npmjs.com/package/@danielmoncada/angular-datetime-picker-dayjs-adapter)

<img src="https://avatars.githubusercontent.com/u/4129662?s=200&v=4" width="50"/> https://momentjs.com/

-   `OwlMomentDateTimeModule` - support for MomentJs
    -   You must install an optional adapater to use this. see [here](https://github.com/danielmoncada/date-time-picker-moment-adapter), [npm](https://www.npmjs.com/package/@danielmoncada/angular-datetime-picker-moment-adapter)

## Properties for `owl-date-time`

The default of an input marked **global** comes from the [global options](#global-options).

| Name                 | Type                          | Default               | Description                                                                                                                                  |
| :------------------- | :---------------------------- | :-------------------- | :------------------------------------------------------------------------------------------------------------------------------------------- |
| `pickerType`         | `both`, `calendar`, `timer`   | `both`                | Set the type of the dateTime picker. `both`: show both calendar and timer, `calendar`: only show calendar, `timer`: only show timer.         |
| `pickerMode`         | `popup`, `dialog`             | `popup`, **global**   | The style the picker would open as.                                                                                                          |
| `startView`          | `month`, `year`, `multi-year` | `month`               | The view that the calendar should start in.                                                                                                  |
| `yearOnly`           | boolean                       | `false`               | Restricts the calendar to only show the year and multi-year views for month selection.                                                       |
| `multiyearOnly`      | boolean                       | `false`               | Restricts the calendar to only show the multi-year view for year selection.                                                                  |
| `showCalendarWeeks`  | boolean                       | `false`, **global**   | Whether to show calendar weeks in the calendar.                                                                                              |
| `startAt`            | T/null                        | `null`                | The moment to open the picker to initially, the value of the input when it is null.                                                          |
| `endAt`              | T/null                        | `null`                | The the default selected time for range calendar end time                                                                                    |
| `firstDayOfWeek`     | number/null                   | `null`, **global**    | The first day of week, from 0 (Sunday) to 6 (Saturday). `null` takes it from the locale.                                                     |
| `hideOtherMonths`    | boolean                       | `false`, **global**   | Whether to hide dates in other months at the start or end of the current month                                                               |
| `showSecondsTimer`   | boolean                       | `false`, **global**   | Whether to show a timer to configure the second's value                                                                                      |
| `hour12Timer`        | boolean                       | `false`, **global**   | Whether the timer is in hour12 format mode                                                                                                   |
| `stepHour`           | number                        | `1`, **global**       | Hours to change per step.                                                                                                                    |
| `stepMinute`         | number                        | `1`, **global**       | Minutes to change per step.                                                                                                                  |
| `stepSecond`         | number                        | `1`, **global**       | Seconds to change per step.                                                                                                                  |
| `wrapTimer`          | boolean                       | `false`, **global**   | The hour, minute and second boxes go from the max to the min and back (59 → 0) instead of carrying over to the next hour or day.             |
| `timerInputDebounce` | number                        | `750`, **global**     | Milliseconds the hour, minute and second boxes wait after typing before applying the value, `0` applies it at once.                          |
| `scrollStrategy`     | ScrollStrategy                | blocks the scroll     | Define the scroll strategy when the picker is open. Learn more this from https://material.angular.io/cdk/overlay/overview#scroll-strategies. **Global** for the popup, see [Dialog mode](#dialog-mode) for the dialog. |
| `lazyValidation`     | boolean                       | `false`, **global**   | Range mode: correct an inverted range only on "Set" or when the other end is activated, not on every change.                                 |
| `disabled`           | boolean                       | the input's state     | Whether the picker is disabled. When not set, the picker follows the disabled state of its input.                                            |
| `opened`             | boolean                       | `false`               | Opens and closes the picker. `isOpen()` gives its state.                                                                                     |
| `backdropClass`      | string/string[]               | `[]`, **global**      | Custom class for the picker backdrop.                                                                                                        |
| `panelClass`         | string/string[]               | `[]`, **global**      | Custom class for the picker overlay panel.                                                                                                   |

## Events for `owl-date-time`

| Events              | Parameter | Description                                                                                     |
| :------------------ | :-------- | :---------------------------------------------------------------------------------------------- |
| `pickerOpening`     | none      | Callback to invoke at the start of opening, `opening` is `true` until `afterPickerOpen`.        |
| `beforePickerOpen`  | none      | Callback to invoke when the enter animation of the picker starts.                               |
| `afterPickerOpen`   | none      | Callback to invoke when the picker is open: its enter animation is done.                        |
| `pickerClosing`     | none      | Callback to invoke at the start of closing, `closing` is `true` until `afterPickerClosed`.      |
| `beforePickerClose` | none      | Callback to invoke when the leave animation of the picker starts.                               |
| `afterPickerClosed` | T/T[]/null | Callback to invoke when the picker is closed, with the selected value: its leave animation is done. |
| `yearSelected`      | T         | Callback to invoke when the year is selected.This doesn't imply a change on the selected date.  |
| `monthSelected`     | T         | Callback to invoke when the month is selected.This doesn't imply a change on the selected date. |
| `dateSelected`      | T         | Callback to invoke when a date is clicked.                                                      |

## Properties for `input[owlDateTime]`

| Name                | Type                                      | Default             | Description                                                                                                                                                                                                                                                                                                                        |
| :------------------ | :---------------------------------------- | :------------------ | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `owlDateTime`       | `OwlDateTimeComponent<T>`                 | required            | The date time picker that this input is associated with.                                                                                                                                                                                                                                                                           |
| `owlDateTimeFilter` | `( date: T)=>boolean `                    | `null`              | A function to filter date time.                                                                                                                                                                                                                                                                                                    |
| `disabled`          | boolean                                   | `false`             | Whether the input is disabled. A form control disables it too, `isDisabled()` gives the state.                                                                                                                                                                                                                                    |
| `min`               | `<T>`                                     | `null`              | The minimum valid date time. With `strictFormat`: 1000-01-01 by default.                                                                                                                                                                                                                                                           |
| `max`               | `<T>`                                     | `null`              | The maximum valid date time. With `strictFormat`: 9999-12-31 23:59:59 by default.                                                                                                                                                                                                                                                  |
| `selectMode`        | `single`, `range`, `rangeFrom`, `rangeTo` | `single`            | Specify the picker's select mode. `single`: a single value allowed, `range`: allow users to select a range of date-time, `rangeFrom`: the input would only show the 'from' value and the picker could only selects 'from' value, `rangeTo`: the input would only show the 'to' value and the picker could only selects 'to' value. |
| `rangeSeparator`    | string                                    | `-`, **global**     | The text to separate the 'from' and 'to' in input value in range selectMode.                                                                                                                                                                                                                                                       |
| `strictFormat`      | boolean                                   | `false`, **global** | The typed text is parsed by the display format of the locale, e.g. `13.02.2026, 13:05` for `ru-RU`, with a 4-digit year. Any other text gets the `owlDateTimeParse` error and the model gets `null`. Also limits `min` and `max` to years 1000–9999 by default.                                                                   |
| `required`          | boolean                                   | `false`             | Range modes: both ends are required.                                                                                                                                                                                                                                                                                               |
| `value`             | T/null                                    | not set             | The value of the single mode, without a form. `currentValue()` gives the value in use.                                                                                                                                                                                                                                             |
| `values`            | T[]                                       | not set             | The values of the range modes, without a form. `currentValues()` gives the values in use.                                                                                                                                                                                                                                          |

## Events for `input[owlDateTime]`

| Events           | Parameter                                                              | Description                                                                        |
| :--------------- | :--------------------------------------------------------------------- | :--------------------------------------------------------------------------------- |
| `dateTimeChange` | `OwlDateTimeInputEvent<T>`: `source` the directive, `value` the value, `input` the input element | Callback to invoke when the value is committed: the `change` event of the input, or a value confirmed in the picker. |
| `dateTimeInput`  | `OwlDateTimeInputEvent<T>`                                             | Callback to invoke when the value changes: on typing, or a value confirmed in the picker. |

## Properties for `[owlDateTimeTrigger]`

| Name                 | Type                      | Default            | Description                                                                          |
| :------------------- | :------------------------ | :----------------- | :----------------------------------------------------------------------------------- |
| `owlDateTimeTrigger` | `OwlDateTimeComponent<T>` | `null`             | The date time picker that this trigger is associated with.                           |
| `disabled`           | boolean                   | the picker's state | Whether the trigger is disabled. When not set, it follows the state of the picker.   |

## Properties for `owl-date-time-inline`

The inline picker has the inputs of `owl-date-time` that do not concern the popup and the dialog:
`pickerType`, `startView`, `yearOnly`, `multiyearOnly`, `showCalendarWeeks`, `startAt`, `endAt`, `firstDayOfWeek`,
`hideOtherMonths`, `showSecondsTimer`, `hour12Timer`, `stepHour`, `stepMinute`, `stepSecond`, `wrapTimer`,
`timerInputDebounce`, `lazyValidation` and `disabled`, with the same global options. And these:

| Name                | Type                                      | Default  | Description                                                                                 |
| :------------------ | :---------------------------------------- | :------- | :------------------------------------------------------------------------------------------ |
| `owlDateTimeFilter` | `( date: T)=>boolean `                    | `null`   | A function to filter date time.                                                             |
| `min`               | `<T>`                                     | `null`   | The minimum valid date time.                                                                |
| `max`               | `<T>`                                     | `null`   | The maximum valid date time.                                                                |
| `selectMode`        | `single`, `range`, `rangeFrom`, `rangeTo` | `single` | Specify the picker's select mode.                                                           |
| `value`             | T/null                                    | not set  | The value of the single mode, without a form. `selected()` gives the value in use.          |
| `values`            | T[]                                       | not set  | The values of the range modes, without a form. `selecteds()` gives the values in use.       |

It has the `yearSelected`, `monthSelected` and `dateSelected` events of `owl-date-time`.
The value comes through the forms: `ngModel` or a form control.

## Global options

The inputs marked **global** take their default from `provideOwlDateTime`, so an app can change it once
instead of on every picker.

`provideOwlDateTime` works on any level: in the application config, in the `providers` of a route and of a component.
The options of a level go over the ones of the level above, so a level gives only what it changes.
An input set on the element wins over all of them.

```typescript
// app.config.ts
providers: [
    provideOwlNativeDateTime(),
    provideOwlDateTime({ strictFormat: true, hour12Timer: true, firstDayOfWeek: 1 }),
]

// A route: strictFormat stays true for its pages
{
    path: 'reports',
    providers: [provideOwlDateTime({ stepMinute: 15 })],
    loadComponent: () => import('./reports.page'),
}

// A component: for the pickers inside it
@Component({
    providers: [provideOwlDateTime({ pickerMode: 'dialog' })],
})
export class ReportsPage {}
```

```html
<!-- One picker -->
<owl-date-time [stepMinute]="1"></owl-date-time>
```

| Option               | Type                                        | Default           | Inputs it is the default of                                                                         |
| :------------------- | :------------------------------------------ | :---------------- | :-------------------------------------------------------------------------------------------------- |
| `multiYear`          | `{ yearsPerRow: number, yearRows: number }` | `3` and `7`       | The grid of the multi-year view, no input. Either of the two numbers can be given alone.            |
| `strictFormat`       | boolean                                     | `false`           | `strictFormat` of `input[owlDateTime]`                                                              |
| `rangeSeparator`     | string                                      | `-`               | `rangeSeparator` of `input[owlDateTime]`                                                            |
| `pickerMode`         | `popup`, `dialog`                           | `popup`           | `pickerMode` of `owl-date-time`                                                                     |
| `panelClass`         | string/string[]                             | `[]`              | `panelClass` of `owl-date-time`                                                                     |
| `backdropClass`      | string/string[]                             | `[]`              | `backdropClass` of `owl-date-time`                                                                  |
| `scrollStrategy`     | `() => ScrollStrategy`                      | blocks the scroll | `scrollStrategy` of `owl-date-time`, for the popup. A factory, `inject()` works in it.              |
| `lazyValidation`     | boolean                                     | `false`           | `lazyValidation` of `owl-date-time` and `owl-date-time-inline`                                      |
| `firstDayOfWeek`     | number/null                                 | `null` (locale)   | `firstDayOfWeek` of the pickers, the calendar and the month view                                    |
| `hideOtherMonths`    | boolean                                     | `false`           | `hideOtherMonths` of the pickers, the calendar and the month view                                   |
| `showCalendarWeeks`  | boolean                                     | `false`           | `showCalendarWeeks` of the pickers, the calendar and the month view                                 |
| `hour12Timer`        | boolean                                     | `false`           | `hour12Timer` of the pickers, the timer and `owl-hour-input`                                        |
| `showSecondsTimer`   | boolean                                     | `false`           | `showSecondsTimer` of the pickers and the timer                                                     |
| `stepHour`           | number                                      | `1`               | `stepHour` of the pickers and the timer, `step` of `owl-hour-input`                                 |
| `stepMinute`         | number                                      | `1`               | `stepMinute` of the pickers and the timer                                                           |
| `stepSecond`         | number                                      | `1`               | `stepSecond` of the pickers and the timer                                                           |
| `wrapTimer`          | boolean                                     | `false`           | `wrapTimer` of the pickers and the timer, `wrap` of the timer box                                   |
| `timerInputDebounce` | number                                      | `750`             | `timerInputDebounce` of the pickers and the timer, `inputDebounce` of the timer box                 |

```typescript
provideOwlDateTime({
    scrollStrategy: () => inject(Overlay).scrollStrategies.reposition(),
})
```

`OWL_DATE_TIME_OPTIONS` is the token of the options, for code that reads the options in use.

## Dialog mode

With `pickerMode="dialog"` the picker opens in a [CDK dialog](https://material.angular.io/cdk/dialog/overview)
that has the `owl-dt-dialog` class on its pane. The picker draws its own surface, so it looks the same
with or without Angular Material.

The dialog follows the dialog config of the project, the `DEFAULT_DIALOG_CONFIG` token of the CDK:
closing with Escape and with a backdrop click, closing on navigation, restoring the focus, the scroll strategy.
The picker sets only:

-   the classes: the ones of the config, `owl-dt-dialog`, the ones of the `panelClass` and `backdropClass` inputs;
-   the scroll strategy, when the `scrollStrategy` input is set (the `scrollStrategy` global option is for the popup only);
-   `autoFocus: false`, the picker focuses its active date itself.

The `panelClass` is on the overlay pane, in the popup and in the dialog alike. The surface of the picker
is the `.owl-dt-container` element in the pane, the enter and leave animations play on it: give a border,
a shadow or a background to `.my-panel .owl-dt-container`, not to `.my-panel`, so that they animate with the picker.

Angular Material keeps the defaults of its own dialogs in another token, `MAT_DIALOG_DEFAULT_OPTIONS`,
the picker does not read it.

Whatever closes the dialog (Escape, a backdrop click, navigation) plays the leave animation of the picker first.
A `closePredicate` of the config is kept: the picker asks it before it closes the dialog on Escape and a backdrop click.

The calendar of the dialog is `--owl-dt-dialog-width` wide, `58vh` in the landscape orientation and `80vw`
in the portrait one, between 250px and 750px. Its height follows the width, so that the days are round.

## Localization and DateTime Format

Localization for different languages and formats is defined by `OWL_DATE_TIME_LOCALE` and `OWL_DATE_TIME_FORMATS`. You could learn more about this from [here](https://danielykpan.github.io/date-time-picker#locale-formats).

### First day of the week

Without the `firstDayOfWeek` input or option, the calendar starts the week on the day of the locale.
It takes it from the week info of `Intl.Locale` (`getWeekInfo()`), which all the browsers of Angular have,
so the locale data of Angular (`registerLocaleData`) is not needed. A locale of no region starts on Monday, as in Intl.

### Labels

The labels of the picker (the buttons and the labels for screen readers) are in `OwlDateTimeIntl`.
They are a signal, `labels`, of the type `OwlDateTimeLabels`. Translate them with a subclass, on any level:

```typescript
@Injectable()
export class FrenchIntl extends OwlDateTimeIntl {
  override readonly labels = signal({
    ...OWL_DATE_TIME_DEFAULT_LABELS,
    cancelBtnLabel: 'Annuler',
    setBtnLabel: 'Valider'
  });
}

// providers: [{ provide: OwlDateTimeIntl, useClass: FrenchIntl }]
```

Change them while the application runs, e.g. with the language; the open pickers show the new labels at once:

```typescript
const intl = inject(OwlDateTimeIntl);
intl.labels.set(FRENCH_LABELS); // all the labels of a language, OwlDateTimeLabels
intl.labels.update(labels => ({ ...labels, cancelBtnLabel: 'Annuler' }));
```

## Dependencies

-   [`@angular/cdk`](https://material.angular.io/cdk/categories) (peer dependency) — provides the overlay the picker is rendered in and the dialog of the dialog mode. Remember to include the CDK overlay styles (`@use '@angular/cdk/overlay-prebuilt.css';`) unless you already use Angular Material. See [How to Use](#how-to-use).

## Demo

-   Online doc is [here](https://daniel-projects.firebaseapp.com/owlng/date-time-picker)
-   Online demos (StackBlitz) are [here](https://stackblitz.com/edit/angular-vvp849) and [here](https://stackblitz.com/edit/angular-i7ykf5)

## License

-   License: MIT

## Author

**Maintained and updated by Daniel Moncada, original implementatiom by Daniel Pan**
