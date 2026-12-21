interface NoticeContext {
    env: {
        SYSTEM_NOTICE?: string;
        SYSTEM_NOTICE_LEVEL?: string;
    };
}

/**
 * 서비스 긴급 공지 / 점검 안내 배너 정보를 반환합니다.
 * Cloudflare Pages 환경변수 SYSTEM_NOTICE 설정 시 모든 사용자에게 상단 배너로 노출됩니다.
 */
export async function onRequestGet(context: NoticeContext) {
    const raw = context.env.SYSTEM_NOTICE?.trim();
    if (!raw) {
        return new Response(JSON.stringify({ notice: null }), {
            headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=60' },
        });
    }

    const level = context.env.SYSTEM_NOTICE_LEVEL === 'warning' || context.env.SYSTEM_NOTICE_LEVEL === 'error'
        ? context.env.SYSTEM_NOTICE_LEVEL
        : 'info';

    return new Response(
        JSON.stringify({
            notice: {
                id: `notice_${raw.slice(0, 24)}`,
                message: raw,
                level,
            },
        }),
        {
            headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=60' },
        },
    );
}
