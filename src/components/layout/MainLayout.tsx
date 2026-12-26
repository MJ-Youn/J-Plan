import React, { useEffect, useRef, useState } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { Sun, Moon, LogOut, Download, WifiOff, RefreshCw, X, Shield, HelpCircle, MessageSquarePlus, Sparkles, Megaphone } from 'lucide-react';
import { useThemeStore } from '../../store/themeStore';
import { useAuthStore } from '../../store/authStore';
import { useTravelStore } from '../../store/travelStore';
import { useEasterEggStore } from '../../store/easterEggStore';
import { usePwa } from '../../hooks/usePwa';
import { useKonamiCode } from '../../hooks/useKonamiCode';
import { getActiveHoliday } from '../../utils/holidays';
import { applyHolidayFavicon } from '../../utils/holidayFavicon';
import { GITHUB_REPO_URL } from '../../data/releaseNotes';
import { FaqModal, FeedbackModal, PrivacyPolicyModal, ReleaseNotesModal } from '../common/ServiceModals';
import HolidayLogo from '../common/HolidayLogo';
import EasterEggLayer from '../common/EasterEggLayer';

interface SystemNotice {
    id: string;
    message: string;
    level: 'info' | 'warning' | 'error';
}

const SEEN_VERSION_KEY = 'jplan_seen_version';

/**
 * 어플리케이션의 메인 레이아웃 컴포넌트입니다.
 * 상단 GNB, 메인 콘텐츠 영역, 하단 푸터를 포함합니다.
 *
 * @author 윤명준 (MJ Yun)
 * @since 2026. 05. 07.
 */
