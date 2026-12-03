import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { OWL_DATE_TIME_DEFAULT_LABELS, OwlDateTimeIntl } from './date-time-picker-intl.service';

class FrenchIntl extends OwlDateTimeIntl {
    override readonly labels = signal({ ...OWL_DATE_TIME_DEFAULT_LABELS, cancelBtnLabel: 'Annuler' });
}

describe('OwlDateTimeIntl', () => {
    it('should have the default labels', () => {
        expect(TestBed.inject(OwlDateTimeIntl).labels()).toEqual(OWL_DATE_TIME_DEFAULT_LABELS);
    });

    it('should take the labels of a subclass', () => {
        TestBed.configureTestingModule({
            providers: [{ provide: OwlDateTimeIntl, useClass: FrenchIntl }]
        });
        const labels = TestBed.inject(OwlDateTimeIntl).labels();

        expect(labels.cancelBtnLabel).toBe('Annuler');
        expect(labels.setBtnLabel).toBe('Set');
    });

    it('should not change the default labels when the labels change', () => {
        const intl = TestBed.inject(OwlDateTimeIntl);

        intl.labels.update(labels => ({ ...labels, cancelBtnLabel: 'Annuler' }));

        expect(intl.labels().cancelBtnLabel).toBe('Annuler');
        expect(OWL_DATE_TIME_DEFAULT_LABELS.cancelBtnLabel).toBe('Cancel');
    });
});
