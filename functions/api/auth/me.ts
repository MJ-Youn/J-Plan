import { isAdminUser, type AdminContextUser } from '../_utils/adminAuth';
import { AUTH_COOKIE_NAME, getCookieValue, getJwtSecretBytes, verifyHs256Jwt } from '../_utils/security';

export async function onRequestGet(context: any) {
    const { request, env } = context;
    const token = getCookieValue(request, AUTH_COOKIE_NAME);

    if (!token) {
        return new Response(JSON.stringify({ user: null }), { status: 401 });
    }

    try {
        getJwtSecretBytes(env);
    } catch {
        return new Response(JSON.stringify({ error: 'Server security configuration missing' }), { status: 500 });
    }

    try {
        const payload = await verifyHs256Jwt(token, env);

        const db = env.DB;
        const { results } = await db.prepare('SELECT * FROM users WHERE id = ?').bind(payload.sub).all();

        if (!results || results.length === 0) {
            return new Response(JSON.stringify({ user: null }), { status: 401 });
        }

        const userRow = results[0] as AdminContextUser & Record<string, unknown>;
        return new Response(
            JSON.stringify({
                user: {
                    ...userRow,
                    isAdmin: isAdminUser(userRow, env),
                },
            }),
            {
                headers: { 'Content-Type': 'application/json' },
            },
        );
    } catch (err) {
        console.error('[Auth Me] JWT verification failed:', err);
        return new Response(JSON.stringify({ user: null }), { status: 401 });
    }
}
