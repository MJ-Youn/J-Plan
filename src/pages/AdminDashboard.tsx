import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    Activity,
    AlertTriangle,
    ArrowLeft,
    Database,
    HardDrive,
    RefreshCw,
    Shield,
    Trash2,
    Users,
} from 'lucide-react';

interface AdminStats {
    usersCount: number;
    sharesTotal: number;
    sharesActive: number;
    collaboratorsCount: number;
    filesCount: number;
    totalFileBytes: number;
    errorLogsCount: number;
    topStorageUsers: Array<{ owner_id: string; file_count: number; total_bytes: number }>;
}

interface HealthStatus {
    status: 'healthy' | 'degraded';
    timestamp: string;
    bindings: { db: boolean; r2: boolean };
    envConfigured: Record<string, boolean>;
}

interface CleanupScan {
    orphanFilesCount: number;
    orphanFilesBytes: number;
    inactiveSharesCount: number;
}

interface ErrorLogRow {
    id: string;
    source: string;
    level: string;
    message: string;
    stack?: string | null;
    path?: string | null;
    created_at: string;
}

interface FeedbackRow {
    id: string;
    type: 'bug' | 'feature' | 'other';
    title: string;
    content: string;
    user_email?: string | null;
    user_name?: string | null;
    path?: string | null;
    created_at: string;
}

