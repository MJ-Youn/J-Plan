import { AUTH_COOKIE_NAME, getCookieValue, isSameOriginIfPresent, verifyHs256Jwt } from './_utils/security';

interface FeedbackContext {
    request: Request;
    env: {
        DB?: D1Database;
        JWT_SECRET?: string;
    };
}

export async function ensureFeedbacksTable(db: D1Database): Promise<void> {
    await db
        .prepare(
            `CREATE TABLE IF NOT EXISTS feedbacks (
                id TEXT PRIMARY KEY,
                type TEXT NOT NULL DEFAULT 'feature',
                title TEXT NOT NULL,
                content TEXT NOT NULL,
                user_email TEXT,
                user_name TEXT,
                path TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )`,
        )
        .run();
}

/**
 * 사용자의 버그 제보 및 기능 개선 요청을 D1 feedbacks 테이블에 저장합니다.
 */
export async function onRequestPost(context: FeedbackContext) {
    const { request, env } = context;
    if (!env.DB) {
        return new Response(JSON.stringify({ error: 'Database binding missing' }), { status: 500 });
    }

    if (!isSameOriginIfPresent(request)) {
        return new Response(JSON.stringify({ error: '허용되지 않은 출처입니다.' }), {
            status: 403,
            headers: { 'Content-Type': 'application/json' },
        });
    }

    let userEmail: string | null = null;
    let userName: string | null = null;

    const token = getCookieValue(request, AUTH_COOKIE_NAME);
    if (token) {
        try {
            const payload = await verifyHs256Jwt(token, env as unknown as Record<string, unknown>);
            userEmail = typeof payload.email === 'string' ? payload.email : null;
            userName = typeof payload.name === 'string' ? payload.name : null;
        } catch {
            // 비로그인 또는 만료 세션에서도 피드백 허용
        }
    }

    try {
        const body = (await request.json()) as Record<string, unknown>;
        const type = body.type === 'bug' || body.type === 'other' ? body.type : 'feature';
        const title = typeof body.title === 'string' ? body.title.trim().slice(0, 120) : '';
        const content = typeof body.content === 'string' ? body.content.trim().slice(0, 2000) : '';
        const path = typeof body.path === 'string' ? body.path.slice(0, 300) : null;

        if (!title || !content) {
            return new Response(JSON.stringify({ error: '제목과 내용을 모두 입력해 주세요.' }), {
                status: 400,
                headers: { 'Content-Type': 'application/json' },
            });
        }

        await ensureFeedbacksTable(env.DB);
        const id = crypto.randomUUID();
        await env.DB.prepare(
            `INSERT INTO feedbacks (id, type, title, content, user_email, user_name, path) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        )
            .bind(id, type, title, content, userEmail, userName, path)
            .run();

        return new Response(JSON.stringify({ ok: true, id }), {
            headers: { 'Content-Type': 'application/json' },
        });
    } catch {
        return new Response(JSON.stringify({ error: '피드백 저장 중 오류가 발생했습니다.' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' },
        });
    }
}
