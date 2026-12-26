import React from 'react';
import {
    formatHolidayDday,
    getActiveHoliday,
    getHolidayById,
    type HolidayId,
    type HolidayTheme,
} from '../../utils/holidays';
import { JPLAN_AIRPLANE_PATH } from '../../utils/holidayFavicon';

interface HolidayLogoProps {
    /** 지정하면 오늘 날짜 대신 해당 공휴일 테마로 고정 렌더링 (갤러리 미리보기용) */
    holidayId?: HolidayId | 'default' | null;
    /** true이면 작은 기념일 배지 라벨도 함께 표시 */
    showBadge?: boolean;
    /** 아이콘 크기 */
    size?: number;
    /** 텍스트 크기 클래스 */
    textClassName?: string;
    /** D-day 표기 여부 (헤더에서 자동 활성화 시 사용) */
    showDday?: boolean;
}

/**
 * 각 공휴일별로 지도 아이콘 위에 얹는 작은 SVG 데코레이션입니다.
 */
const HolidayBadgeSvg: React.FC<{ id: HolidayId }> = ({ id }) => {
    switch (id) {
        case 'christmas':
            return (
                // 산타 모자
                <svg viewBox="0 0 24 24" className="w-5 h-5 -top-2.5 -left-1.5 absolute -rotate-12 drop-shadow-sm pointer-events-none" aria-hidden="true">
                    <path d="M3 16 C4 8, 12 3, 20 8 L17 16 Z" fill="#dc2626" />
                    <path d="M18 7 C20 6, 22 8, 21 10" stroke="#dc2626" strokeWidth="2.5" strokeLinecap="round" fill="none" />
                    <rect x="2" y="14.5" width="16" height="4" rx="2" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="0.6" />
                    <circle cx="21" cy="10.5" r="2.2" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="0.6" />
                </svg>
            );
        case 'new-year':
            return (
                // 황금 반짝이 왕관/불꽃
                <svg viewBox="0 0 24 24" className="w-4.5 h-4.5 -top-2 -right-2 absolute drop-shadow-sm pointer-events-none" aria-hidden="true">
                    <path d="M12 2 L14.2 8.2 L20.5 9 L15.6 13 L17.1 19.2 L12 15.8 L6.9 19.2 L8.4 13 L3.5 9 L9.8 8.2 Z" fill="#f59e0b" stroke="#fef3c7" strokeWidth="0.8" />
                </svg>
            );
        case 'seollal':
            return (
                // 복주머니
                <svg viewBox="0 0 24 24" className="w-4.5 h-4.5 -top-2 -right-2 absolute drop-shadow-sm pointer-events-none" aria-hidden="true">
                    <path d="M7 7 C7 4, 17 4, 17 7 L19 15 C19 19, 15.5 21, 12 21 C8.5 21, 5 19, 5 15 Z" fill="#e11d48" />
                    <path d="M7 8 Q12 10 17 8" stroke="#fbbf24" strokeWidth="1.8" fill="none" strokeLinecap="round" />
                    <text x="12" y="16.5" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#fef08a">福</text>
                </svg>
            );
        case 'samiljeol':
        case 'liberation-day':
            return (
                // 태극 미니 배지
                <svg viewBox="0 0 24 24" className="w-4 h-4 -top-1.5 -right-1.5 absolute drop-shadow-sm pointer-events-none" aria-hidden="true">
                    <circle cx="12" cy="12" r="9.5" fill="#ffffff" stroke="#e5e7eb" strokeWidth="1" />
                    <path d="M12 4 A8 8 0 0 1 20 12 A4 4 0 0 1 12 12 A4 4 0 0 0 4 12 A8 8 0 0 1 12 4 Z" fill="#dc2626" />
                    <path d="M12 20 A8 8 0 0 1 4 12 A4 4 0 0 1 12 12 A4 4 0 0 0 20 12 A8 8 0 0 1 12 20 Z" fill="#2563eb" />
                </svg>
            );
        case 'cherry-blossom':
            return (
                // 벚꽃
                <svg viewBox="0 0 24 24" className="w-4.5 h-4.5 -top-2 -right-2 absolute drop-shadow-sm pointer-events-none" aria-hidden="true">
                    {[0, 72, 144, 216, 288].map((deg) => (
                        <ellipse
                            key={deg}
                            cx="12"
                            cy="6.5"
                            rx="3.2"
                            ry="5"
                            fill="#f9a8d4"
                            transform={`rotate(${deg} 12 12)`}
                        />
                    ))}
                    <circle cx="12" cy="12" r="2.4" fill="#fef08a" />
                </svg>
            );
        case 'children-day':
            return (
                // 풍선
                <svg viewBox="0 0 24 24" className="w-4.5 h-4.5 -top-2.5 -right-2 absolute drop-shadow-sm pointer-events-none" aria-hidden="true">
                    <ellipse cx="10" cy="9" rx="5" ry="6" fill="#38bdf8" />
                    <ellipse cx="15.5" cy="11" rx="4" ry="4.8" fill="#fb7185" />
                    <path d="M10 15 Q9 18 11 21" stroke="#64748b" strokeWidth="1" fill="none" />
                </svg>
            );
        case 'buddha-day':
            return (
                // 연등
                <svg viewBox="0 0 24 24" className="w-4.5 h-4.5 -top-2.5 -right-2 absolute drop-shadow-sm pointer-events-none" aria-hidden="true">
                    <rect x="9.5" y="3" width="5" height="2" rx="0.8" fill="#d97706" />
                    <ellipse cx="12" cy="11" rx="6.5" ry="5.5" fill="#fb7185" stroke="#fde68a" strokeWidth="1" />
                    <path d="M12 16.5 L10 21 M12 16.5 L14 21" stroke="#f59e0b" strokeWidth="1.2" strokeLinecap="round" />
                </svg>
            );
        case 'memorial-day':
            return (
                // 추모 검은 리본
                <svg viewBox="0 0 24 24" className="w-4 h-4 -top-1.5 -right-1.5 absolute drop-shadow-sm pointer-events-none" aria-hidden="true">
                    <path d="M12 4 C8 4 7 9 10 12 L7 20 L10 18.5 L12 14.5 L14 18.5 L17 20 L14 12 C17 9 16 4 12 4 Z" fill="#27272a" stroke="#71717a" strokeWidth="0.8" />
                </svg>
            );
        case 'chuseok':
            return (
                // 보름달
                <svg viewBox="0 0 24 24" className="w-4.5 h-4.5 -top-2 -right-2 absolute drop-shadow-sm pointer-events-none" aria-hidden="true">
                    <circle cx="12" cy="12" r="7.5" fill="#fde047" stroke="#f59e0b" strokeWidth="1" />
                    <circle cx="9.5" cy="9.5" r="1.4" fill="#facc15" />
                    <circle cx="14.5" cy="13.5" r="1.8" fill="#facc15" />
                </svg>
            );
        case 'gaecheonjeol':
            return (
                // 단풍잎
                <svg viewBox="0 0 24 24" className="w-4.5 h-4.5 -top-2 -right-2 absolute drop-shadow-sm pointer-events-none" aria-hidden="true">
                    <path d="M12 3 L14.5 9 L20 8 L16 12.5 L18 17 L12 14.5 L6 17 L8 12.5 L4 8 L9.5 9 Z" fill="#ea580c" stroke="#fed7aa" strokeWidth="0.6" />
                </svg>
            );
        case 'hangul-day':
            return (
                // 'ㅎ' 미니 배지
                <svg viewBox="0 0 24 24" className="w-4.5 h-4.5 -top-2 -right-2 absolute drop-shadow-sm pointer-events-none" aria-hidden="true">
                    <circle cx="12" cy="12" r="9.5" fill="#4f46e5" />
                    <text x="12" y="16" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#ffffff">한</text>
                </svg>
            );
        case 'halloween':
            return (
                // 미니 호박
                <svg viewBox="0 0 24 24" className="w-4.5 h-4.5 -top-2 -right-2 absolute drop-shadow-sm pointer-events-none" aria-hidden="true">
                    <path d="M12 4 L13 7" stroke="#15803d" strokeWidth="2" strokeLinecap="round" />
                    <ellipse cx="12" cy="13" rx="7.5" ry="6" fill="#f97316" />
                    <circle cx="9.5" cy="12" r="1.1" fill="#18181b" />
                    <circle cx="14.5" cy="12" r="1.1" fill="#18181b" />
                    <path d="M9 15.5 Q12 17.2 15 15.5" stroke="#18181b" strokeWidth="1.2" fill="none" strokeLinecap="round" />
                </svg>
            );
        default:
            return null;
    }
};

