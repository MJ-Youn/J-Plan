import { create } from 'zustand';
import type { HolidayId } from '../utils/holidays';

export type EasterEggWeatherEffect = 'rain' | 'snow' | 'sunny' | 'cloud' | null;

export interface EasterEggToast {
    id: number;
    emoji: string;
    title: string;
    message?: string;
    actionLabel?: string;
    actionPath?: string;
    durationMs?: number;
}

interface EasterEggState {
    /** 갤러리에서 헤더 로고를 임시로 미리보기할 때 사용하는 공휴일 ID */
    previewHolidayId: HolidayId | null;
    setPreviewHolidayId: (id: HolidayId | null) => void;

    /** 활성 토스트 */
    toast: EasterEggToast | null;
    showToast: (payload: Omit<EasterEggToast, 'id'>) => void;
    clearToast: () => void;

    /** 비행기 이륙 애니메이션 트리거 카운터 */
    planeTriggerCount: number;
    triggerPlaneTakeoff: () => void;

    /** 콘페티 애니메이션 트리거 카운터 */
    confettiTriggerCount: number;
    triggerConfetti: () => void;

    /** 무지개/별똥별 효과 (테마 토글 연타) */
    rainbowTriggerCount: number;
    triggerRainbow: () => void;

    /** 날씨 아이콘 클릭 효과 */
    weatherEffect: EasterEggWeatherEffect;
    weatherEffectKey: number;
    triggerWeatherEffect: (effect: Exclude<EasterEggWeatherEffect, null>) => void;

    /** 코나미 커맨드 / 모바일 비밀 제스처 공항 전광판 배너 */
    isRetroBoardOpen: boolean;
    openRetroBoard: () => void;
    closeRetroBoard: () => void;
}

let toastSeq = 0;

/**
 * 전역 이스터에그 효과(토스트, 비행기, 콘페티, 날씨, 전광판, 로고 미리보기)를 관리하는 Zustand 스토어입니다.
 */
export const useEasterEggStore = create<EasterEggState>((set) => ({
    previewHolidayId: null,
    setPreviewHolidayId: (id) => set({ previewHolidayId: id }),

    toast: null,
    showToast: (payload) => {
        toastSeq += 1;
        set({
            toast: {
                id: toastSeq,
                ...payload,
            },
        });
    },
    clearToast: () => set({ toast: null }),

    planeTriggerCount: 0,
    triggerPlaneTakeoff: () => set((s) => ({ planeTriggerCount: s.planeTriggerCount + 1 })),

    confettiTriggerCount: 0,
    triggerConfetti: () => set((s) => ({ confettiTriggerCount: s.confettiTriggerCount + 1 })),

    rainbowTriggerCount: 0,
    triggerRainbow: () => set((s) => ({ rainbowTriggerCount: s.rainbowTriggerCount + 1 })),

    weatherEffect: null,
    weatherEffectKey: 0,
    triggerWeatherEffect: (effect) =>
        set((s) => ({
            weatherEffect: effect,
            weatherEffectKey: s.weatherEffectKey + 1,
        })),

    isRetroBoardOpen: false,
    openRetroBoard: () => set({ isRetroBoardOpen: true }),
    closeRetroBoard: () => set({ isRetroBoardOpen: false }),
}));
