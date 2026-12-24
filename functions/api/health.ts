import { isAdminUser, type AdminContextUser } from './_utils/adminAuth';
import { AUTH_COOKIE_NAME, getCookieValue, verifyHs256Jwt } from './_utils/security';

interface HealthContext {
    request: Request;
    env: {
        DB?: D1Database;
        STORAGE?: R2Bucket;
        JWT_SECRET?: string;
        ADMIN_EMAILS?: string;
        GOOGLE_CLIENT_ID?: string;
        GOOGLE_CLIENT_SECRET?: string;
        KAKAO_REST_API_KEY?: string;
        TURNSTILE_SECRET_KEY?: string;
    };
}

/**
 * 서비스 및 인프라 상태를 점검하는 헬스체크 엔드포인트입니다.
 * 비인증 요청에는 최소 상태({ status, timestamp })만 반환하고,
 * 세부 바인딩·환경변수 구성 여부는 인증된 관리자에게만 반환합니다.
 */
export async function onRequestGet(context: HealthContext) {
    const { request, env } = context;
    let dbOk = false;
    let r2Ok = false;

    if (env.DB) {
        try {
            await env.DB.prepare('SELECT 1').first();
            dbOk = true;
        } catch {
            dbOk = false;
        }
    }

    if (env.STORAGE) {
        try {
            await env.STORAGE.list({ limit: 1 });
            r2Ok = true;
        } catch {
            r2Ok = false;
        }
    }

    let isAdmin = false;
    const token = getCookieValue(request, AUTH_COOKIE_NAME);
    if (token) {
        try {
            const payload = await verifyHs256Jwt(token, env as unknown as Record<string, unknown>);
            isAdmin = isAdminUser(payload as unknown as AdminContextUser, env as unknown as Record<string, unknown>);
        } catch {
            isAdmin = false;
        }
    }

    const status = dbOk && r2Ok ? 'healthy' : 'degraded';
    const body = isAdmin
        ? {
              status,
              timestamp: new Date().toISOString(),
              bindings: {
                  db: dbOk,
                  r2: r2Ok,
              },
              envConfigured: {
                  JWT_SECRET: Boolean(env.JWT_SECRET),
                  GOOGLE_CLIENT_ID: Boolean(env.GOOGLE_CLIENT_ID),
                  GOOGLE_CLIENT_SECRET: Boolean(env.GOOGLE_CLIENT_SECRET),
                  KAKAO_REST_API_KEY: Boolean(env.KAKAO_REST_API_KEY),
                  TURNSTILE_SECRET_KEY: Boolean(env.TURNSTILE_SECRET_KEY),
              },
          }
        : {
              status,
              timestamp: new Date().toISOString(),
          };

    return new Response(JSON.stringify(body), {
        status: status === 'healthy' ? 200 : 503,
        headers: { 'Content-Type': 'application/json' },
    });
}
