import { requireAdmin, type AdminContextUser } from '../_utils/adminAuth';
import { ensureShareTables } from '../_utils/shareDb';

interface AdminCleanupContext {
    env: {
        DB?: D1Database;
        STORAGE?: R2Bucket;
        ADMIN_EMAILS?: string;
    };
    data?: { user?: AdminContextUser };
}

/**
 * D1에 참조가 없는 고아(Orphan) R2 서류 파일과 비활성 공유 링크 수를 스캔합니다.
 */
export async function onRequestGet(context: AdminCleanupContext) {
    const denied = requireAdmin(context);
    if (denied) return denied;

    const { DB: db, STORAGE: bucket } = context.env;
    if (!db || !bucket) {
        return new Response(JSON.stringify({ error: 'Bindings missing' }), { status: 500 });
    }

    await ensureShareTables(db);

    const { results: dbKeys } = await db
        .prepare("SELECT r2_key FROM travel_files WHERE storage_type = 'r2' AND r2_key IS NOT NULL")
        .all<{ r2_key: string }>();
    const validKeySet = new Set((dbKeys || []).map((r) => r.r2_key));

    let orphanCount = 0;
    let orphanBytes = 0;
    let cursor: string | undefined;

    do {
        const listed = await bucket.list({ cursor, limit: 500 });
        for (const obj of listed.objects) {
            if (obj.key.includes('/files/') && !validKeySet.has(obj.key)) {
                orphanCount++;
                orphanBytes += obj.size;
            }
        }
        cursor = listed.truncated ? listed.cursor : undefined;
    } while (cursor);

    const inactiveShares = await db
        .prepare('SELECT COUNT(*) AS cnt FROM travel_shares WHERE is_active = 0')
        .first<{ cnt: number }>();

    return new Response(
        JSON.stringify({
            orphanFilesCount: orphanCount,
            orphanFilesBytes: orphanBytes,
            inactiveSharesCount: Number(inactiveShares?.cnt || 0),
        }),
        { headers: { 'Content-Type': 'application/json' } },
    );
}

/**
 * 고아 R2 서류 파일 및 비활성 공유 링크를 실제로 정리합니다.
 */
export async function onRequestPost(context: AdminCleanupContext) {
    const denied = requireAdmin(context);
    if (denied) return denied;

    const { DB: db, STORAGE: bucket } = context.env;
    if (!db || !bucket) {
        return new Response(JSON.stringify({ error: 'Bindings missing' }), { status: 500 });
    }

    await ensureShareTables(db);

    const { results: dbKeys } = await db
        .prepare("SELECT r2_key FROM travel_files WHERE storage_type = 'r2' AND r2_key IS NOT NULL")
        .all<{ r2_key: string }>();
    const validKeySet = new Set((dbKeys || []).map((r) => r.r2_key));

    let deletedR2Count = 0;
    let freedBytes = 0;
    let cursor: string | undefined;

    do {
        const listed = await bucket.list({ cursor, limit: 500 });
        for (const obj of listed.objects) {
            if (obj.key.includes('/files/') && !validKeySet.has(obj.key)) {
                await bucket.delete(obj.key);
                deletedR2Count++;
                freedBytes += obj.size;
            }
        }
        cursor = listed.truncated ? listed.cursor : undefined;
    } while (cursor);

    const delRes = await db.prepare('DELETE FROM travel_shares WHERE is_active = 0').run();
    const deletedSharesCount = Number(delRes.meta?.changes || 0);

    return new Response(
        JSON.stringify({
            deletedR2Count,
            freedBytes,
            deletedSharesCount,
        }),
        { headers: { 'Content-Type': 'application/json' } },
    );
}
