import React, { useState } from 'react';
import {
    ChevronDown,
    ChevronUp,
    ExternalLink,
    HelpCircle,
    MessageSquarePlus,
    Send,
    ShieldCheck,
    Sparkles,
    X,
} from 'lucide-react';
import { FAQ_ITEMS, GITHUB_REPO_URL, RELEASE_NOTES } from '../../data/releaseNotes';
import { useEscapeKey } from '../../hooks/useEscapeKey';

interface BaseModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export const ReleaseNotesModal: React.FC<BaseModalProps> = ({ isOpen, onClose }) => {
    useEscapeKey(isOpen, onClose);
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
            <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-zinc-800 w-full max-w-xl max-h-[85vh] flex flex-col overflow-hidden">
                <div className="px-5 py-4 border-b border-gray-100 dark:border-zinc-800 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Sparkles size={18} className="text-amber-500" />
                        <h3 className="font-bold text-base sm:text-lg">업데이트 내역 (Patch Notes)</h3>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-zinc-800"
                    >
                        <X size={18} />
                    </button>
                </div>
                <div className="p-5 overflow-y-auto space-y-5">
                    {RELEASE_NOTES.map((note, idx) => (
                        <div
                            key={note.version}
                            className={`p-4 rounded-xl border ${
                                idx === 0
                                    ? 'bg-amber-50/50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800/50'
                                    : 'bg-gray-50/60 dark:bg-zinc-800/40 border-gray-200 dark:border-zinc-700/60'
                            }`}
                        >
                            <div className="flex items-center justify-between gap-2 mb-1.5">
                                <div className="flex items-center gap-2">
                                    <span className="px-2 py-0.5 rounded-full text-xs font-extrabold bg-amber-600 text-white">
                                        v{note.version}
                                    </span>
                                    {idx === 0 && (
                                        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                                            LATEST
                                        </span>
                                    )}
                                </div>
                                <span className="text-xs text-gray-400">{note.date}</span>
                            </div>
                            <h4 className="font-bold text-sm text-gray-900 dark:text-gray-100 mb-2">{note.title}</h4>
                            <ul className="space-y-1.5 text-xs text-gray-600 dark:text-gray-300 list-disc pl-4">
                                {note.highlights.map((item, i) => (
                                    <li key={i} className="leading-relaxed">
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
                <div className="px-5 py-3 border-t border-gray-100 dark:border-zinc-800 flex items-center justify-between text-xs text-gray-500">
                    <a
                        href={`${GITHUB_REPO_URL}/blob/main/RELEASE.md`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 hover:underline font-semibold"
                    >
                        GitHub에서 전체 RELEASE.md 보기 <ExternalLink size={12} />
                    </a>
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-zinc-800 hover:bg-gray-200 dark:hover:bg-zinc-700 font-semibold text-gray-700 dark:text-gray-200"
                    >
                        닫기
                    </button>
                </div>
            </div>
        </div>
    );
};

export const FaqModal: React.FC<BaseModalProps> = ({ isOpen, onClose }) => {
    const [openIdx, setOpenIdx] = useState<number | null>(0);
    useEscapeKey(isOpen, onClose);
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
            <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-zinc-800 w-full max-w-xl max-h-[85vh] flex flex-col overflow-hidden">
                <div className="px-5 py-4 border-b border-gray-100 dark:border-zinc-800 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <HelpCircle size={18} className="text-sky-500" />
                        <h3 className="font-bold text-base sm:text-lg">자주 묻는 질문 (Q&A)</h3>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-zinc-800"
                    >
                        <X size={18} />
                    </button>
                </div>
                <div className="p-5 overflow-y-auto space-y-2.5">
                    {FAQ_ITEMS.map((item, idx) => {
                        const expanded = openIdx === idx;
                        return (
                            <div
                                key={idx}
                                className="rounded-xl border border-gray-200 dark:border-zinc-700/70 overflow-hidden bg-gray-50/40 dark:bg-zinc-800/30"
                            >
                                <button
                                    type="button"
                                    onClick={() => setOpenIdx(expanded ? null : idx)}
                                    className="w-full px-4 py-3 text-left flex items-center justify-between gap-2 text-xs sm:text-sm font-bold text-gray-900 dark:text-gray-100 hover:bg-gray-100/70 dark:hover:bg-zinc-800/60 transition-colors"
                                >
                                    <span>Q. {item.question}</span>
                                    {expanded ? <ChevronUp size={16} className="shrink-0 text-gray-400" /> : <ChevronDown size={16} className="shrink-0 text-gray-400" />}
                                </button>
                                {expanded && (
                                    <div className="px-4 pb-3.5 pt-1 text-xs text-gray-600 dark:text-gray-300 leading-relaxed border-t border-gray-100 dark:border-zinc-800">
                                        {item.answer}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export const FeedbackModal: React.FC<BaseModalProps> = ({ isOpen, onClose }) => {
    const [type, setType] = useState<'feature' | 'bug' | 'other'>('feature');
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    useEscapeKey(isOpen, onClose, { isDirty: Boolean(title.trim() || content.trim()) });
    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim() || !content.trim()) return;
        setIsSubmitting(true);
        try {
            if (!import.meta.env.DEV) {
                const res = await fetch('/api/feedback', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        type,
                        title: title.trim(),
                        content: content.trim(),
                        path: window.location.pathname,
                    }),
                });
                if (!res.ok) {
                    alert('피드백 전송에 실패했습니다. 잠시 후 다시 시도해 주세요.');
                    return;
                }
            }
            setSubmitted(true);
            setTitle('');
            setContent('');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
            <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-zinc-800 w-full max-w-md overflow-hidden">
                <div className="px-5 py-4 border-b border-gray-100 dark:border-zinc-800 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <MessageSquarePlus size={18} className="text-emerald-500" />
                        <h3 className="font-bold text-base">버그 제보 · 기능 요청</h3>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-zinc-800"
                    >
                        <X size={18} />
                    </button>
                </div>

                {submitted ? (
                    <div className="p-6 text-center space-y-3">
                        <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">소중한 의견이 전달되었습니다!</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">검토 후 다음 업데이트에 반영하겠습니다.</p>
                        <button
                            type="button"
                            onClick={() => {
                                setSubmitted(false);
                                onClose();
                            }}
                            className="px-4 py-2 rounded-xl bg-amber-600 text-white text-xs font-bold hover:bg-amber-700"
                        >
                            확인
                        </button>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="p-5 space-y-3">
                        <div className="flex gap-1.5 bg-gray-100 dark:bg-zinc-800 p-1 rounded-xl text-xs font-semibold">
                            {(
                                [
                                    { id: 'feature', label: '기능 요청' },
                                    { id: 'bug', label: '버그 제보' },
                                    { id: 'other', label: '기타 문의' },
                                ] as const
                            ).map((t) => (
                                <button
                                    key={t.id}
                                    type="button"
                                    onClick={() => setType(t.id)}
                                    className={`flex-1 py-1.5 rounded-lg transition-colors ${
                                        type === t.id
                                            ? 'bg-white dark:bg-zinc-700 text-amber-600 dark:text-amber-400 shadow-sm'
                                            : 'text-gray-500'
                                    }`}
                                >
                                    {t.label}
                                </button>
                            ))}
                        </div>
                        <input
                            type="text"
                            required
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="제목을 입력해 주세요"
                            className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                        />
                        <textarea
                            required
                            rows={4}
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            placeholder="재현 방법이나 원하시는 기능을 자세히 적어주시면 큰 도움이 됩니다."
                            className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-amber-500/40 resize-none"
                        />
                        <div className="flex justify-end gap-2 pt-1">
                            <button
                                type="button"
                                onClick={onClose}
                                className="px-3.5 py-2 rounded-xl text-xs font-semibold text-gray-500 hover:bg-gray-100 dark:hover:bg-zinc-800"
                            >
                                취소
                            </button>
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold disabled:opacity-50"
                            >
                                <Send size={13} />
                                {isSubmitting ? '전송 중...' : '보내기'}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
};

export const PrivacyPolicyModal: React.FC<BaseModalProps> = ({ isOpen, onClose }) => {
    useEscapeKey(isOpen, onClose);
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
            <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-zinc-800 w-full max-w-lg max-h-[85vh] flex flex-col overflow-hidden">
                <div className="px-5 py-4 border-b border-gray-100 dark:border-zinc-800 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <ShieldCheck size={18} className="text-indigo-500" />
                        <h3 className="font-bold text-base">개인정보 처리 및 서류 암호화 안내</h3>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-zinc-800"
                    >
                        <X size={18} />
                    </button>
                </div>
                <div className="p-5 overflow-y-auto space-y-3 text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
                    <div>
                        <h4 className="font-bold text-gray-900 dark:text-gray-100 mb-1">1. 수집하는 최소 정보</h4>
                        <p>Google OAuth 로그인 시 사용자 식별 및 공동 작업자 표시를 위해 이메일, 이름, 프로필 이미지 URL만 저장합니다.</p>
                    </div>
                    <div>
                        <h4 className="font-bold text-gray-900 dark:text-gray-100 mb-1">2. 서류 보관함 암호화 (AES-256-GCM)</h4>
                        <p>업로드된 e-티켓·숙소 바우처·QR 파일은 서버에서 AES-256-GCM으로 암호화된 뒤 비공개 R2 버킷에 저장되며, 권한이 검증된 사용자에게만 복호화해 제공합니다.</p>
                    </div>
                    <div>
                        <h4 className="font-bold text-gray-900 dark:text-gray-100 mb-1">3. 데이터 삭제 및 보관</h4>
                        <p>여행을 삭제하면 연결된 일정 JSON, 공유 링크, 협업자 정보 및 암호화된 첨부 서류까지 즉시 영구 삭제됩니다.</p>
                    </div>
                </div>
            </div>
        </div>
    );
};
