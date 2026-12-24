const COORD_PATTERN = /^-?\d+(\.\d+)?,-?\d+(\.\d+)?$/;
const ALLOWED_PRIORITIES = new Set(['RECOMMEND', 'TIME', 'DISTANCE']);

/**
 * Kakao Mobility Directions API 프록시 핸들러입니다.
 * 클라이언트의 CORS 문제를 해결하고 API 키를 보호합니다.
 *
 * @author 윤명준 (MJ Yun)
 * @since 2026. 05. 07.
 */
export async function onRequestGet(context: any) {
    const { request, env } = context;
    const url = new URL(request.url);
    const origin = url.searchParams.get('origin')?.trim() || '';
    const destination = url.searchParams.get('destination')?.trim() || '';
    const rawPriority = (url.searchParams.get('priority') || 'RECOMMEND').trim().toUpperCase();
    const priority = ALLOWED_PRIORITIES.has(rawPriority) ? rawPriority : 'RECOMMEND';

    const KAKAO_KEY = env.KAKAO_REST_API_KEY;

    if (!KAKAO_KEY) {
        return new Response(JSON.stringify({ error: 'Kakao API Key가 설정되지 않았습니다.' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' },
        });
    }

    if (!origin || !destination) {
        return new Response(JSON.stringify({ error: 'origin과 destination 파라미터가 필요합니다.' }), {
            status: 400,
            headers: { 'Content-Type': 'application/json' },
        });
    }

    if (!COORD_PATTERN.test(origin) || !COORD_PATTERN.test(destination)) {
        return new Response(JSON.stringify({ error: '좌표 파라미터 형식이 올바르지 않습니다.' }), {
            status: 400,
            headers: { 'Content-Type': 'application/json' },
        });
    }

    const reqOrigin = request.headers.get('Origin');
    if (reqOrigin && reqOrigin !== url.origin) {
        return new Response(JSON.stringify({ error: '허용되지 않은 출처입니다.' }), {
            status: 403,
            headers: { 'Content-Type': 'application/json' },
        });
    }

    const kakaoParams = new URLSearchParams({ origin, destination, priority });
    const kakaoUrl = `https://apis-navi.kakaomobility.com/v1/directions?${kakaoParams.toString()}`;
    const cacheKey = new Request(url.toString(), { method: 'GET' });
    const cache = typeof caches !== 'undefined' ? (caches as unknown as { default: Cache }).default : null;

    if (cache) {
        const cached = await cache.match(cacheKey);
        if (cached) {
            return cached;
        }
    }

    try {
        const res = await fetch(kakaoUrl, {
            headers: {
                Authorization: `KakaoAK ${KAKAO_KEY}`,
            },
        });

        const data = await res.json();
        const response = new Response(JSON.stringify(data), {
            headers: {
                'Content-Type': 'application/json',
                'Cache-Control': 'public, max-age=3600',
            },
        });

        if (cache && res.ok) {
            context.waitUntil?.(cache.put(cacheKey, response.clone()));
        }

        return response;
    } catch (err) {
        console.error('[KakaoDirections] Proxy error:', err);
        return new Response(JSON.stringify({ error: 'Kakao API 호출 중 오류가 발생했습니다.' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' },
        });
    }
}