const PARTICLE_SEEDS = [
    { left: '6%', delay: '0s', dur: '3.1s', drift: '8px', spin: '160deg', size: 5 },
    { left: '24%', delay: '0.9s', dur: '3.6s', drift: '-10px', spin: '-140deg', size: 4 },
    { left: '46%', delay: '1.5s', dur: '2.9s', drift: '12px', spin: '180deg', size: 5 },
    { left: '68%', delay: '0.4s', dur: '3.4s', drift: '-7px', spin: '120deg', size: 4 },
    { left: '84%', delay: '1.9s', dur: '3.0s', drift: '9px', spin: '-150deg', size: 5 },
    { left: '94%', delay: '1.1s', dur: '3.5s', drift: '-11px', spin: '190deg', size: 4 },
];

const LogoParticles: React.FC<{ theme: HolidayTheme }> = ({ theme }) => {
    if (theme.particle === 'none' || theme.particleColors.length === 0) {
        return null;
    }

    return (
        <span className="pointer-events-none absolute -inset-x-2 -inset-y-2 overflow-hidden rounded-lg" aria-hidden="true">
            {PARTICLE_SEEDS.map((seed, idx) => {
                const color = theme.particleColors[idx % theme.particleColors.length];
                const baseStyle = {
                    left: seed.left,
                    '--delay': seed.delay,
                    '--dur': seed.dur,
                    '--drift-x': seed.drift,
                    '--spin': seed.spin,
                } as React.CSSProperties;

                if (theme.particle === 'snow') {
                    return (
                        <span
                            key={idx}
                            className="jplan-logo-fall absolute top-0 rounded-full shadow-[0_0_4px_rgba(255,255,255,0.7)]"
                            style={{ ...baseStyle, width: seed.size, height: seed.size, backgroundColor: color }}
                        />
                    );
                }

                if (theme.particle === 'petal' || theme.particle === 'leaf') {
                    return (
                        <span
                            key={idx}
                            className="jplan-logo-fall absolute top-0"
                            style={{
                                ...baseStyle,
                                width: seed.size + 1,
                                height: Math.max(3, seed.size - 1),
                                borderRadius: theme.particle === 'petal' ? '80% 10% 80% 10%' : '20% 80% 20% 80%',
                                backgroundColor: color,
                            }}
                        />
                    );
                }

                if (theme.particle === 'lantern' || theme.particle === 'ghost' || theme.particle === 'heart') {
                    return (
                        <span
                            key={idx}
                            className="jplan-logo-float absolute bottom-0 text-[9px] leading-none"
                            style={{ ...baseStyle, color }}
                        >
                            {theme.particle === 'heart' ? '●' : theme.particle === 'lantern' ? '✦' : '•'}
                        </span>
                    );
                }

                // sparkle / firework
                return (
                    <span
                        key={idx}
                        className="jplan-logo-sparkle absolute text-[9px] leading-none"
                        style={{
                            ...baseStyle,
                            top: idx % 2 === 0 ? '4%' : '58%',
                            color,
                        }}
                    >
                        {theme.particle === 'firework' ? '✦' : '✧'}
                    </span>
                );
            })}
        </span>
    );
};