function formatBytes(bytes: number): string {
    if (bytes === 0) return '0 B';
    const units = ['B', 'KB', 'MB', 'GB'];
    const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
    return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${units[i]}`;
}

const AdminDashboard: React.FC = () => {
    const [stats, setStats] = useState<AdminStats | null>(null);
    const [health, setHealth] = useState<HealthStatus | null>(null);
    const [cleanupScan, setCleanupScan] = useState<CleanupScan | null>(null);
    const [logs, setLogs] = useState<ErrorLogRow[]>([]);
    const [feedbacks, setFeedbacks] = useState<FeedbackRow[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isCleaning, setIsCleaning] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    const loadAll = useCallback(async () => {
        setIsLoading(true);
        setErrorMsg(null);

        if (import.meta.env.DEV) {
            setStats({
                usersCount: 1,
                sharesTotal: 2,
                sharesActive: 1,
                collaboratorsCount: 3,
                filesCount: 4,
                totalFileBytes: 12582912,
                errorLogsCount: 0,
                topStorageUsers: [{ owner_id: 'dev-user-id', file_count: 4, total_bytes: 12582912 }],
            });
            setHealth({
                status: 'healthy',
                timestamp: new Date().toISOString(),
                bindings: { db: true, r2: true },
                envConfigured: {
                    JWT_SECRET: true,
                    GOOGLE_CLIENT_ID: true,
                    GOOGLE_CLIENT_SECRET: true,
                    KAKAO_REST_API_KEY: true,
                    TURNSTILE_SECRET_KEY: true,
                },
            });
            setCleanupScan({ orphanFilesCount: 0, orphanFilesBytes: 0, inactiveSharesCount: 1 });
            setLogs([]);
            setFeedbacks([]);
            setIsLoading(false);
            return;
        }

        try {
            const [statsRes, healthRes, scanRes, logsRes, fbRes] = await Promise.all([
                fetch('/api/admin/stats'),
                fetch('/api/health'),
                fetch('/api/admin/cleanup'),
                fetch('/api/admin/logs'),
                fetch('/api/admin/feedbacks'),
            ]);

            if (statsRes.status === 403) {
                setErrorMsg('관리자 권한이 없습니다.');
                setIsLoading(false);
                return;
            }

            if (statsRes.ok) setStats(await statsRes.json());
            if (healthRes.ok || healthRes.status === 503) setHealth(await healthRes.json());
            if (scanRes.ok) setCleanupScan(await scanRes.json());
            if (logsRes.ok) {
                const json = await logsRes.json();
                setLogs(json.logs || []);
            }
            if (fbRes.ok) {
                const json = await fbRes.json();
                setFeedbacks(json.feedbacks || []);
            }
        } catch (err) {
            setErrorMsg(err instanceof Error ? err.message : '데이터를 불러오지 못했습니다.');
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadAll();
    }, [loadAll]);

    const handleRunCleanup = async () => {
        if (import.meta.env.DEV) {
            setCleanupScan({ orphanFilesCount: 0, orphanFilesBytes: 0, inactiveSharesCount: 0 });
            return;
        }
        if (!window.confirm('고아 R2 파일과 비활성 공유 링크를 정리하시겠습니까?')) return;
        setIsCleaning(true);
        try {
            const res = await fetch('/api/admin/cleanup', { method: 'POST' });
            if (res.ok) {
                const data = await res.json();
                alert(`정리 완료: R2 파일 ${data.deletedR2Count}건 (${formatBytes(data.freedBytes)}), 비활성 공유 ${data.deletedSharesCount}건 삭제`);
                await loadAll();
            }
        } finally {
            setIsCleaning(false);
        }
    };

    const handleClearLogs = async () => {
        if (import.meta.env.DEV) {
            setLogs([]);
            return;
        }
        if (!window.confirm('모든 에러 로그를 삭제하시겠습니까?')) return;
        const res = await fetch('/api/admin/logs', { method: 'DELETE' });
        if (res.ok) {
            setLogs([]);
            await loadAll();
        }
    };

    return (
        <div className="h-full overflow-y-auto overscroll-contain">
            <div className="max-w-screen-xl mx-auto w-full pb-20 space-y-6">
                <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <Link
                            to="/travels"
                            className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                        >
                            <ArrowLeft size={20} />
                        </Link>
                        <div>
                            <h2 className="text-2xl font-bold flex items-center gap-2">
                                <Shield size={22} className="text-amber-600" />
                                관리자 운영 대시보드
                            </h2>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                서비스 통계, R2/D1 헬스체크, 고아 파일 정리 및 에러 로그
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={loadAll}
                        disabled={isLoading}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 transition-colors"
                    >
                        <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
                        새로고침
                    </button>
                </div>

                {errorMsg && (
                    <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm font-medium">
                        {errorMsg}
                    </div>
                )}

                {stats && (
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="p-4 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                            <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
                                <Users size={14} className="text-blue-500" /> 가입 사용자
                            </div>
                            <div className="text-2xl font-black">{stats.usersCount}명</div>
                        </div>
                        <div className="p-4 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                            <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
                                <Database size={14} className="text-amber-500" /> 활성 공유 / 협업자
                            </div>
                            <div className="text-2xl font-black">
                                {stats.sharesActive} <span className="text-sm font-medium text-gray-400">/ {stats.collaboratorsCount}</span>
                            </div>
                        </div>
                        <div className="p-4 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                            <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
                                <HardDrive size={14} className="text-indigo-500" /> R2 서류 저장량
                            </div>
                            <div className="text-2xl font-black">{formatBytes(stats.totalFileBytes)}</div>
                            <div className="text-[11px] text-gray-400 mt-0.5">총 {stats.filesCount}건</div>
                        </div>
                        <div className="p-4 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                            <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
                                <AlertTriangle size={14} className="text-red-500" /> 누적 에러 로그
                            </div>
                            <div className="text-2xl font-black">{stats.errorLogsCount}건</div>
                        </div>
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* 헬스체크 */}
                    {health && (
                        <div className="p-5 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 space-y-3">
                            <div className="flex items-center justify-between">
                                <h3 className="font-bold flex items-center gap-2">
                                    <Activity size={16} className="text-emerald-500" /> 인프라 헬스체크
                                </h3>
                                <span
                                    className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                                        health.status === 'healthy'
                                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                                            : 'bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-300'
                                    }`}
                                >
                                    {health.status.toUpperCase()}
                                </span>
                            </div>
                            <div className="grid grid-cols-2 gap-2 text-xs">
                                <div className="p-2.5 rounded-xl bg-gray-50 dark:bg-gray-900/50 flex justify-between">
                                    <span>D1 Database</span>
                                    <span className={health.bindings.db ? 'text-emerald-600 font-bold' : 'text-red-500 font-bold'}>
                                        {health.bindings.db ? 'OK' : 'FAIL'}
                                    </span>
                                </div>
                                <div className="p-2.5 rounded-xl bg-gray-50 dark:bg-gray-900/50 flex justify-between">
                                    <span>R2 Storage</span>
                                    <span className={health.bindings.r2 ? 'text-emerald-600 font-bold' : 'text-red-500 font-bold'}>
                                        {health.bindings.r2 ? 'OK' : 'FAIL'}
                                    </span>
                                </div>
                            </div>
                            <div className="flex flex-wrap gap-1.5 pt-1">
                                {Object.entries(health.envConfigured).map(([k, ok]) => (
                                    <span
                                        key={k}
                                        className={`px-2 py-0.5 rounded text-[11px] font-mono ${
                                            ok
                                                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                                                : 'bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-300'
                                        }`}
                                    >
                                        {k}: {ok ? 'SET' : 'MISSING'}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* 고아 파일 정리 */}
                    {cleanupScan && (
                        <div className="p-5 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 space-y-3">
                            <h3 className="font-bold flex items-center gap-2">
                                <Trash2 size={16} className="text-amber-600" /> 스토리지 & 공유 정리 (GC)
                            </h3>
                            <div className="text-xs text-gray-600 dark:text-gray-300 space-y-1">
                                <p>
                                    D1 미참조 고아 R2 파일: <strong>{cleanupScan.orphanFilesCount}건</strong> ({formatBytes(cleanupScan.orphanFilesBytes)})
                                </p>
                                <p>
                                    비활성 공유 링크: <strong>{cleanupScan.inactiveSharesCount}건</strong>
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={handleRunCleanup}
                                disabled={isCleaning}
                                className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white disabled:opacity-50 transition-colors"
                            >
                                {isCleaning ? '정리 중...' : '고아 파일 · 비활성 공유 정리 실행'}
                            </button>
                        </div>
                    )}
                </div>

                {/* 에러 로그 */}
                <div className="p-5 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 space-y-3">
                    <div className="flex items-center justify-between">
                        <h3 className="font-bold">최근 에러 로그 (최대 100건)</h3>
                        {logs.length > 0 && (
                            <button
                                type="button"
                                onClick={handleClearLogs}
                                className="text-xs text-red-600 hover:underline font-semibold"
                            >
                                로그 전체 삭제
                            </button>
                        )}
                    </div>
                    {logs.length === 0 ? (
                        <p className="text-xs text-gray-400 py-4 text-center">기록된 에러 로그가 없습니다.</p>
                    ) : (
                        <div className="space-y-2 max-h-80 overflow-y-auto">
                            {logs.map((log) => (
                                <div key={log.id} className="p-3 rounded-xl bg-gray-50 dark:bg-gray-900/50 text-xs space-y-1">
                                    <div className="flex items-center justify-between text-[11px] text-gray-400">
                                        <span>
                                            [{log.source}] {log.path || '-'}
                                        </span>
                                        <span>{log.created_at}</span>
                                    </div>
                                    <div className="font-semibold text-red-600 dark:text-red-400">{log.message}</div>
                                    {log.stack && <pre className="text-[10px] text-gray-500 overflow-x-auto">{log.stack}</pre>}
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* 사용자 피드백 */}
                <div className="p-5 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 space-y-3">
                    <div className="flex items-center justify-between">
                        <h3 className="font-bold">사용자 피드백 · 버그 제보 ({feedbacks.length}건)</h3>
                    </div>
                    {feedbacks.length === 0 ? (
                        <p className="text-xs text-gray-400 py-4 text-center">접수된 피드백이 없습니다.</p>
                    ) : (
                        <div className="space-y-2 max-h-80 overflow-y-auto">
                            {feedbacks.map((fb) => (
                                <div key={fb.id} className="p-3 rounded-xl bg-gray-50 dark:bg-gray-900/50 text-xs space-y-1">
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="flex items-center gap-2">
                                            <span
                                                className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                                    fb.type === 'bug'
                                                        ? 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300'
                                                        : fb.type === 'feature'
                                                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                                                          : 'bg-gray-200 text-gray-700 dark:bg-zinc-700 dark:text-gray-200'
                                                }`}
                                            >
                                                {fb.type === 'bug' ? '버그' : fb.type === 'feature' ? '기능요청' : '기타'}
                                            </span>
                                            <span className="font-bold text-gray-900 dark:text-gray-100">{fb.title}</span>
                                        </div>
                                        <span className="text-[11px] text-gray-400">{fb.created_at}</span>
                                    </div>
                                    <p className="text-gray-600 dark:text-gray-300 whitespace-pre-wrap">{fb.content}</p>
                                    {(fb.user_email || fb.path) && (
                                        <div className="text-[10px] text-gray-400">
                                            {fb.user_name || ''} {fb.user_email ? `(${fb.user_email})` : ''} · {fb.path || '-'}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
