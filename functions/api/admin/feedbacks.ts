import { requireAdmin, type AdminContextUser } from '../_utils/adminAuth';
import { ensureFeedbacksTable } from '../feedback';

interface AdminFeedbacksContext {
    request: Request;
    env: {
        DB?: D1Database;
        ADMIN_EMAILS?: string;
    };
    data?: { user?: AdminContextUser };
}

export async function onRequestGet(context: AdminFeedbacksContext) {
    const denied = requireAdmin(context);
    if (denied) return denied;

    const db = context.env.DB;
    if (!db) {
        return new Response(JSON.stringify({ error: 'Database binding missing' }), { status: 500 });
    }

    await ensureFeedbacksTable(db);
    const { results } = await db
        .prepare('SELECT id, type, title, content, user_email, user_name, path, created_at FROM feedbacks ORDER BY created_at DESC LIMIT 100')
        .all();

    return new Response(JSON.stringify({ feedbacks: results || [] }), {
        headers: { 'Content-Type': 'application/json' },
    });
}

export async function onRequestDelete(context: AdminFeedbacksContext) {
    const denied = requireAdmin(context);
    if (denied) return denied;

    const db = context.env.DB;
    if (!db) {
        return new Response(JSON.stringify({ error: 'Database binding missing' }), { status: 500 });
    }

    const url = new URL(context.request.url);
    const id = url.searchParams.get('id');

    await ensureFeedbacksTable(db);
    if (id) {
        await db.prepare('DELETE FROM feedbacks WHERE id = ?').bind(id).run();
    } else {
        await db.prepare('DELETE FROM feedbacks').run();
    }

    return new Response(JSON.stringify({ success: true }), {
        headers: { 'Content-Type': 'application/json' },
    });
}
