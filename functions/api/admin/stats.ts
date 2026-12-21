import { ensureErrorLogsTable, requireAdmin, type AdminContextUser } from '../_utils/adminAuth';
import { ensureShareTables } from '../_utils/shareDb';

interface AdminStatsContext {
    env: {
        DB?: D1Database;
        STORAGE?: R2Bucket;
        ADMIN_EMAILS?: string;
    };
    data?: { user?: AdminContextUser };
}

/**
 * 관리자 대시보드용 서비스 통계를 반환합니다.
 */
export async function onRequestGet(context: AdminStatsContext) {
    const denied = requireAdmin(context);
    if (denied) return denied;

    const db = context.env.DB;
    if (!db) {
        return new Response(JSON.stringify({ error: 'Database binding missing' }), { status: 500 });
    }

    await ensureShareTables(db);
    await ensureErrorLogsTable(db);

    const [usersRow, sharesRow, collabRow, filesRow, logsRow, topUsersRes] = await Promise.all([
        db.prepare('SELECT COUNT(*) AS cnt FROM users').first<{ cnt: number }>(),
        db.prepare('SELECT COUNT(*) AS total, SUM(CASE WHEN is_active = 1 THEN 1 ELSE 0 END) AS active FROM travel_shares').first<{ total: number; active: number }>(),
        db.prepare('SELECT COUNT(*) AS cnt FROM travel_collaborators').first<{ cnt: number }>(),
        db.prepare("SELECT COUNT(*) AS cnt, COALESCE(SUM(CASE WHEN storage_type = 'r2' THEN file_size ELSE 0 END), 0) AS total_bytes FROM travel_files").first<{ cnt: number; total_bytes: number }>(),
        db.prepare('SELECT COUNT(*) AS cnt FROM error_logs').first<{ cnt: number }>(),
        db
            .prepare(
                `SELECT owner_id, COUNT(*) AS file_count, COALESCE(SUM(CASE WHEN storage_type = 'r2' THEN file_size ELSE 0 END), 0) AS total_bytes
                 FROM travel_files
                 GROUP BY owner_id
                 ORDER BY total_bytes DESC
                 LIMIT 10`,
            )
            .all<{ owner_id: string; file_count: number; total_bytes: number }>(),
    ]);

    return new Response(
        JSON.stringify({
            usersCount: Number(usersRow?.cnt || 0),
            sharesTotal: Number(sharesRow?.total || 0),
            sharesActive: Number(sharesRow?.active || 0),
            collaboratorsCount: Number(collabRow?.cnt || 0),
            filesCount: Number(filesRow?.cnt || 0),
            totalFileBytes: Number(filesRow?.total_bytes || 0),
            errorLogsCount: Number(logsRow?.cnt || 0),
            topStorageUsers: topUsersRes.results || [],
        }),
        { headers: { 'Content-Type': 'application/json' } },
    );
}
