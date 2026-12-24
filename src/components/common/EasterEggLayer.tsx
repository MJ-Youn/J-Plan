import React, { useEffect, useState } from 'react';
import { Plane, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useEasterEggStore } from '../../store/easterEggStore';

const CONFETTI_PIECES = Array.from({ length: 24 }, (_, idx) => {
    const colors = ['#f59e0b', '#fb7185', '#38bdf8', '#4ade80', '#a78bfa', '#fde047'];
    return {
        id: idx,
        left: `${(idx * 4.2 + 2) % 98}%`,
        delay: `${(idx % 6) * 0.12}s`,
        dur: `${2.2 + (idx % 5) * 0.3}s`,
        driftX: `${(idx % 2 === 0 ? 1 : -1) * (18 + (idx % 4) * 14)}px`,
        rot: `${(idx % 2 === 0 ? 1 : -1) * (360 + (idx % 3) * 180)}deg`,
        color: colors[idx % colors.length],
        size: idx % 3 === 0 ? 9 : 7,
    };
});

const WEATHER_DROPS = Array.from({ length: 20 }, (_, idx) => ({
    id: idx,
    left: `${(idx * 5.1 + 1) % 98}%`,
    delay: `${(idx % 5) * 0.15}s`,
    dur: `${0.9 + (idx % 4) * 0.25}s`,
}));

/**
 * 전역 이스터에그 효과(비행기 이륙, 콘페티, 날씨 파티클, 무지개, 레트로 공항 전광판, 토스트)를
 * 렌더링하는 단일 오버레이 레이어입니다.
 * 모든 그래픽은 pointer-events-none으로 처리하여 스크롤/드래그/지도 조작을 방해하지 않습니다.
 */
