export interface AdminContextUser {
    sub: string;
    email?: string;
    name?: string;
}

/**
 * 관리자 이메일 허용 목록을 파싱하여 관리자 권한을 검증합니다.
 */
export function isAdminUser(user: AdminContextUser | undefined, env: Record<string, unknown>): boolean {
    if (!user?.email) return false;
    const rawAdmins = typeof env.ADMIN_EMAILS === 'string' && env.ADMIN_EMAILS.trim()
        ? env.ADMIN_EMAILS
        : 'mjyune@ymtech.co.kr';
    const allowList = rawAdmins
        .split(',')
        .map((e) => e.trim().toLowerCase())
        .filter(Boolean);
    return allowList.includes(user.email.toLowerCase());
}

export function requireAdmin(context: { env: Record<string, unknown>; data?: { user?: AdminContextUser } }): Response | null {
    const user = context.data?.user;
    if (!isAdminUser(user, context.env)) {
        return new Response(JSON.stringify({ error: '관리자 권한이 필요합니다.' }), {
            status: 403,
            headers: { 'Content-Type': 'application/json' },
        });
    }
    return null;
}

export async function ensureErrorLogsTable(db: D1Database): Promise<void> {
    await db
        .prepare(
            `CREATE TABLE IF NOT EXISTS error_logs (
                id TEXT PRIMARY KEY,
                source TEXT NOT NULL DEFAULT 'client',
                level TEXT NOT NULL DEFAULT 'error',
                message TEXT NOT NULL,
                stack TEXT,
                path TEXT,
                user_id TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )`,
        )
        .run();
}