const MainLayout: React.FC = () => {
    const { theme, toggleTheme } = useThemeStore();
    const { user, isLoading, logout } = useAuthStore();
    const { pendingOfflineSyncCount, syncOfflineQueue, initAutoSaveForUser } = useTravelStore();
    const { isOffline, canInstall, isIosInstallable, hasUpdate, installApp, applyUpdate } = usePwa();
    const [showIosGuide, setShowIosGuide] = useState(false);
    const [notice, setNotice] = useState<SystemNotice | null>(null);
    const [dismissedNoticeId, setDismissedNoticeId] = useState<string | null>(null);
    const [isReleaseOpen, setIsReleaseOpen] = useState(false);
    const [isFaqOpen, setIsFaqOpen] = useState(false);
    const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
    const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);
    const [hasUnseenRelease, setHasUnseenRelease] = useState<boolean>(() => {
        try {
            return localStorage.getItem(SEEN_VERSION_KEY) !== __APP_VERSION__;
        } catch {
            return false;
        }
    });

    const navigate = useNavigate();
    const {
        previewHolidayId,
        showToast,
        triggerPlaneTakeoff,
        triggerRainbow,
        openRetroBoard,
    } = useEasterEggStore();

    const logoTapRef = useRef<{ count: number; last: number }>({ count: 0, last: 0 });
    const themeTapRef = useRef<{ count: number; last: number }>({ count: 0, last: 0 });
    const logoPressTimerRef = useRef<number | null>(null);
    const versionPressTimerRef = useRef<number | null>(null);
    const versionLongPressedRef = useRef(false);

    useKonamiCode(() => {
        openRetroBoard();
    });

    const activeHoliday = getActiveHoliday();

    const handlePlaneEasterEggTap = () => {
        const now = Date.now();
        if (now - logoTapRef.current.last > 1800) {
            logoTapRef.current.count = 0;
        }
        logoTapRef.current.last = now;
        logoTapRef.current.count += 1;

        if (logoTapRef.current.count >= 5) {
            logoTapRef.current.count = 0;
            triggerPlaneTakeoff();
            showToast({
                emoji: '✈️',
                title: '이륙 준비 완료! 다음 여행 떠나볼까요?',
                message: activeHoliday?.theme.greeting || '숨겨진 로고 박물관도 구경해 보세요.',
                actionLabel: '로고 박물관 보기 →',
                actionPath: '/logos',
                durationMs: 5200,
            });
        }
    };

    const handleLogoPointerDown = () => {
        if (logoPressTimerRef.current) window.clearTimeout(logoPressTimerRef.current);
        logoPressTimerRef.current = window.setTimeout(() => {
            openRetroBoard();
        }, 1200);
    };

    const handleLogoPointerCancel = () => {
        if (logoPressTimerRef.current) {
            window.clearTimeout(logoPressTimerRef.current);
            logoPressTimerRef.current = null;
        }
    };

    const handleVersionPointerDown = () => {
        versionLongPressedRef.current = false;
        if (versionPressTimerRef.current) window.clearTimeout(versionPressTimerRef.current);
        versionPressTimerRef.current = window.setTimeout(() => {
            versionLongPressedRef.current = true;
            navigate('/logos');
        }, 600);
    };

    const handleVersionPointerCancel = () => {
        if (versionPressTimerRef.current) {
            window.clearTimeout(versionPressTimerRef.current);
            versionPressTimerRef.current = null;
        }
    };

    const handleThemeToggleClick = () => {
        toggleTheme();
        const now = Date.now();
        if (now - themeTapRef.current.last > 2000) {
            themeTapRef.current.count = 0;
        }
        themeTapRef.current.last = now;
        themeTapRef.current.count += 1;

        if (themeTapRef.current.count >= 5) {
            themeTapRef.current.count = 0;
            triggerRainbow();
            showToast({
                emoji: '🌈',
                title: '눈 건강을 위해 잠시 멈춰주세요!',
                message: '낮과 밤을 너무 빠르게 넘나드셨어요. 잠깐 무지개 보고 가실게요~',
                durationMs: 3600,
            });
        }
    };

    useEffect(() => {
        initAutoSaveForUser(user?.id);
    }, [user?.id, initAutoSaveForUser]);

    useEffect(() => {
        document.documentElement.classList.toggle('dark', theme === 'dark');
    }, [theme]);

    useEffect(() => {
        applyHolidayFavicon(previewHolidayId);
    }, [previewHolidayId]);

    useEffect(() => {
        if (import.meta.env.DEV) return;
        let cancelled = false;
        fetch('/api/notice')
            .then((res) => (res.ok ? res.json() : null))
            .then((data: { notice?: SystemNotice | null } | null) => {
                if (!cancelled && data?.notice) {
                    setNotice(data.notice);
                }
            })
            .catch(() => {
                // 공지 조회 실패 무시
            });
        return () => {
            cancelled = true;
        };
    }, []);

    const handleOpenReleaseNotes = () => {
        if (versionLongPressedRef.current) {
            versionLongPressedRef.current = false;
            return;
        }
        setIsReleaseOpen(true);
        setHasUnseenRelease(false);
        try {
            localStorage.setItem(SEEN_VERSION_KEY, __APP_VERSION__);
        } catch {
            // ignore
        }
    };

    useEffect(() => {
        if (!isOffline && pendingOfflineSyncCount > 0) {
            void syncOfflineQueue();
        }
    }, [isOffline, pendingOfflineSyncCount, syncOfflineQueue]);

    const handleInstallClick = async () => {
        if (canInstall) {
            await installApp();
        } else if (isIosInstallable) {
            setShowIosGuide((prev) => !prev);
        }
    };

    return (
        <div className="h-screen flex flex-col bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 transition-colors duration-300 overflow-hidden print:overflow-visible print:h-auto">
            {/* 상단 GNB */}
            <header className="shrink-0 sticky top-0 z-50 w-full backdrop-blur-md bg-white/70 dark:bg-gray-900/70 border-b border-gray-200 dark:border-gray-800 print:hidden">
                <div className="w-full px-4 sm:px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                        <Link
                            to="/"
                            onClick={handlePlaneEasterEggTap}
                            onPointerDown={handleLogoPointerDown}
                            onPointerUp={handleLogoPointerCancel}
                            onPointerLeave={handleLogoPointerCancel}
                            onPointerCancel={handleLogoPointerCancel}
                            className="flex items-center touch-manipulation select-none"
                            title={activeHoliday ? `${activeHoliday.theme.name} · ${activeHoliday.theme.greeting}` : 'J-Plan'}
                        >
                            <HolidayLogo
                                holidayId={previewHolidayId ?? undefined}
                                showBadge
                                showDday
                                size={28}
                            />
                        </Link>
                    </div>

                    <nav className="flex items-center space-x-2 sm:space-x-3">
                        {pendingOfflineSyncCount > 0 && (
                            <button
                                type="button"
                                onClick={() => void syncOfflineQueue()}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-300 border border-sky-200 dark:border-sky-800"
                                title="오프라인 변경 사항 동기화 대기 중 (클릭하여 재시도)"
                            >
                                <RefreshCw size={12} />
                                <span>동기화 대기 {pendingOfflineSyncCount}</span>
                            </button>
                        )}

                        {isOffline && (
                            <span
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300 border border-amber-200 dark:border-amber-800"
                                title="오프라인 상태입니다. 저장된 캐시 데이터를 표시합니다."
                            >
                                <WifiOff size={13} />
                                <span className="hidden xs:inline sm:inline">오프라인</span>
                            </span>
                        )}

                        {(canInstall || isIosInstallable) && (
                            <button
                                onClick={handleInstallClick}
                                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium bg-sky-50 text-sky-700 hover:bg-sky-100 dark:bg-sky-950/60 dark:text-sky-300 dark:hover:bg-sky-900/60 border border-sky-200 dark:border-sky-800/70 transition-colors"
                                title="홈 화면에 J-Plan 앱 설치"
                            >
                                <Download size={14} />
                                <span className="hidden sm:inline">앱 설치</span>
                            </button>
                        )}

                        <button
                            onClick={handleThemeToggleClick}
                            className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors touch-manipulation select-none"
                            aria-label="Toggle Theme"
                        >
                            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                        </button>

                        {!isLoading && user ? (
                            <div className="flex items-center space-x-3">
                                {user.isAdmin && (
                                    <Link
                                        to="/admin"
                                        className="p-2 text-gray-500 hover:text-sky-600 dark:hover:text-sky-400 transition-colors"
                                        title="관리자 대시보드"
                                        aria-label="Admin Dashboard"
                                    >
                                        <Shield size={18} />
                                    </Link>
                                )}
                                <img
                                    src={user.avatar_url}
                                    alt={user.name}
                                    className="w-8 h-8 rounded-full border border-gray-200 dark:border-gray-700"
                                />
                                <span className="text-sm font-medium hidden sm:block">{user.name}</span>
                                <button
                                    onClick={logout}
                                    className="p-2 text-gray-500 hover:text-red-500 transition-colors"
                                    aria-label="Logout"
                                >
                                    <LogOut size={20} />
                                </button>
                            </div>
                        ) : !isLoading ? (
                            <Link
                                to="/login"
                                className="text-sm font-medium px-4 py-2 bg-sky-600 text-white rounded-lg hover:bg-sky-700 transition-colors"
                            >
                                로그인
                            </Link>
                        ) : (
                            <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 animate-pulse" />
                        )}
                    </nav>
                </div>
            </header>

            {/* 긴급 공지 / 점검 배너 */}
            {notice && dismissedNoticeId !== notice.id && (
                <div
                    className={`shrink-0 border-b px-4 py-2 text-xs flex items-center justify-between gap-2 print:hidden ${
                        notice.level === 'error'
                            ? 'bg-red-50 dark:bg-red-950/60 border-red-200 dark:border-red-800/70 text-red-900 dark:text-red-200'
                            : notice.level === 'warning'
                              ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-800/70 text-amber-900 dark:text-amber-200'
                              : 'bg-sky-50 dark:bg-sky-950/60 border-sky-200 dark:border-sky-800/70 text-sky-900 dark:text-sky-200'
                    }`}
                >
                    <span className="inline-flex items-center gap-1.5 font-medium">
                        <Megaphone size={14} className="shrink-0" />
                        <span>{notice.message}</span>
                    </span>
                    <button
                        type="button"
                        onClick={() => setDismissedNoticeId(notice.id)}
                        className="p-1 rounded hover:bg-black/5 dark:hover:bg-white/10 shrink-0"
                        aria-label="공지 닫기"
                    >
                        <X size={14} />
                    </button>
                </div>
            )}

            {/* iOS Safari 홈 화면 추가 안내 배너 */}
            {showIosGuide && (
                <div className="shrink-0 bg-amber-50 dark:bg-amber-950/60 border-b border-amber-200 dark:border-amber-800/70 px-4 py-2 text-xs text-amber-900 dark:text-amber-200 flex items-center justify-between gap-2 print:hidden">
                    <span>
                        Safari 하단 <strong>공유 버튼(□↑)</strong>을 누른 뒤 <strong>&lsquo;홈 화면에 추가&rsquo;</strong>를 선택하면 앱처럼 사용할 수 있습니다.
                    </span>
                    <button
                        onClick={() => setShowIosGuide(false)}
                        className="p-1 rounded hover:bg-amber-200/60 dark:hover:bg-amber-900/60 shrink-0"
                        aria-label="안내 닫기"
                    >
                        <X size={14} />
                    </button>
                </div>
            )}

            {/* 새 버전 업데이트 안내 배너 */}
            {hasUpdate && (
                <div className="shrink-0 bg-indigo-50 dark:bg-indigo-950/60 border-b border-indigo-200 dark:border-indigo-800/70 px-4 py-2 text-xs text-indigo-900 dark:text-indigo-200 flex items-center justify-between gap-2 print:hidden">
                    <span>새로운 J-Plan 버전이 준비되었습니다.</span>
                    <button
                        onClick={applyUpdate}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-indigo-600 text-white hover:bg-indigo-700 font-medium shrink-0 transition-colors"
                    >
                        <RefreshCw size={12} />
                        업데이트
                    </button>
                </div>
            )}

            {/* 메인 콘텐츠 영역 */}
            <main className="flex-1 overflow-hidden print:overflow-visible print:h-auto">
                <div className="w-full px-3 sm:px-6 py-4 sm:py-5 h-full flex flex-col print:overflow-visible print:h-auto print:block print:p-0">
                    <Outlet />
                </div>
            </main>

            {/* 푸터 영역 */}
            <footer className="shrink-0 border-t border-gray-200 dark:border-gray-800 py-2 px-4 sm:px-6 print:hidden">
                <div className="w-full flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500 dark:text-gray-400">
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={handlePlaneEasterEggTap}
                            className="hover:text-sky-600 dark:hover:text-sky-400 transition-colors touch-manipulation select-none"
                        >
                            © 2026 J-Plan.
                        </button>
                        <button
                            type="button"
                            onClick={handleOpenReleaseNotes}
                            onPointerDown={handleVersionPointerDown}
                            onPointerUp={handleVersionPointerCancel}
                            onPointerLeave={handleVersionPointerCancel}
                            onPointerCancel={handleVersionPointerCancel}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gray-100 hover:bg-sky-50 dark:bg-gray-800 dark:hover:bg-sky-950/40 text-gray-700 dark:text-gray-300 hover:text-sky-600 dark:hover:text-sky-400 font-mono font-semibold transition-colors touch-manipulation select-none"
                            title="배포 버전 및 패치노트 확인 (길게 눌러 로고 박물관 이동)"
                        >
                            <Sparkles size={11} className="text-sky-500 dark:text-sky-400" />
                            <span>v{__APP_VERSION__}</span>
                            {hasUnseenRelease && <span className="w-1.5 h-1.5 rounded-full bg-sky-500 dark:bg-sky-400 animate-pulse" />}
                        </button>
                    </div>
                    <div className="flex items-center gap-3 flex-wrap">
                        <button
                            type="button"
                            onClick={() => setIsFaqOpen(true)}
                            className="inline-flex items-center gap-1 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
                        >
                            <HelpCircle size={13} />
                            <span>Q&amp;A</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setIsFeedbackOpen(true)}
                            className="inline-flex items-center gap-1 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
                        >
                            <MessageSquarePlus size={13} />
                            <span>피드백</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setIsPrivacyOpen(true)}
                            className="hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
                        >
                            개인정보 · 보안
                        </button>
                        <a
                            href={GITHUB_REPO_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
                            title="J-Plan GitHub 저장소 열기"
                        >
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
                            </svg>
                            <span>GitHub</span>
                        </a>
                    </div>
                </div>
            </footer>

            <ReleaseNotesModal isOpen={isReleaseOpen} onClose={() => setIsReleaseOpen(false)} />
            <FaqModal isOpen={isFaqOpen} onClose={() => setIsFaqOpen(false)} />
            <FeedbackModal isOpen={isFeedbackOpen} onClose={() => setIsFeedbackOpen(false)} />
            <PrivacyPolicyModal isOpen={isPrivacyOpen} onClose={() => setIsPrivacyOpen(false)} />
            <EasterEggLayer />
        </div>
    );
};

export default MainLayout;
