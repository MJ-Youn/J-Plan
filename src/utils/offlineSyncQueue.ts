import type { TravelExportData } from '../types/travel';

const OFFLINE_SYNC_QUEUE_KEY = 'jplan_offline_sync_queue';

export interface OfflineSyncItem {
    travelId: string;
    url: string;
    payload: TravelExportData & { baseRevision?: number };
    queuedAt: string;
}

/**
 * 오프라인 동기화 대기열을 조회합니다.
 */
export function getOfflineSyncQueue(): OfflineSyncItem[] {
    try {
        const raw = localStorage.getItem(OFFLINE_SYNC_QUEUE_KEY);
        return raw ? (JSON.parse(raw) as OfflineSyncItem[]) : [];
    } catch {
        return [];
    }
}

/**
 * 오프라인 상태에서 저장 실패한 여행 변경분을 대기열에 추가(동일 travelId는 최신본으로 덮어씀)합니다.
 */
export function enqueueOfflineSync(item: OfflineSyncItem): void {
    const queue = getOfflineSyncQueue().filter((q) => q.travelId !== item.travelId);
    queue.push(item);
    localStorage.setItem(OFFLINE_SYNC_QUEUE_KEY, JSON.stringify(queue));
}

/**
 * 특정 travelId 항목을 대기열에서 제거합니다.
 */
export function removeOfflineSync(travelId: string): void {
    const queue = getOfflineSyncQueue().filter((q) => q.travelId !== travelId);
    localStorage.setItem(OFFLINE_SYNC_QUEUE_KEY, JSON.stringify(queue));
}

/**
 * 온라인 복구 시 대기 중인 변경분들을 순차적으로 서버에 동기화합니다.
 */
export async function flushOfflineSyncQueue(): Promise<{ synced: number; failed: number }> {
    const queue = getOfflineSyncQueue();
    if (queue.length === 0) return { synced: 0, failed: 0 };

    let synced = 0;
    let failed = 0;

    for (const item of queue) {
        try {
            const res = await fetch(item.url, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(item.payload),
            });
            if (res.ok || res.status === 409) {
                removeOfflineSync(item.travelId);
                if (res.ok) synced++;
            } else {
                failed++;
            }
        } catch {
            failed++;
        }
    }

    return { synced, failed };
}
