import { ensureErrorLogsTable } from './_utils/adminAuth';
import { isSameOriginIfPresent } from './_utils/security';

interface LogsContext {
    request: Request;
    env: {
        DB?: D1Database;
    };
}

/**
 * 프론트엔드 런타임 에러를 D1 error_logs 테이블에 수집합니다.
 */
export async function onRequestPost(context: LogsContext) {
    const { request, env } = context;
    if (!env.DB) {
        return new Response(JSON.stringify({ ok: false }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }

    if (!isSameOriginIfPresent(request)) {
        return new Response(JSON.stringify({ ok: false }), { status: 403, headers: { 'Content-Type': 'application/json' } });
    }

    try {
        const body = (await request.json()) as Record<string, unknown>;
        const message = typeof body.message === 'string' ? body.message.slice(0, 500) : 'Unknown error';
        const stack = typeof body.stack === 'string' ? body.stack.slice(0, 2000) : null;
        const path = typeof body.path === 'string' ? body.path.slice(0, 300) : null;
        const level = body.level === 'warn' ? 'warn' : 'error';

        await ensureErrorLogsTable(env.DB);
        await env.DB.prepare(
            `INSERT INTO error_logs (id, source, level, message, stack, path) VALUES (?, 'client', ?, ?, ?, ?)`,
        )
            .bind(crypto.randomUUID(), level, message, stack, path)
            .run();

        return new Response(JSON.stringify({ ok: true }), {
            headers: { 'Content-Type': 'application/json' },
        });
    } catch {
        return new Response(JSON.stringify({ ok: false }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
        });
    }
}