/**
 * 공휴일(D-7 ~ 당일)마다 작은 아이콘과 가벼운 파티클 애니메이션이 추가되는 J-Plan 로고 컴포넌트입니다.
 */
const HolidayLogo: React.FC<HolidayLogoProps> = ({
    holidayId,
    showBadge = false,
    size = 28,
    textClassName = 'font-bold text-xl tracking-tight',
    showDday = false,
}) => {
    const resolvedMatch =
        holidayId === 'default'
            ? null
            : holidayId
              ? (() => {
                    const t = getHolidayById(holidayId);
                    return t ? { theme: t, daysUntil: 0 } : null;
                })()
              : getActiveHoliday();

    const activeTheme = resolvedMatch?.theme ?? null;
    const accentClass = activeTheme?.accentClass ?? 'text-sky-600 dark:text-sky-400';

    return (
        <span className={`relative inline-flex items-center space-x-2 select-none ${accentClass}`}>
            {activeTheme && <LogoParticles theme={activeTheme} />}
            <span className="relative inline-flex items-center justify-center shrink-0">
                <svg
                    viewBox="0 0 24 24"
                    width={size}
                    height={size}
                    fill="currentColor"
                    aria-hidden="true"
                >
                    <path d={JPLAN_AIRPLANE_PATH} />
                </svg>
                {activeTheme && <HolidayBadgeSvg id={activeTheme.id} />}
            </span>
            <span className={`relative z-10 ${textClassName}`}>J-Plan</span>
            {activeTheme && showBadge && (
                <span className="relative z-10 hidden sm:inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-bold leading-none bg-current/10 border border-current/25 whitespace-nowrap">
                    {activeTheme.badgeLabel}
                    {showDday && resolvedMatch && !holidayId ? ` · ${formatHolidayDday(resolvedMatch.daysUntil)}` : ''}
                </span>
            )}
        </span>
    );
};

export default HolidayLogo;
