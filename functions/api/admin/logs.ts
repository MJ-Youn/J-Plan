import { ensureErrorLogsTable, requireAdmin, type AdminContextUser } from '../_utils/adminAuth';

interface AdminLogsContext {
    env: {
        DB?: D1Database;
        ADMIN_EMAILS?: string;
    };
    data?: { user?: AdminContextUser };
}

export async function onRequestGet(context: AdminLogsContext) {
    const denied = requireAdmin(context);
    if (denied) return denied;

    const db = context.env.DB;
    if (!db) {
        return new Response(JSON.stringify({ error: 'Database binding missing' }), { status: 500 });
    }

    await ensureErrorLogsTable(db);
    const { results } = await db
        .prepare('SELECT id, source, level, message, stack, path, user_id, created_at FROM error_logs ORDER BY created_at DESC LIMIT 100')
        .all();

    return new Response(JSON.stringify({ logs: results || [] }), {
        headers: { 'Content-Type': 'application/json' },
    });
}

export async function onRequestDelete(context: AdminLogsContext) {
    const denied = requireAdmin(context);
    if (denied) return denied;

    const db = context.env.DB;
    if (!db) {
        return new Response(JSON.stringify({ error: 'Database binding missing' }), { status: 500 });
    }

    await ensureErrorLogsTable(db);
    await db.prepare('DELETE FROM error_logs').run();

    return new Response(JSON.stringify({ success: true }), {
        headers: { 'Content-Type': 'application/json' },
    });
}
