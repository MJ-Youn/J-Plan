/**
 * 전역 런타임 에러 및 처리되지 않은 Promise 거부를 /api/logs로 전송합니다.
 * DEV 모드에서는 콘솔에만 기록하고 네트워크 전송은 생략합니다.
 */
export function initGlobalErrorLogger(): void {
    if (typeof window === 'undefined') return;

    const sendLog = (payload: { level: 'error' | 'warn'; message: string; stack?: string }) => {
        if (import.meta.env.DEV || !navigator.onLine) return;
        void fetch('/api/logs', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                ...payload,
                path: window.location.pathname,
            }),
        }).catch(() => {
            // 로깅 실패는 무시
        });
    };

    window.addEventListener('error', (event) => {
        sendLog({
            level: 'error',
            message: event.message || 'Uncaught window error',
            stack: event.error instanceof Error ? event.error.stack : undefined,
        });
    });

    window.addEventListener('unhandledrejection', (event) => {
        const reason = event.reason;
        sendLog({
            level: 'error',
            message: reason instanceof Error ? reason.message : String(reason || 'Unhandled rejection'),
            stack: reason instanceof Error ? reason.stack : undefined,
        });
    });
}
