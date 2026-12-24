import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Calendar, MapPin, MoreVertical, Edit2, Trash2, Upload, Users, LogOut, Bot, Copy, Search, Plane } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useTravelStore } from '../store/travelStore';
import type { Travel } from '../types/travel';
import { isTravelCompleted } from '../utils/weatherService';
import { detectTravelKeyword } from '../utils/easterEggKeywords';
import TravelDialog from '../components/travel/dialog/TravelDialog';
import JsonImportModal from '../components/travel/dialog/JsonImportModal';
import AiSkillGuideModal from '../components/travel/dialog/AiSkillGuideModal';

/**
 * 메인 여행 목록 페이지입니다.
 * 본인이 생성한 여행과 공유받은 공동 작업 여행을 함께 표시합니다.
 *
 * @author 윤명준 (MJ Yun)
 * @since 2026. 05. 14.
 */
const TravelList: React.FC = () => {
    const { travels, isLoading, fetchTravels, deleteTravel, duplicateTravel, importTravel } = useTravelStore();
    const navigate = useNavigate();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isJsonModalOpen, setIsJsonModalOpen] = useState(false);
    const [isAiSkillOpen, setIsAiSkillOpen] = useState(false);
    const [editTarget, setEditTarget] = useState<Travel | null>(null);
    const [openMenuId, setOpenMenuId] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<'all' | 'upcoming' | 'completed'>('all');

    useEffect(() => {
        fetchTravels();
    }, [fetchTravels]);

    const filteredTravels = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return travels.filter((t) => {
            const completed = isTravelCompleted(t.endDate);
            if (statusFilter === 'upcoming' && completed) return false;
            if (statusFilter === 'completed' && !completed) return false;
            if (!q) return true;
            return (
                t.name.toLowerCase().includes(q) ||
                (t.region && t.region.toLowerCase().includes(q))
            );
        });
    }, [travels, searchQuery, statusFilter]);

    const handleOpenCreate = () => {
        setEditTarget(null);
        setIsModalOpen(true);
    };

    const handleOpenEdit = (e: React.MouseEvent, travel: Travel) => {
        e.preventDefault();
        e.stopPropagation();
        setEditTarget(travel);
        setIsModalOpen(true);
        setOpenMenuId(null);
    };

    const handleDuplicate = async (e: React.MouseEvent, id: string) => {
        e.preventDefault();
        e.stopPropagation();
        setOpenMenuId(null);
        const cloned = await duplicateTravel(id);
        if (cloned) {
            navigate(`/travels/${cloned.id}`);
        }
    };

    const handleDelete = (e: React.MouseEvent, id: string) => {
        e.preventDefault();
        e.stopPropagation();
        if (window.confirm('정말 이 여행을 삭제하시겠습니까? 관련된 모든 일정이 삭제됩니다.')) {
            deleteTravel(id);
        }
        setOpenMenuId(null);
    };

    const handleLeaveShared = async (e: React.MouseEvent, id: string) => {
        e.preventDefault();
        e.stopPropagation();
        if (!window.confirm('이 공동 작업 여행을 내 목록에서 제거하시겠습니까?')) {
            return;
        }
        setOpenMenuId(null);
        if (!import.meta.env.DEV) {
            await fetch(`/api/data/travels/${id}/share?leave=1`, { method: 'DELETE' });
        }
        await fetchTravels();
    };

    const toggleMenu = (e: React.MouseEvent, id: string) => {
        e.preventDefault();
        e.stopPropagation();
        setOpenMenuId(openMenuId === id ? null : id);
    };

    return (
        <div className="h-full overflow-y-auto overscroll-contain">
            <div className="max-w-screen-2xl mx-auto w-full animate-fade-in-up pb-20">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
                <h2 className="text-3xl font-bold">내 여행 일정</h2>
                <div className="flex items-center space-x-2 flex-wrap gap-y-2">
                    <button
                        onClick={() => setIsAiSkillOpen(true)}
                        className="flex items-center space-x-1.5 bg-purple-50 hover:bg-purple-100 dark:bg-purple-950/40 dark:hover:bg-purple-900/50 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 px-3 sm:px-4 py-2 rounded-lg font-medium transition-colors shadow-sm text-sm"
                    >
                        <Bot size={18} />
                        <span className="hidden sm:inline">AI 일정 스킬</span>
                    </button>
                    <button
                        onClick={() => setIsJsonModalOpen(true)}
                        className="flex items-center space-x-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 px-3 sm:px-4 py-2 rounded-lg font-medium transition-colors shadow-sm text-sm"
                    >
                        <Upload size={18} />
                        <span className="hidden sm:inline">일정 가져오기</span>
                    </button>
                    <button
                        onClick={handleOpenCreate}
                        className="flex items-center space-x-2 bg-amber-600 hover:bg-amber-700 text-white px-3.5 sm:px-4 py-2 rounded-lg font-medium transition-colors shadow-md text-sm"
                    >
                        <Plus size={18} />
                        <span>새 여행 만들기</span>
                    </button>
                </div>
            </div>

            {travels.length > 0 && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                    <div className="relative flex-1 max-w-sm">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="여행명 또는 지역 검색..."
                            className="w-full pl-9 pr-3 py-2 text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                        />
                    </div>
                    <div className="flex items-center gap-1.5 bg-gray-100 dark:bg-gray-800 p-1 rounded-xl self-start sm:self-auto">
                        {(
                            [
                                { id: 'all', label: '전체' },
                                { id: 'upcoming', label: '예정 · 진행중' },
                                { id: 'completed', label: '완료' },
                            ] as const
                        ).map((tab) => (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => setStatusFilter(tab.id)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                                    statusFilter === tab.id
                                        ? 'bg-white dark:bg-gray-700 text-amber-600 dark:text-amber-400 shadow-sm'
                                        : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {isLoading ? (
                <div className="flex justify-center py-20">
                    <div className="w-10 h-10 border-4 border-amber-200 border-t-amber-600 rounded-full animate-spin"></div>
                </div>
            ) : travels.length === 0 ? (
                <div className="max-w-lg mx-auto my-8 rounded-3xl bg-white dark:bg-gray-800/80 border border-dashed border-amber-300 dark:border-amber-700/70 shadow-sm overflow-hidden">
                    <div className="bg-amber-50 dark:bg-amber-950/40 px-6 py-3 flex items-center justify-between border-b border-dashed border-amber-200 dark:border-amber-800/60">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-amber-700 dark:text-amber-400">
                            <Plane size={14} className="rotate-45" />
                            <span>BLANK BOARDING PASS</span>
                        </span>
                        <span className="text-[11px] font-mono text-amber-600/80 dark:text-amber-400/80">OPEN</span>
                    </div>
                    <div className="p-8 text-center space-y-4">
                        <p className="text-lg font-bold text-gray-800 dark:text-gray-100">아직 떠나지 않은 여행이 있어요</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            빈 탑승권에 첫 번째 목적지를 적어 멋진 여행을 시작해 보세요!
                        </p>
                        <button
                            onClick={handleOpenCreate}
                            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold text-sm transition-colors shadow-sm"
                        >
                            <Plus size={16} />
                            <span>첫 번째 여행 만들기</span>
                        </button>
                    </div>
                </div>
            ) : filteredTravels.length === 0 ? (
                <div className="text-center py-16 bg-gray-50 dark:bg-gray-800/50 rounded-2xl border border-dashed border-gray-300 dark:border-gray-700">
                    <p className="text-gray-500 dark:text-gray-400">검색 조건에 맞는 여행이 없습니다.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredTravels.map((travel) => {
                        const keywordMatch = detectTravelKeyword(travel.name, travel.region);
                        return (
                            <div
                                key={`${travel.ownerId || 'own'}_${travel.id}`}
                                className="relative"
                            >
                                <Link
                                    to={`/travels/${travel.id}`}
                                    className="group block h-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-6 hover:shadow-xl hover:border-amber-300 dark:hover:border-amber-600 transition-all cursor-pointer"
                                >
                                    <div className="pr-8">
                                        <div className="flex flex-wrap items-center gap-1.5 mb-2 empty:hidden">
                                            {travel.isShared && (
                                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                                                    <Users size={11} />
                                                    <span>공동 작업 · {travel.ownerName || '공유자'}</span>
                                                </span>
                                            )}
                                            {keywordMatch && (
                                                <span
                                                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold border ${keywordMatch.badgeClass}`}
                                                    title={keywordMatch.message}
                                                >
                                                    <span>{keywordMatch.emoji}</span>
                                                    <span>{keywordMatch.label}</span>
                                                </span>
                                            )}
                                        </div>
                                        <h3 className="text-xl font-semibold mb-3 group-hover:text-amber-600 dark:group-hover:text-amber-500 transition-colors line-clamp-1">{travel.name}</h3>
                                    </div>
                                    <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400 mt-4">
                                        <div className="flex items-center space-x-2">
                                            <Calendar
                                                size={16}
                                                className="text-gray-400"
                                            />
                                            <span>
                                                {travel.startDate} ~ {travel.endDate}
                                            </span>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <MapPin
                                                size={16}
                                                className="text-gray-400"
                                            />
                                            <span>{travel.region || '지역 정보 없음'}</span>
                                        </div>
                                    </div>
                                </Link>

                                {/* 햄버거 메뉴 (더보기) */}
                                <div className="absolute top-4 right-4 z-10">
                                    <button
                                        onClick={(e) => toggleMenu(e, travel.id)}
                                        className="p-1 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                                    >
                                        <MoreVertical size={20} />
                                    </button>

                                    {openMenuId === travel.id && (
                                        <div className="absolute right-0 mt-1 w-36 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg py-1 animate-in fade-in zoom-in-95">
                                            <button
                                                onClick={(e) => handleOpenEdit(e, travel)}
                                                className="w-full text-left px-4 py-2 text-sm flex items-center space-x-2 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                                            >
                                                <Edit2 size={14} />
                                                <span>수정</span>
                                            </button>
                                            <button
                                                onClick={(e) => handleDuplicate(e, travel.id)}
                                                className="w-full text-left px-4 py-2 text-sm flex items-center space-x-2 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                                            >
                                                <Copy size={14} />
                                                <span>복제</span>
                                            </button>
                                            {travel.isShared ? (
                                                <button
                                                    onClick={(e) => handleLeaveShared(e, travel.id)}
                                                    className="w-full text-left px-4 py-2 text-sm flex items-center space-x-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                                                >
                                                    <LogOut size={14} />
                                                    <span>나가기</span>
                                                </button>
                                            ) : (
                                                <button
                                                    onClick={(e) => handleDelete(e, travel.id)}
                                                    className="w-full text-left px-4 py-2 text-sm flex items-center space-x-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                                                >
                                                    <Trash2 size={14} />
                                                    <span>삭제</span>
                                                </button>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            <TravelDialog
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                editTarget={editTarget}
            />

            <JsonImportModal
                isOpen={isJsonModalOpen}
                onClose={() => setIsJsonModalOpen(false)}
                onImport={async (data) => {
                    await importTravel(data);
                    navigate(`/travels/${data.travel.id}`);
                }}
            />

            <AiSkillGuideModal
                isOpen={isAiSkillOpen}
                onClose={() => setIsAiSkillOpen(false)}
            />
            </div>
        </div>
    );
};

export default TravelList;
