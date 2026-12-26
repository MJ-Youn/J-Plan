import { describe, it, expect } from 'vitest';
import { HOLIDAY_THEMES } from '../holidays';
import { buildFaviconHref, JPLAN_AIRPLANE_PATH } from '../holidayFavicon';

describe('holidayFavicon', () => {
    it('returns default static favicon when holidayId is null or undefined', () => {
        expect(buildFaviconHref(null)).toBe('/favicon.svg');
        expect(buildFaviconHref(undefined)).toBe('/favicon.svg');
    });

    it('generates a valid SVG data URI for every holiday theme', () => {
        for (const theme of HOLIDAY_THEMES) {
            const href = buildFaviconHref(theme.id);
            expect(href.startsWith('data:image/svg+xml;charset=utf-8,')).toBe(true);
            const decoded = decodeURIComponent(href.replace('data:image/svg+xml;charset=utf-8,', ''));
            expect(decoded).toContain('<svg ');
            expect(decoded).toContain('</svg>');
            expect(decoded).toContain(JPLAN_AIRPLANE_PATH);
        }
    });
});
