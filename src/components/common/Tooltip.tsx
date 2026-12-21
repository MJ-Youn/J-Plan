import React, { useEffect, useRef, useState } from 'react';

interface TooltipProps {
    content: React.ReactNode;
    children: React.ReactNode;
    className?: string;
    stopPropagationOnTap?: boolean;
}

/**
 * 데스크톱(hover/focus)과 모바일(tap) 모두에서 동작하며,
 * overflow-hidden / overflow-x-auto 컨테이너에 잘리지 않도록 fixed 좌표로 렌더링되는 툴팁 컴포넌트입니다.
 */
export const Tooltip: React.FC<TooltipProps> = ({ content, children, className = '', stopPropagationOnTap = true }) => {
    const [open, setOpen] = useState(false);
    const [pos, setPos] = useState<{ top: number; left: number; above: boolean } | null>(null);
    const triggerRef = useRef<HTMLSpanElement>(null);

    const updatePos = () => {
        if (!triggerRef.current) return;
        const rect = triggerRef.current.getBoundingClientRect();
        const tooltipWidth = 260;
        const left = Math.max(12, Math.min(rect.left + rect.width / 2 - tooltipWidth / 2, window.innerWidth - tooltipWidth - 12));
        const spaceBelow = window.innerHeight - rect.bottom;
        const above = spaceBelow < 110 && rect.top > 110;
        const top = above ? rect.top - 6 : rect.bottom + 6;
        setPos({ top, left, above });
    };

    const handleOpen = () => {
        updatePos();
        setOpen(true);
    };

    useEffect(() => {
        if (!open) return;
        const handlePointerDown = (e: PointerEvent) => {
            if (triggerRef.current && !triggerRef.current.contains(e.target as Node)) {
                setOpen(false);
            }
        };
        document.addEventListener('pointerdown', handlePointerDown);
        return () => document.removeEventListener('pointerdown', handlePointerDown);
    }, [open]);

    return (
        <span
            ref={triggerRef}
            className={`inline-flex items-center ${className}`}
            onMouseEnter={handleOpen}
            onMouseLeave={() => setOpen(false)}
            onFocus={handleOpen}
            onBlur={() => setOpen(false)}
            onClick={(e) => {
                if (stopPropagationOnTap) {
                    e.stopPropagation();
                }
                if (open) {
                    setOpen(false);
                } else {
                    handleOpen();
                }
            }}
        >
            {children}
            {open && pos && (
                <div
                    role="tooltip"
                    style={{
                        top: pos.top,
                        left: pos.left,
                        transform: pos.above ? 'translateY(-100%)' : undefined,
                    }}
                    className="fixed z-[3500] w-64 max-w-[calc(100vw-24px)] px-3 py-2 rounded-xl bg-gray-900/95 dark:bg-zinc-800/95 text-white text-[11px] leading-relaxed font-normal shadow-xl border border-gray-700/60 dark:border-zinc-700 pointer-events-none whitespace-normal text-left"
                >
                    {content}
                </div>
            )}
        </span>
    );
};
