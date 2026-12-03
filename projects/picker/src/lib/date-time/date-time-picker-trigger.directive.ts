import { booleanAttribute, computed, Directive, input } from '@angular/core';
import { OwlDateTimeComponent } from './date-time-picker.component';

@Directive({
    selector: '[owlDateTimeTrigger]',
    host: {
        '(click)': 'handleClickOnHost($event)',
        '[class.owl-dt-trigger-disabled]': 'isDisabled()'
    }
})
export class OwlDateTimeTriggerDirective<T> {
    /** The picker the trigger opens */
    readonly owlDateTimeTrigger = input<OwlDateTimeComponent<T> | null | undefined>(null);

    /** Whether the trigger is disabled, see isDisabled for the state in use */
    readonly disabled = input<boolean | undefined, unknown>(undefined, {
        transform: value => (value === undefined ? undefined : booleanAttribute(value))
    });

    /** Whether the trigger is disabled: the disabled input, otherwise the state of the picker */
    readonly isDisabled = computed(
        () => this.disabled() ?? this.owlDateTimeTrigger()?.isDisabled() ?? false
    );

    handleClickOnHost(event: Event): void {
        const picker = this.owlDateTimeTrigger();
        if (picker) {
            picker.open();
            event.stopPropagation();
        }
    }
}
