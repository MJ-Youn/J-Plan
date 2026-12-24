export type HolidayId =
    | 'new-year'
    | 'seollal'
    | 'samiljeol'
    | 'cherry-blossom'
    | 'children-day'
    | 'buddha-day'
    | 'memorial-day'
    | 'liberation-day'
    | 'chuseok'
    | 'gaecheonjeol'
    | 'hangul-day'
    | 'halloween'
    | 'christmas';

export type LogoParticleType =
    | 'snow'
    | 'petal'
    | 'sparkle'
    | 'firework'
    | 'leaf'
    | 'heart'
    | 'lantern'
    | 'ghost'
    | 'none';

export interface HolidayTheme {
    id: HolidayId;
    name: string;
    greeting: string;
    periodLabel: string;
    badgeLabel: string;
    /** 로고 텍스트/아이콘에 적용할 강조 색상 클래스 */
    accentClass: string;
    /** 로고 위/주변에 표시할 파티클 종류 */
    particle: LogoParticleType;
    /** 파티클 색상 목록 */
    particleColors: string[];
    /** 우선순위 (겹칠 경우 높은 값 우선) */
    priority: number;
    /** 해당 연도의 기념일 날짜 목록 ('YYYY-MM-DD') */
    getDateForYear: (year: number) => string | null;
    /** D-7 대신 커스텀 시작일 오프셋이 필요한 경우 (기본 7일 전) */
    daysBefore?: number;
}

/**
 * 음력 기반 주요 공휴일(설날 당일, 부처님오신날, 추석 당일)의 양력 날짜 테이블입니다.
 */
const LUNAR_HOLIDAY_DATES: Record<number, { seollal: string; buddhaDay: string; chuseok: string }> = {
    2024: { seollal: '2024-02-10', buddhaDay: '2024-05-15', chuseok: '2024-09-17' },
    2025: { seollal: '2025-01-29', buddhaDay: '2025-05-05', chuseok: '2025-10-06' },
    2026: { seollal: '2026-02-17', buddhaDay: '2026-05-24', chuseok: '2026-09-25' },
    2027: { seollal: '2027-02-06', buddhaDay: '2027-05-13', chuseok: '2027-09-15' },
    2028: { seollal: '2028-01-26', buddhaDay: '2028-05-02', chuseok: '2028-10-03' },
    2029: { seollal: '2029-02-13', buddhaDay: '2029-05-20', chuseok: '2029-09-22' },
    2030: { seollal: '2030-02-03', buddhaDay: '2030-05-09', chuseok: '2030-09-12' },
};

const pad2 = (n: number) => String(n).padStart(2, '0');

