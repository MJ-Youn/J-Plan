import { getActiveHoliday, getHolidayById, type HolidayId } from './holidays';

/**
 * J-Plan의 기본 브랜드 심볼인 채움형 이륙 비행기 SVG path입니다.
 * 로고(HolidayLogo), 로그인 화면, 정적/동적 파비콘에서 공통으로 사용합니다.
 */
export const JPLAN_AIRPLANE_PATH =
    'M21 3.5c-.5-.5-1.6-.4-2.8.4l-4.7 3.1-7.8-2.3a1 1 0 0 0-1 .25L3.3 6.35a.6.6 0 0 0 .14.95l5.95 3.3-3.25 3.25-2.6-.55a.7.7 0 0 0-.65.2l-.75.75a.5.5 0 0 0 .12.78l3.55 2.05 2.05 3.55a.5.5 0 0 0 .78.12l.75-.75a.7.7 0 0 0 .2-.65l-.55-2.6 3.25-3.25 3.3 5.95a.6.6 0 0 0 .95.14l1.4-1.4a1 1 0 0 0 .25-1l-2.3-7.8 3.1-4.7c.8-1.2.9-2.3.4-2.8z';

export const DEFAULT_BRAND_HEX = '#0284c7';

/**
 * 공휴일별 파비콘 비행기 색상과 우상단(또는 좌상단) 미니 배지 SVG 정의입니다.
 * 16x16 브라우저 탭에서도 라이트/다크 탭 양쪽에서 잘 보이도록 고대비 색상을 사용합니다.
 */
const HOLIDAY_FAVICON_CONFIG: Record<HolidayId, { planeColor: string; badgeSvg: string }> = {
    'new-year': {
        planeColor: '#d97706',
        badgeSvg:
            '<g transform="translate(12,0) scale(0.5)"><path d="M12 2 L14.6 8.6 L21.6 9.2 L16.2 13.8 L17.9 20.6 L12 16.9 L6.1 20.6 L7.8 13.8 L2.4 9.2 L9.4 8.6 Z" fill="#f59e0b" stroke="#fef3c7" stroke-width="1"/></g>',
    },
    seollal: {
        planeColor: '#e11d48',
        badgeSvg:
            '<g transform="translate(12,1) scale(0.5)"><path d="M7 7 C7 4, 17 4, 17 7 L19 15 C19 19, 15.5 21, 12 21 C8.5 21, 5 19, 5 15 Z" fill="#e11d48"/><path d="M7 8 Q12 10 17 8" stroke="#fbbf24" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="12" cy="14.5" r="2.2" fill="#fde047"/></g>',
    },
    samiljeol: {
        planeColor: '#1d4ed8',
        badgeSvg:
            '<g transform="translate(12.5,11.5) scale(0.48)"><circle cx="12" cy="12" r="10.5" fill="#ffffff" stroke="#e5e7eb" stroke-width="1.2"/><path d="M12 3 A9 9 0 0 1 21 12 A4.5 4.5 0 0 1 12 12 A4.5 4.5 0 0 0 3 12 A9 9 0 0 1 12 3 Z" fill="#dc2626"/><path d="M12 21 A9 9 0 0 1 3 12 A4.5 4.5 0 0 1 12 12 A4.5 4.5 0 0 0 21 12 A9 9 0 0 1 12 21 Z" fill="#2563eb"/></g>',
    },
    'cherry-blossom': {
        planeColor: '#ec4899',
        badgeSvg:
            '<g transform="translate(12,11.5) scale(0.5)"><circle cx="12" cy="6" r="4" fill="#f9a8d4"/><circle cx="17.7" cy="10.1" r="4" fill="#f9a8d4"/><circle cx="15.5" cy="16.9" r="4" fill="#f9a8d4"/><circle cx="8.5" cy="16.9" r="4" fill="#f9a8d4"/><circle cx="6.3" cy="10.1" r="4" fill="#f9a8d4"/><circle cx="12" cy="12" r="2.8" fill="#fef08a"/></g>',
    },
    'children-day': {
        planeColor: '#0284c7',
        badgeSvg:
            '<g transform="translate(12.5,10) scale(0.52)"><ellipse cx="9" cy="9" rx="5.5" ry="6.5" fill="#38bdf8"/><ellipse cx="15.5" cy="11" rx="4.5" ry="5.5" fill="#fb7185"/></g>',
    },
    'buddha-day': {
        planeColor: '#d97706',
        badgeSvg:
            '<g transform="translate(12.5,10.5) scale(0.52)"><rect x="9" y="2.5" width="6" height="2.4" rx="1" fill="#d97706"/><ellipse cx="12" cy="11.5" rx="7" ry="6" fill="#fb7185" stroke="#fde68a" stroke-width="1.2"/></g>',
    },
    'memorial-day': {
        planeColor: '#52525b',
        badgeSvg:
            '<g transform="translate(12.5,11) scale(0.5)"><path d="M12 3 C7 3 6 9 10 12.5 L6.5 21 L10 19 L12 15 L14 19 L17.5 21 L14 12.5 C18 9 17 3 12 3 Z" fill="#18181b" stroke="#a1a1aa" stroke-width="1.2"/></g>',
    },
    'liberation-day': {
        planeColor: '#2563eb',
        badgeSvg:
            '<g transform="translate(12.5,11.5) scale(0.48)"><circle cx="12" cy="12" r="10.5" fill="#ffffff" stroke="#e5e7eb" stroke-width="1.2"/><path d="M12 3 A9 9 0 0 1 21 12 A4.5 4.5 0 0 1 12 12 A4.5 4.5 0 0 0 3 12 A9 9 0 0 1 12 3 Z" fill="#dc2626"/><path d="M12 21 A9 9 0 0 1 3 12 A4.5 4.5 0 0 1 12 12 A4.5 4.5 0 0 0 21 12 A9 9 0 0 1 12 21 Z" fill="#2563eb"/></g>',
    },
    chuseok: {
        planeColor: '#d97706',
        badgeSvg:
            '<g transform="translate(12,11.5) scale(0.5)"><circle cx="12" cy="12" r="9.5" fill="#fde047" stroke="#f59e0b" stroke-width="1.5"/><circle cx="9.2" cy="9.2" r="1.8" fill="#facc15"/><circle cx="14.8" cy="14" r="2.2" fill="#facc15"/></g>',
    },
    gaecheonjeol: {
        planeColor: '#ea580c',
        badgeSvg:
            '<g transform="translate(12,11) scale(0.52)"><path d="M12 2 L14.8 8.8 L21.5 7.5 L16.8 12.8 L19.2 18.5 L12 15.2 L4.8 18.5 L7.2 12.8 L2.5 7.5 L9.2 8.8 Z" fill="#ea580c" stroke="#fed7aa" stroke-width="1"/></g>',
    },
    'hangul-day': {
        planeColor: '#4f46e5',
        badgeSvg:
            '<g transform="translate(12,11.5) scale(0.5)"><circle cx="12" cy="12" r="10.5" fill="#4f46e5"/><text x="12" y="16.5" text-anchor="middle" font-size="13" font-weight="bold" fill="#ffffff" font-family="sans-serif">한</text></g>',
    },
    halloween: {
        planeColor: '#f97316',
        badgeSvg:
            '<g transform="translate(12,11) scale(0.52)"><path d="M12 3 L13.5 7" stroke="#15803d" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="12" cy="13.5" rx="8.5" ry="6.8" fill="#f97316"/><circle cx="9" cy="12.5" r="1.4" fill="#18181b"/><circle cx="15" cy="12.5" r="1.4" fill="#18181b"/></g>',
    },
    christmas: {
        planeColor: '#dc2626',
        badgeSvg:
            '<g transform="translate(0,-1) rotate(-14 6 6) scale(0.58)"><path d="M2 15 C3 6, 12 2, 20 7 L16.5 15 Z" fill="#dc2626"/><rect x="1" y="13.5" width="16.5" height="4.2" rx="2.1" fill="#f8fafc" stroke="#cbd5e1" stroke-width="0.9"/><circle cx="20.5" cy="9.5" r="2.6" fill="#f8fafc" stroke="#cbd5e1" stroke-width="0.9"/></g>',
    },
};

