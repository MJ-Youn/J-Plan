import { useEffect, useRef } from 'react';

const KONAMI_SEQUENCE = [
    'ArrowUp',
    'ArrowUp',
    'ArrowDown',
    'ArrowDown',
    'ArrowLeft',
    'ArrowRight',
    'ArrowLeft',
    'ArrowRight',
    'b',
    'a',
];

/**
 * 데스크톱에서 코나미 커맨드(↑↑↓↓←→←→BA) 입력을 감지하는 훅입니다.
 * 모바일에서는 로고 길게 누르기 등 별도 제스처로 동일한 콜백을 연결합니다.
 */
export function useKonamiCode(onUnlock: () => void): void {
    const indexRef = useRef(0);
    const callbackRef = useRef(onUnlock);

    useEffect(() => {
        callbackRef.current = onUnlock;
    }, [onUnlock]);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            const target = e.target as HTMLElement | null;
            if (
                target &&
                (target.tagName === 'INPUT' ||
                    target.tagName === 'TEXTAREA' ||
                    target.isContentEditable)
            ) {
                return;
            }

            const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
            const expected = KONAMI_SEQUENCE[indexRef.current];

            if (key === expected) {
                indexRef.current += 1;
                if (indexRef.current === KONAMI_SEQUENCE.length) {
                    indexRef.current = 0;
                    callbackRef.current();
                }
            } else {
                indexRef.current = key === KONAMI_SEQUENCE[0] ? 1 : 0;
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);
}
