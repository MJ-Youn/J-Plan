import { AUTH_COOKIE_NAME, getCookieValue, getJwtSecretBytes, verifyHs256Jwt } from './api/_utils/security';

/**
 * API 요청에 대한 인증을 처리하는 미들웨어입니다.
 * /api/data/* 및 /api/admin/* 경로에 대해 HS256 JWT 토큰을 검증합니다.
 *
 * @author 윤명준 (MJ Yun)
 * @since 2026-05-06
 */
export const onRequest = async (context: any) => {
    const { request, env, next } = context;
    const url = new URL(request.url);

    // 데이터 및 관리자 API 보호
    if (!url.pathname.startsWith('/api/data/') && !url.pathname.startsWith('/api/admin/')) {
        return next();
    }

    const token = getCookieValue(request, AUTH_COOKIE_NAME);
    if (!token) {
        return new Response(JSON.stringify({ error: '로그인이 필요합니다.' }), {
            status: 401,
            headers: { 'Content-Type': 'application/json' },
        });
    }

    try {
        // 환경 변수 누락 시 500으로 즉시 실패 처리 (Fail-Closed)
        getJwtSecretBytes(env);
    } catch {
        return new Response(JSON.stringify({ error: '서버 보안 설정이 누락되었습니다.' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' },
        });
    }

    try {
        const payload = await verifyHs256Jwt(token, env);

        // 사용자 정보를 data 객체에 저장하여 핸들러에서 접근 가능하게 함
        context.data = context.data || {};
        context.data.user = payload;

        return next();
    } catch {
        return new Response(JSON.stringify({ error: '유효하지 않은 세션입니다.' }), {
            status: 401,
            headers: { 'Content-Type': 'application/json' },
        });
    }
};
