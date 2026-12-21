import { describe, expect, it } from 'vitest';
import { describeWmoCode, isTravelCompleted } from '../weatherService';

describe('weatherService', () => {
    it('maps WMO weather codes to emojis and Korean labels', () => {
        expect(describeWmoCode(0)).toEqual({ emoji: '☀️', label: '맑음' });
        expect(describeWmoCode(3)).toEqual({ emoji: '☁️', label: '흐림' });
        expect(describeWmoCode(61)).toEqual({ emoji: '🌧️', label: '비' });
        expect(describeWmoCode(95)).toEqual({ emoji: '⛈️', label: '뇌우' });
    });

    it('checks whether a travel endDate is in the past', () => {
        expect(isTravelCompleted('2020-01-01')).toBe(true);
        expect(isTravelCompleted('2099-12-31')).toBe(false);
        expect(isTravelCompleted(undefined)).toBe(false);
    });
});