export const HOLIDAY_THEMES: HolidayTheme[] = [
    {
        id: 'new-year',
        name: '신정',
        greeting: '새해 복 많이 받으세요! 올해도 멋진 여행 떠나요',
        periodLabel: '12월 26일 ~ 1월 1일 (D-7)',
        badgeLabel: '새해',
        accentClass: 'text-amber-500 dark:text-amber-400',
        particle: 'firework',
        particleColors: ['#f59e0b', '#fbbf24', '#ef4444', '#fde047'],
        priority: 90,
        daysBefore: 6, // 12/25 크리스마스와 겹치지 않게 12/26부터 시작
        getDateForYear: (year) => `${year}-01-01`,
    },
    {
        id: 'seollal',
        name: '설날',
        greeting: '행복한 설 연휴 되세요! 안전한 귀성·여행길 되세요',
        periodLabel: '음력 1월 1일 (D-7 ~ 당일)',
        badgeLabel: '설날',
        accentClass: 'text-rose-600 dark:text-rose-400',
        particle: 'sparkle',
        particleColors: ['#f59e0b', '#ef4444', '#fbbf24', '#fda4af'],
        priority: 95,
        getDateForYear: (year) => LUNAR_HOLIDAY_DATES[year]?.seollal ?? null,
    },
    {
        id: 'samiljeol',
        name: '삼일절',
        greeting: '3·1절을 기리며, 오늘 하루를 뜻깊게 보내요',
        periodLabel: '2월 22일 ~ 3월 1일 (D-7)',
        badgeLabel: '3·1절',
        accentClass: 'text-blue-700 dark:text-blue-400',
        particle: 'petal',
        particleColors: ['#f472b6', '#fbcfe8', '#ffffff', '#e879f9'],
        priority: 70,
        getDateForYear: (year) => `${year}-03-01`,
    },
    {
        id: 'cherry-blossom',
        name: '봄 벚꽃 시즌',
        greeting: '살랑이는 봄바람과 함께 꽃길 여행 어떠세요?',
        periodLabel: '3월 29일 ~ 4월 5일 (D-7)',
        badgeLabel: '봄꽃',
        accentClass: 'text-pink-500 dark:text-pink-400',
        particle: 'petal',
        particleColors: ['#f9a8d4', '#fbcfe8', '#f472b6', '#fce7f3'],
        priority: 60,
        getDateForYear: (year) => `${year}-04-05`,
    },
    {
        id: 'children-day',
        name: '어린이날',
        greeting: '모두가 동심으로 돌아가는 신나는 여행일!',
        periodLabel: '4월 28일 ~ 5월 5일 (D-7)',
        badgeLabel: '어린이날',
        accentClass: 'text-sky-500 dark:text-sky-400',
        particle: 'heart',
        particleColors: ['#38bdf8', '#fbbf24', '#fb7185', '#4ade80'],
        priority: 80,
        getDateForYear: (year) => `${year}-05-05`,
    },
    {
        id: 'buddha-day',
        name: '부처님오신날',
        greeting: '마음이 평온해지는 따뜻한 연휴 보내세요',
        periodLabel: '음력 4월 8일 (D-7 ~ 당일)',
        badgeLabel: '연등',
        accentClass: 'text-amber-500 dark:text-amber-400',
        particle: 'lantern',
        particleColors: ['#fbbf24', '#f472b6', '#a78bfa', '#34d399'],
        priority: 75,
        getDateForYear: (year) => LUNAR_HOLIDAY_DATES[year]?.buddhaDay ?? null,
    },
    {
        id: 'memorial-day',
        name: '현충일',
        greeting: '나라를 위해 헌신하신 분들을 기립니다',
        periodLabel: '5월 30일 ~ 6월 6일 (D-7)',
        badgeLabel: '추모',
        accentClass: 'text-zinc-600 dark:text-zinc-400',
        particle: 'none',
        particleColors: [],
        priority: 85,
        getDateForYear: (year) => `${year}-06-06`,
    },
    {
        id: 'liberation-day',
        name: '광복절',
        greeting: '빛을 되찾은 날, 8·15 광복절입니다',
        periodLabel: '8월 8일 ~ 8월 15일 (D-7)',
        badgeLabel: '광복절',
        accentClass: 'text-red-600 dark:text-blue-400',
        particle: 'sparkle',
        particleColors: ['#ef4444', '#2563eb', '#93c5fd', '#fca5a5'],
        priority: 80,
        getDateForYear: (year) => `${year}-08-15`,
    },
    {
        id: 'chuseok',
        name: '추석',
        greeting: '풍성한 한가위 보내세요! 보름달에 소원도 빌어보세요',
        periodLabel: '음력 8월 15일 (D-7 ~ 당일)',
        badgeLabel: '한가위',
        accentClass: 'text-amber-500 dark:text-yellow-400',
        particle: 'leaf',
        particleColors: ['#f59e0b', '#ea580c', '#fbbf24', '#d97706'],
        priority: 95,
        getDateForYear: (year) => LUNAR_HOLIDAY_DATES[year]?.chuseok ?? null,
    },
    {
        id: 'gaecheonjeol',
        name: '개천절',
        greeting: '하늘이 열린 날, 청명한 가을 여행을 떠나보세요',
        periodLabel: '9월 26일 ~ 10월 3일 (D-7)',
        badgeLabel: '개천절',
        accentClass: 'text-orange-600 dark:text-orange-400',
        particle: 'leaf',
        particleColors: ['#fb923c', '#f59e0b', '#dc2626', '#fde047'],
        priority: 70,
        getDateForYear: (year) => `${year}-10-03`,
    },
    {
        id: 'hangul-day',
        name: '한글날',
        greeting: '아름다운 우리 한글, 기분 좋은 여행 기록을 남겨보세요',
        periodLabel: '10월 2일 ~ 10월 9일 (D-7)',
        badgeLabel: '한글날',
        accentClass: 'text-indigo-600 dark:text-indigo-400',
        particle: 'sparkle',
        particleColors: ['#6366f1', '#38bdf8', '#fbbf24', '#a78bfa'],
        priority: 78,
        getDateForYear: (year) => `${year}-10-09`,
    },
    {
        id: 'halloween',
        name: '할로윈',
        greeting: 'Trick or Trip! 오싹하고 즐거운 가을 여행 되세요',
        periodLabel: '10월 24일 ~ 10월 31일 (D-7)',
        badgeLabel: '할로윈',
        accentClass: 'text-orange-500 dark:text-orange-400',
        particle: 'ghost',
        particleColors: ['#f97316', '#a855f7', '#fbbf24', '#e5e7eb'],
        priority: 65,
        getDateForYear: (year) => `${year}-10-31`,
    },
    {
        id: 'christmas',
        name: '크리스마스',
        greeting: '메리 크리스마스! 반짝이는 연말 여행 되세요',
        periodLabel: '12월 18일 ~ 12월 25일 (D-7)',
        badgeLabel: '성탄절',
        accentClass: 'text-red-600 dark:text-red-400',
        particle: 'snow',
        particleColors: ['#e0f2fe', '#ffffff', '#bae6fd', '#fca5a5'],
        priority: 100,
        getDateForYear: (year) => `${year}-12-25`,
    },
];