const EasterEggLayer: React.FC = () => {
    const {
        toast,
        clearToast,
        planeTriggerCount,
        confettiTriggerCount,
        rainbowTriggerCount,
        weatherEffect,
        weatherEffectKey,
        isRetroBoardOpen,
        closeRetroBoard,
    } = useEasterEggStore();

    const [donePlaneCount, setDonePlaneCount] = useState(0);
    const [doneConfettiCount, setDoneConfettiCount] = useState(0);
    const [doneRainbowCount, setDoneRainbowCount] = useState(0);
    const [doneWeatherKey, setDoneWeatherKey] = useState(0);

    const showPlane = planeTriggerCount > donePlaneCount;
    const showConfetti = confettiTriggerCount > doneConfettiCount;
    const showRainbow = rainbowTriggerCount > doneRainbowCount;
    const activeWeather = weatherEffectKey > doneWeatherKey ? weatherEffect : null;

    useEffect(() => {
        if (!toast) return;
        const timer = window.setTimeout(clearToast, toast.durationMs ?? 3800);
        return () => window.clearTimeout(timer);
    }, [toast, clearToast]);

    useEffect(() => {
        if (planeTriggerCount === 0) return;
        const target = planeTriggerCount;
        const timer = window.setTimeout(() => setDonePlaneCount(target), 2600);
        return () => window.clearTimeout(timer);
    }, [planeTriggerCount]);

    useEffect(() => {
        if (confettiTriggerCount === 0) return;
        const target = confettiTriggerCount;
        const timer = window.setTimeout(() => setDoneConfettiCount(target), 3200);
        return () => window.clearTimeout(timer);
    }, [confettiTriggerCount]);

    useEffect(() => {
        if (rainbowTriggerCount === 0) return;
        const target = rainbowTriggerCount;
        const timer = window.setTimeout(() => setDoneRainbowCount(target), 2000);
        return () => window.clearTimeout(timer);
    }, [rainbowTriggerCount]);

    useEffect(() => {
        if (weatherEffectKey === 0 || !weatherEffect) return;
        const target = weatherEffectKey;
        const timer = window.setTimeout(() => setDoneWeatherKey(target), 2400);
        return () => window.clearTimeout(timer);
    }, [weatherEffect, weatherEffectKey]);

    return (
        <div className="print:hidden">
            {/* 비행기 이륙 애니메이션 */}
            {showPlane && (
                <div
                    key={`plane-${planeTriggerCount}`}
                    className="fixed inset-0 pointer-events-none z-[70] overflow-hidden"
                    aria-hidden="true"
                >
                    <div className="jplan-plane-takeoff absolute bottom-16 left-0 flex items-center gap-2 text-amber-500 drop-shadow-lg">
                        <span className="w-24 sm:w-36 h-0.5 bg-gradient-to-r from-transparent via-amber-400/70 to-amber-500 rounded-full" />
                        <Plane size={34} className="fill-amber-400 text-amber-600 rotate-45" />
                    </div>
                </div>
            )}

            {/* 콘페티 */}
            {showConfetti && (
                <div
                    key={`confetti-${confettiTriggerCount}`}
                    className="fixed inset-0 pointer-events-none z-[65] overflow-hidden"
                    aria-hidden="true"
                >
                    {CONFETTI_PIECES.map((p) => (
                        <span
                            key={p.id}
                            className="jplan-confetti-fall absolute top-0 rounded-sm"
                            style={
                                {
                                    left: p.left,
                                    width: p.size,
                                    height: p.size * 0.65,
                                    backgroundColor: p.color,
                                    '--delay': p.delay,
                                    '--dur': p.dur,
                                    '--confetti-x': p.driftX,
                                    '--confetti-rot': p.rot,
                                } as React.CSSProperties
                            }
                        />
                    ))}
                </div>
            )}

            {/* 테마 토글 연타 무지개 */}
            {showRainbow && (
                <div
                    key={`rainbow-${rainbowTriggerCount}`}
                    className="fixed inset-0 pointer-events-none z-[64] overflow-hidden"
                    aria-hidden="true"
                >
                    <div
                        className="jplan-rainbow-sweep absolute inset-y-0 w-1/2 opacity-50"
                        style={{
                            background:
                                'linear-gradient(90deg, transparent, rgba(239,68,68,0.28), rgba(245,158,11,0.28), rgba(34,197,94,0.28), rgba(59,130,246,0.28), rgba(168,85,247,0.28), transparent)',
                        }}
                    />
                </div>
            )}

            {/* 날씨 아이콘 클릭 효과 */}
            {activeWeather && (
                <div
                    key={`weather-${weatherEffectKey}`}
                    className="fixed inset-0 pointer-events-none z-[63] overflow-hidden"
                    aria-hidden="true"
                >
                    {activeWeather === 'rain' &&
                        WEATHER_DROPS.map((d) => (
                            <span
                                key={d.id}
                                className="jplan-rain-drop absolute top-0 w-0.5 h-5 rounded-full bg-sky-400/75"
                                style={
                                    {
                                        left: d.left,
                                        '--delay': d.delay,
                                        '--dur': d.dur,
                                    } as React.CSSProperties
                                }
                            />
                        ))}
                    {activeWeather === 'snow' &&
                        WEATHER_DROPS.map((d) => (
                            <span
                                key={d.id}
                                className="jplan-confetti-fall absolute top-0 w-2 h-2 rounded-full bg-white shadow-[0_0_6px_rgba(186,230,253,0.95)]"
                                style={
                                    {
                                        left: d.left,
                                        '--delay': d.delay,
                                        '--dur': `${1.8 + (d.id % 4) * 0.35}s`,
                                        '--confetti-x': `${(d.id % 2 === 0 ? 1 : -1) * 18}px`,
                                        '--confetti-rot': '120deg',
                                    } as React.CSSProperties
                                }
                            />
                        ))}
                    {activeWeather === 'sunny' && (
                        <div className="jplan-sun-pulse fixed top-12 right-8 w-40 h-40 rounded-full bg-amber-300/35 blur-2xl" />
                    )}
                </div>
            )}

            {/* 코나미 커맨드 / 모바일 비밀 제스처 레트로 공항 전광판 배너 */}
            {isRetroBoardOpen && (
                <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
                    <div className="jplan-flip-in w-full max-w-md rounded-2xl bg-zinc-950 border-2 border-amber-500/70 text-amber-400 shadow-2xl overflow-hidden font-mono">
                        <div className="flex items-center justify-between px-4 py-2.5 bg-zinc-900 border-b border-amber-500/30">
                            <span className="text-xs font-bold tracking-widest uppercase">
                                ✈ Departure Board · Secret Gate
                            </span>
                            <button
                                type="button"
                                onClick={closeRetroBoard}
                                className="p-1 rounded hover:bg-zinc-800 text-amber-300"
                                aria-label="전광판 닫기"
                            >
                                <X size={16} />
                            </button>
                        </div>
                        <div className="p-5 space-y-3 text-sm">
                            <div className="grid grid-cols-[1fr_auto] gap-2 border-b border-dashed border-amber-500/30 pb-2">
                                <div>
                                    <div className="text-[10px] text-amber-200/70">FLIGHT</div>
                                    <div className="text-lg font-bold tracking-wider">JP-2026</div>
                                </div>
                                <div className="text-right">
                                    <div className="text-[10px] text-amber-200/70">STATUS</div>
                                    <div className="text-lg font-bold text-emerald-400 animate-pulse">BOARDING</div>
                                </div>
                            </div>
                            <p className="text-xs text-amber-100/90 leading-relaxed font-sans">
                                비밀 커맨드 해제 완료! 비행기 모드 ON ✈️
                                <br />
                                오늘은 현실의 일정은 잠시 두고, 다음 여행을 꿈꿔볼 시간입니다.
                            </p>
                            <div className="flex items-center gap-2 pt-2 font-sans">
                                <Link
                                    to="/logos"
                                    onClick={closeRetroBoard}
                                    className="flex-1 text-center py-2 px-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs transition-colors"
                                >
                                    로고 박물관 구경하기
                                </Link>
                                <button
                                    type="button"
                                    onClick={closeRetroBoard}
                                    className="py-2 px-3 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-amber-200 font-semibold text-xs transition-colors"
                                >
                                    닫기
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* 전역 이스터에그 토스트 */}
            {toast && (
                <div
                    role="status"
                    aria-live="polite"
                    className="fixed bottom-16 sm:bottom-14 left-1/2 -translate-x-1/2 z-[75] w-[calc(100%-2rem)] max-w-sm pointer-events-auto"
                >
                    <div className="flex items-start gap-2.5 px-4 py-3 rounded-2xl bg-zinc-900/95 dark:bg-zinc-800/95 text-white border border-amber-500/40 shadow-xl backdrop-blur-md">
                        <span className="text-xl leading-none shrink-0 mt-0.5">{toast.emoji}</span>
                        <div className="min-w-0 flex-1 space-y-0.5">
                            <p className="text-xs sm:text-sm font-bold text-amber-300">{toast.title}</p>
                            {toast.message && <p className="text-xs text-zinc-200 leading-snug">{toast.message}</p>}
                            {toast.actionLabel && toast.actionPath && (
                                <Link
                                    to={toast.actionPath}
                                    onClick={clearToast}
                                    className="inline-flex items-center gap-1 mt-1.5 px-2.5 py-1 rounded-md bg-amber-500 hover:bg-amber-400 text-zinc-950 text-[11px] font-bold transition-colors"
                                >
                                    {toast.actionLabel}
                                </Link>
                            )}
                        </div>
                        <button
                            type="button"
                            onClick={clearToast}
                            className="p-0.5 text-zinc-400 hover:text-white shrink-0"
                            aria-label="알림 닫기"
                        >
                            <X size={14} />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default EasterEggLayer;
