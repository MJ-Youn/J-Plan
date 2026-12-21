import { describe, expect, it } from 'vitest';
import { detectScheduleConflicts, parseDurationToMinutes, parseTimeToMinutes } from '../itineraryValidator';
import type { Itinerary } from '../../types/travel';

describe('itineraryValidator', () => {
    it('parses HH:mm strings into minutes', () => {
        expect(parseTimeToMinutes('09:30')).toBe(570);
        expect(parseTimeToMinutes('00:00')).toBe(0);
        expect(parseTimeToMinutes('25:00')).toBeNull();
    });

    it('parses Korean and English duration strings into minutes', () => {
        expect(parseDurationToMinutes('1시간 20분')).toBe(80);
        expect(parseDurationToMinutes('45 mins')).toBe(45);
        expect(parseDurationToMinutes('2 hours')).toBe(120);
        expect(parseDurationToMinutes('')).toBeNull();
    });

    it('detects overlapping itineraries on the same day', () => {
        const items: Itinerary[] = [
            {
                id: '1',
                travelId: 't1',
                type: '관광',
                dayIndex: 1,
                time: '10:00',
                endTime: '12:00',
                address: 'A',
                content: '장소 A',
                description: '',
            },
            {
                id: '2',
                travelId: 't1',
                type: '식사',
                dayIndex: 1,
                time: '11:30',
                endTime: '12:30',
                address: 'B',
                content: '점심 B',
                description: '',
            },
        ];

        const warnings = detectScheduleConflicts(items);
        expect(warnings['2']).toBeDefined();
        expect(warnings['2'].type).toBe('overlap');
    });

    it('detects tight transition when travel duration exceeds allocated slot', () => {
        const items: Itinerary[] = [
            {
                id: '1',
                travelId: 't1',
                type: '이동',
                dayIndex: 1,
                time: '10:00',
                endTime: '10:20',
                address: 'A',
                arrivalAddress: 'B',
                duration: '50분',
                content: 'A -> B',
                description: '',
            },
            {
                id: '2',
                travelId: 't1',
                type: '관광',
                dayIndex: 1,
                time: '10:30',
                endTime: '12:00',
                address: 'B',
                content: '장소 B',
                description: '',
            },
        ];

        const warnings = detectScheduleConflicts(items);
        expect(warnings['1']).toBeDefined();
        expect(warnings['1'].type).toBe('tight_transition');
    });

    it('skips tight_transition warning for FLIGHT itineraries due to timezone differences', () => {
        const items: Itinerary[] = [
            {
                id: '1',
                travelId: 't1',
                type: '이동',
                transportMode: 'FLIGHT',
                dayIndex: 1,
                time: '08:45',
                endTime: '10:30',
                address: 'ICN',
                arrivalAddress: 'TPE',
                duration: '2시간 45분',
                content: '인천 -> 타오위안',
                description: '',
            },
            {
                id: '2',
                travelId: 't1',
                type: '관광',
                dayIndex: 1,
                time: '11:00',
                endTime: '12:00',
                address: 'Taipei',
                content: '입국',
                description: '',
            },
        ];

        const warnings = detectScheduleConflicts(items);
        expect(warnings['1']).toBeUndefined();
    });
});
