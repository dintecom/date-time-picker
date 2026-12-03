import { TestBed } from '@angular/core/testing';
import { NativeDateTimeAdapter } from './native-date-time-adapter';
import { UnixTimestampDateTimeAdapter } from './unix-timestamp-adapter/unix-timestamp-date-time-adapter';

describe('DateTimeAdapter createDateFromFields', () => {
    // The base date has every field, none of them may leak into the smaller ones
    const BASE = new Date(2026, 0, 31, 23, 59, 58, 999);
    let adapter: NativeDateTimeAdapter;

    beforeEach(() => {
        adapter = TestBed.runInInjectionContext(() => new NativeDateTimeAdapter());
    });

    it('should start the period of the fields smaller than the known ones', () => {
        expect(adapter.createDateFromFields({ year: 2024 }, BASE)).toEqual(new Date(2024, 0, 1));
        expect(adapter.createDateFromFields({ year: 2026, month: 8 }, BASE)).toEqual(new Date(2026, 8, 1));
        expect(adapter.createDateFromFields({ year: 2026, month: 8, date: 13 }, BASE)).toEqual(new Date(2026, 8, 13));
        expect(adapter.createDateFromFields({ year: 2026, month: 8, date: 13, hours: 7 }, BASE))
            .toEqual(new Date(2026, 8, 13, 7));
    });

    it('should take the fields larger than the known ones from the base date', () => {
        expect(adapter.createDateFromFields({ hours: 13, minutes: 5 }, BASE)).toEqual(new Date(2026, 0, 31, 13, 5));
        expect(adapter.createDateFromFields({ minutes: 5 }, BASE)).toEqual(new Date(2026, 0, 31, 23, 5));
        expect(adapter.createDateFromFields({ month: 1, date: 13 }, BASE)).toEqual(new Date(2026, 1, 13));
        expect(adapter.createDateFromFields({ date: 13 }, BASE)).toEqual(new Date(2026, 0, 13));
    });

    it('should take the larger fields from today without a base date', () => {
        const today = new Date();

        expect(adapter.createDateFromFields({ month: 1, date: 13 })).toEqual(new Date(today.getFullYear(), 1, 13));
    });

    it('should throw for the fields that make no date', () => {
        expect(() => adapter.createDateFromFields({ year: 2026, month: 1, date: 31 })).toThrow();
        // The day of the base date is not in the typed month
        expect(() => adapter.createDateFromFields({ month: 1, hours: 7 }, BASE)).toThrow();
    });

    it('should work for an adapter of another date type', () => {
        const unix = TestBed.runInInjectionContext(() => new UnixTimestampDateTimeAdapter());

        expect(unix.createDateFromFields({ year: 2026, month: 8 }, BASE.getTime()))
            .toBe(new Date(2026, 8, 1).getTime());
        expect(unix.createDateFromFields({ hours: 13, minutes: 5 }, BASE.getTime()))
            .toBe(new Date(2026, 0, 31, 13, 5).getTime());
    });
});
