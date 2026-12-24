import { describe, expect, it } from 'vitest';
import { formatHolidayDday, getActiveHoliday } from '../holidays';

describe('getActiveHoliday', () => {
    it('returns christmas 7 days before Dec 25', () => {
        const match = getActiveHoliday(new Date(2026, 11, 18)); // 2026-12-18
        expect(match?.theme.id).toBe('christmas');
        expect(match?.daysUntil).toBe(7);
        expect(formatHolidayDday(match!.daysUntil)).toBe('D-7');
    });

    it('returns christmas on Dec 24 (Christmas Eve)', () => {
        const match = getActiveHoliday(new Date(2026, 11, 24));
        expect(match?.theme.id).toBe('christmas');
        expect(match?.daysUntil).toBe(1);
    });

    it('returns christmas on Dec 25 (D-DAY)', () => {
        const match = getActiveHoliday(new Date(2026, 11, 25));
        expect(match?.theme.id).toBe('christmas');
        expect(match?.daysUntil).toBe(0);
        expect(formatHolidayDday(match!.daysUntil)).toBe('D-DAY');
    });

    it('switches to new-year on Dec 26 looking into next year', () => {
        const match = getActiveHoliday(new Date(2026, 11, 26));
        expect(match?.theme.id).toBe('new-year');
        expect(match?.date).toBe('2027-01-01');
        expect(match?.daysUntil).toBe(6);
    });

    it('matches lunar holiday (Chuseok 2026) within D-7 window', () => {
        const match = getActiveHoliday(new Date(2026, 8, 20)); // 2026-09-20 (Chuseok is 2026-09-25)
        expect(match?.theme.id).toBe('chuseok');
        expect(match?.daysUntil).toBe(5);
    });

    it('returns null outside all holiday windows', () => {
        const match = getActiveHoliday(new Date(2026, 6, 15)); // 2026-07-15
        expect(match).toBeNull();
    });
});
