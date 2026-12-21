interface HealthContext {
    env: {
        DB?: D1Database;
        STORAGE?: R2Bucket;
        JWT_SECRET?: string;
        GOOGLE_CLIENT_ID?: string;
        GOOGLE_CLIENT_SECRET?: string;
        KAKAO_REST_API_KEY?: string;
        TURNSTILE_SECRET_KEY?: string;
    };
}

/**
 * 서비스 및 인프라(D1, R2, 필수 환경변수) 상태를 점검하는 헬스체크 엔드포인트입니다.
 */
export async function onRequestGet(context: HealthContext) {
    const { env } = context;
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

    const envChecks = {
        JWT_SECRET: Boolean(env.JWT_SECRET),
        GOOGLE_CLIENT_ID: Boolean(env.GOOGLE_CLIENT_ID),
        GOOGLE_CLIENT_SECRET: Boolean(env.GOOGLE_CLIENT_SECRET),
        KAKAO_REST_API_KEY: Boolean(env.KAKAO_REST_API_KEY),
        TURNSTILE_SECRET_KEY: Boolean(env.TURNSTILE_SECRET_KEY),
    };

    const status = dbOk && r2Ok ? 'healthy' : 'degraded';

    return new Response(
        JSON.stringify({
            status,
            timestamp: new Date().toISOString(),
            bindings: {
                db: dbOk,
                r2: r2Ok,
            },
            envConfigured: envChecks,
        }),
        {
            status: status === 'healthy' ? 200 : 503,
            headers: { 'Content-Type': 'application/json' },
        },
    );
}
