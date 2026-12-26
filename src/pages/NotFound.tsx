import React from 'react';
import { Home, Plane, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import HolidayLogo from '../components/common/HolidayLogo';

/**
 * 존재하지 않는 경로 진입 시 보여주는 비행기 탑승권(Boarding Pass) 스타일의 404 페이지입니다.
 */
const NotFound: React.FC = () => {
    return (
        <div className="min-h-screen w-full flex flex-col items-center justify-center p-4 bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100">
            <div className="mb-8">
                <HolidayLogo showBadge size={30} textClassName="font-bold text-2xl tracking-tight" />
            </div>

            <div className="w-full max-w-lg rounded-3xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-xl overflow-hidden">
                {/* 탑승권 상단 */}
                <div className="bg-sky-600 text-white px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-2 font-bold text-sm tracking-wide">
                        <Plane size={18} className="rotate-45" />
                        <span>BOARDING PASS</span>
                    </div>
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-white/20">
                        GATE 404
                    </span>
                </div>

                {/* 탑승권 본문 */}
                <div className="p-6 sm:p-8 space-y-6">
                    <div className="flex items-center justify-between gap-4">
                        <div>
                            <div className="text-[11px] font-mono text-gray-400">FROM</div>
                            <div className="text-3xl font-black tracking-tight">NOW</div>
                        </div>
                        <div className="flex-1 flex items-center gap-2 text-sky-500 dark:text-sky-400">
                            <span className="flex-1 border-t-2 border-dashed border-sky-300 dark:border-sky-700" />
                            <Plane size={20} className="shrink-0 rotate-45" />
                            <span className="flex-1 border-t-2 border-dashed border-sky-300 dark:border-sky-700" />
                        </div>
                        <div className="text-right">
                            <div className="text-[11px] font-mono text-gray-400">TO</div>
                            <div className="text-3xl font-black tracking-tight text-sky-600 dark:text-sky-400">???</div>
                        </div>
                    </div>

                    <div className="border-t border-dashed border-gray-200 dark:border-gray-800 pt-5 space-y-2 text-center">
                        <h1 className="text-lg sm:text-xl font-bold">어라, 항로를 살짝 벗어났어요!</h1>
                        <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
                            찾으시는 페이지가 지도에서 사라졌거나 주소가 잘못되었습니다.
                            <br className="hidden sm:block" />
                            다시 여행 일정으로 복귀해 볼까요?
                        </p>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2.5">
                        <Link
                            to="/travels"
                            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm transition-colors"
                        >
                            <Home size={16} />
                            <span>내 여행 일정으로</span>
                        </Link>
                        <Link
                            to="/logos"
                            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 font-semibold text-sm transition-colors"
                        >
                            <Sparkles size={15} className="text-sky-500 dark:text-sky-400" />
                            <span>로고 박물관</span>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default NotFound;