/**
 * 지정한 공휴일 ID에 맞는 동적 파비콘 SVG Data URI를 생성합니다.
 * null이면 기본 정적 파비콘 경로(`/favicon.svg`)를 반환합니다.
 */
export function buildFaviconHref(holidayId?: HolidayId | null): string {
    if (!holidayId) {
        return '/favicon.svg';
    }
    const config = HOLIDAY_FAVICON_CONFIG[holidayId];
    if (!config) {
        return '/favicon.svg';
    }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="64" height="64"><path d="${JPLAN_AIRPLANE_PATH}" fill="${config.planeColor}"/>${config.badgeSvg}</svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/**
 * 문서의 `<link rel="icon">`을 현재(또는 미리보기 중인) 공휴일 테마에 맞게 갱신합니다.
 * `previewHolidayId`가 명시되면 해당 공휴일 파비콘을 즉시 적용하고,
 * 없으면 오늘 날짜의 활성 공휴일을 자동으로 판별합니다.
 */
export function applyHolidayFavicon(previewHolidayId?: HolidayId | null): void {
    if (typeof document === 'undefined') return;

    const resolvedId: HolidayId | null =
        previewHolidayId && getHolidayById(previewHolidayId)
            ? previewHolidayId
            : (getActiveHoliday()?.theme.id ?? null);

    const href = buildFaviconHref(resolvedId);

    let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        link.type = 'image/svg+xml';
        document.head.appendChild(link);
    }

    if (link.getAttribute('href') !== href) {
        link.setAttribute('type', 'image/svg+xml');
        link.setAttribute('href', href);
    }
}