export interface ActiveHolidayMatch {
    theme: HolidayTheme;
    date: string;
    daysUntil: number;
}

const toLocalMidnight = (date: Date) =>
    new Date(date.getFullYear(), date.getMonth(), date.getDate());

const parseLocalDate = (dateStr: string): Date => {
    const [y, m, d] = dateStr.split('-').map(Number);
    return new Date(y, (m || 1) - 1, d || 1);
};

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * 주어진 날짜(기본: 오늘)를 기준으로 D-7(또는 지정된 시작 오프셋) ~ 당일 범위에 해당하는 공휴일 테마를 반환합니다.
 * 여러 공휴일이 겹치면 우선순위(priority)가 가장 높은 테마를 선택합니다.
 */
export function getActiveHoliday(now: Date = new Date()): ActiveHolidayMatch | null {
    const today = toLocalMidnight(now);
    const year = today.getFullYear();
    const candidateYears = [year, year + 1];

    const matches: ActiveHolidayMatch[] = [];

    for (const theme of HOLIDAY_THEMES) {
        const windowDays = theme.daysBefore ?? 7;

        for (const y of candidateYears) {
            const targetStr = theme.getDateForYear(y);
            if (!targetStr) continue;

            const target = parseLocalDate(targetStr);
            const diffDays = Math.round((target.getTime() - today.getTime()) / MS_PER_DAY);

            if (diffDays >= 0 && diffDays <= windowDays) {
                matches.push({ theme, date: targetStr, daysUntil: diffDays });
                break;
            }
        }
    }

    if (matches.length === 0) return null;

    matches.sort((a, b) => {
        if (b.theme.priority !== a.theme.priority) {
            return b.theme.priority - a.theme.priority;
        }
        return a.daysUntil - b.daysUntil;
    });

    return matches[0];
}

export function getHolidayById(id: HolidayId | null | undefined): HolidayTheme | null {
    if (!id) return null;
    return HOLIDAY_THEMES.find((h) => h.id === id) ?? null;
}

export function formatHolidayDday(daysUntil: number): string {
    return daysUntil === 0 ? 'D-DAY' : `D-${daysUntil}`;
}

export function getHolidayDateLabel(theme: HolidayTheme, year: number): string {
    const raw = theme.getDateForYear(year);
    if (!raw) return theme.periodLabel;
    const d = parseLocalDate(raw);
    return `${d.getFullYear()}.${pad2(d.getMonth() + 1)}.${pad2(d.getDate())}`;
}
