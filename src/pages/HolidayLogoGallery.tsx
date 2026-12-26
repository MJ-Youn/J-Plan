import React from 'react';
import { ArrowLeft, CalendarDays, Eye, RotateCcw, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import HolidayLogo from '../components/common/HolidayLogo';
import { useEasterEggStore } from '../store/easterEggStore';
import {
    formatHolidayDday,
    getActiveHoliday,
    getHolidayDateLabel,
    HOLIDAY_THEMES,
    type HolidayId,
} from '../utils/holidays';

/**
 * 모든 공휴일 로고 테마와 애니메이션을 한눈에 확인하고,
 * 상단 헤더에 임시로 미리보기 적용할 수 있는 이스터에그 갤러리 페이지입니다.
 */
const HolidayLogoGallery: React.FC = () => {
    const { previewHolidayId, setPreviewHolidayId, showToast, triggerConfetti } = useEasterEggStore();
    const today = new Date();
    const year = today.getFullYear();
    const activeMatch = getActiveHoliday(today);

    const handlePreview = (id: HolidayId | null, name: string) => {
        setPreviewHolidayId(id);
        if (id) {
            showToast({
                emoji: '🎨',
                title: `${name} 로고 미리보기 적용됨`,
                message: '상단 헤더의 J-Plan 로고를 확인해 보세요!',
                durationMs: 2600,
            });
        } else {
            showToast({
                emoji: '🔄',
                title: '오늘 날짜 기본 로고로 복원됨',
                durationMs: 2000,
            });
        }
    };

    return (
        <div className="h-full overflow-y-auto overscroll-contain">
            <div className="max-w-5xl mx-auto w-full pb-20 space-y-6">
                {/* 상단 헤더 */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                        <Link
                            to="/travels"
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-500 hover:text-sky-600 dark:text-gray-400 dark:hover:text-sky-400 transition-colors"
                        >
                            <ArrowLeft size={14} />
                            <span>내 여행 일정으로 돌아가기</span>
                        </Link>
                        <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
                            <Sparkles className="text-sky-500 dark:text-sky-400" size={26} />
                            <span>J-Plan 로고 박물관</span>
                        </h1>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                            공휴일 <strong>7일 전(D-7)부터 당일</strong>까지 상단 로고와 <strong>브라우저 파비콘</strong>이 자동으로 변신해요.
                            카드의 미리보기를 눌러 헤더와 파비콘에 바로 적용해 볼 수 있습니다.
                        </p>
                    </div>

                    <div className="flex items-center gap-2 self-start sm:self-center">
                        {previewHolidayId && (
                            <button
                                type="button"
                                onClick={() => handlePreview(null, '기본')}
                                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 transition-colors"
                            >
                                <RotateCcw size={14} />
                                <span>미리보기 해제</span>
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={() => {
                                triggerConfetti();
                                showToast({
                                    emoji: '🎉',
                                    title: '숨은 로고 박물관 발견!',
                                    message: '당신은 진정한 J-Plan 탐험가입니다.',
                                });
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-sky-600 hover:bg-sky-700 text-white transition-colors"
                        >
                            <Sparkles size={14} />
                            <span>축하 터뜨리기</span>
                        </button>
                    </div>
                </div>

                {/* 현재 적용 중인 로고 배너 */}
                <div className="rounded-2xl border border-sky-200 dark:border-sky-800/70 bg-sky-50/70 dark:bg-sky-950/30 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-700 dark:text-sky-400">
                            <CalendarDays size={14} />
                            <span>
                                {activeMatch
                                    ? `오늘의 자동 로고 · ${activeMatch.theme.name} (${formatHolidayDday(activeMatch.daysUntil)})`
                                    : '오늘의 자동 로고 · 기본 J-Plan'}
                            </span>
                        </div>
                        <p className="text-xs text-gray-600 dark:text-gray-300">
                            {activeMatch
                                ? activeMatch.theme.greeting
                                : '지금은 공휴일 D-7 기간이 아니라 기본 로고가 표시됩니다.'}
                        </p>
                    </div>
                    <div className="px-5 py-3 rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 inline-flex items-center justify-center shrink-0">
                        <HolidayLogo
                            holidayId={activeMatch ? activeMatch.theme.id : 'default'}
                            showBadge={!!activeMatch}
                            showDday
                            size={28}
                        />
                    </div>
                </div>

                {/* 로고 카드 그리드 */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {/* 기본 로고 카드 */}
                    <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-800/60 overflow-hidden flex flex-col">
                        <div className="grid grid-cols-2 border-b border-gray-100 dark:border-gray-800">
                            <div className="bg-white py-6 px-3 flex items-center justify-center">
                                <HolidayLogo holidayId="default" size={24} textClassName="font-bold text-base tracking-tight" />
                            </div>
                            <div className="bg-slate-900 py-6 px-3 flex items-center justify-center">
                                <HolidayLogo holidayId="default" size={24} textClassName="font-bold text-base tracking-tight" />
                            </div>
                        </div>
                        <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                            <div>
                                <div className="flex items-center justify-between gap-2 mb-1">
                                    <h2 className="font-bold text-base">기본 로고</h2>
                                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 font-medium">
                                        평상시
                                    </span>
                                </div>
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                    공휴일 D-7 기간 외 평상시에 노출되는 기본 J-Plan 로고입니다.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* 공휴일 테마 카드 목록 */}
                    {HOLIDAY_THEMES.map((theme) => {
                        const isToday = activeMatch?.theme.id === theme.id;
                        const isPreviewing = previewHolidayId === theme.id;
                        return (
                            <div
                                key={theme.id}
                                className={`rounded-2xl border overflow-hidden flex flex-col transition-all ${
                                    isPreviewing
                                        ? 'border-sky-500 ring-2 ring-sky-500/30 bg-sky-50/30 dark:bg-sky-950/20'
                                        : 'border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-800/60'
                                }`}
                            >
                                {/* 라이트 / 다크 동시 미리보기 */}
                                <div className="grid grid-cols-2 border-b border-gray-100 dark:border-gray-800">
                                    <div className="bg-white py-6 px-3 flex items-center justify-center overflow-hidden">
                                        <HolidayLogo
                                            holidayId={theme.id}
                                            size={24}
                                            textClassName="font-bold text-base tracking-tight"
                                        />
                                    </div>
                                    <div className="bg-slate-900 py-6 px-3 flex items-center justify-center overflow-hidden">
                                        <HolidayLogo
                                            holidayId={theme.id}
                                            size={24}
                                            textClassName="font-bold text-base tracking-tight"
                                        />
                                    </div>
                                </div>

                                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                                    <div className="space-y-1.5">
                                        <div className="flex items-center justify-between gap-2">
                                            <h2 className="font-bold text-base flex items-center gap-1.5">
                                                <span>{theme.name}</span>
                                                {isToday && (
                                                    <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-sky-100 dark:bg-sky-900/60 text-sky-700 dark:text-sky-300 font-bold">
                                                        오늘 적용
                                                    </span>
                                                )}
                                            </h2>
                                            <span className="text-[11px] font-mono text-gray-500 dark:text-gray-400">
                                                {getHolidayDateLabel(theme, year)}
                                            </span>
                                        </div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">{theme.periodLabel}</p>
                                        <p className="text-xs text-gray-700 dark:text-gray-300">{theme.greeting}</p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => handlePreview(isPreviewing ? null : theme.id, theme.name)}
                                        className={`w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors touch-manipulation ${
                                            isPreviewing
                                                ? 'bg-sky-600 text-white hover:bg-sky-700'
                                                : 'bg-gray-100 hover:bg-sky-50 dark:bg-gray-700/70 dark:hover:bg-sky-950/50 text-gray-700 dark:text-gray-200 hover:text-sky-700 dark:hover:text-sky-300'
                                        }`}
                                    >
                                        <Eye size={13} />
                                        <span>{isPreviewing ? '헤더 · 파비콘 미리보기 중 (해제)' : '헤더 · 파비콘 미리보기'}</span>
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default HolidayLogoGallery;
