import type { Itinerary } from '../types/travel';

export interface ScheduleConflictWarning {
    itineraryId: string;
    dayIndex: number;
    type: 'overlap' | 'tight_transition';
    message: string;
}

/**
 * HH:mm 형식 문자열을 분(minute) 단위 정수로 변환합니다.
 */
export function parseTimeToMinutes(time?: string): number | null {
    if (!time) return null;
    const match = /^(\d{1,2}):(\d{2})$/.exec(time.trim());
    if (!match) return null;
    const h = Number(match[1]);
    const m = Number(match[2]);
    if (h < 0 || h > 23 || m < 0 || m > 59) return null;
    return h * 60 + m;
}

/**
 * 소요 시간 문자열(예: "1시간 20분", "45 mins")을 분 단위 정수로 파싱합니다.
 */
export function parseDurationToMinutes(duration?: string): number | null {
    if (!duration) return null;
    let total = 0;
    let matched = false;
    const hoursMatch = /(\d+)\s*(?:시간|hours?|hr)/i.exec(duration);
    if (hoursMatch) {
        total += Number(hoursMatch[1]) * 60;
        matched = true;
    }
    const minsMatch = /(\d+)\s*(?:분|mins?)/i.exec(duration);
    if (minsMatch) {
        total += Number(minsMatch[1]);
        matched = true;
    }
    return matched ? total : null;
}

/**
 * 동일 일차 내 일정들의 시간 겹침 및 이동 시간 부족 여부를 검증합니다.
 */
export function detectScheduleConflicts(itineraries: Itinerary[]): Record<string, ScheduleConflictWarning> {
    const warnings: Record<string, ScheduleConflictWarning> = {};

    // 일차별 그룹화
    const byDay = new Map<number, Itinerary[]>();
    for (const iti of itineraries) {
        const list = byDay.get(iti.dayIndex) || [];
        list.push(iti);
        byDay.set(iti.dayIndex, list);
    }

    for (const [dayIndex, dayItems] of byDay.entries()) {
        const sorted = [...dayItems].sort((a, b) => a.time.localeCompare(b.time));
        for (let i = 0; i < sorted.length - 1; i++) {
            const curr = sorted[i];
            const next = sorted[i + 1];

            const currStart = parseTimeToMinutes(curr.time);
            const nextStart = parseTimeToMinutes(next.time);
            if (currStart === null || nextStart === null) continue;

            const currEnd = parseTimeToMinutes(curr.endTime) ?? currStart + (curr.type === '이동' ? (parseDurationToMinutes(curr.duration) ?? 30) : 60);

            if (currEnd > nextStart) {
                const overlapMins = currEnd - nextStart;
                warnings[next.id] = {
                    itineraryId: next.id,
                    dayIndex,
                    type: 'overlap',
                    message: `이전 일정('${curr.content}')과 ${overlapMins}분 겹칩니다.`,
                };
            } else if (curr.type === '이동' && curr.transportMode !== 'FLIGHT') {
                const requiredMins = parseDurationToMinutes(curr.duration);
                const allocatedMins = currEnd - currStart;
                if (requiredMins !== null && requiredMins > allocatedMins + 5) {
                    warnings[curr.id] = {
                        itineraryId: curr.id,
                        dayIndex,
                        type: 'tight_transition',
                        message: `예상 이동 시간(${requiredMins}분)이 배정 시간(${allocatedMins}분)보다 깁니다. 시작·종료 시간을 조정해 주세요.`,
                    };
                }
            }
        }
    }

    return warnings;
}
