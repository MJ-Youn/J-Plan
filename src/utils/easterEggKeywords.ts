export interface TravelKeywordMatch {
    id: string;
    emoji: string;
    label: string;
    message: string;
    badgeClass: string;
}

const KEYWORD_RULES: Array<{
    id: string;
    patterns: RegExp[];
    emoji: string;
    label: string;
    message: string;
    badgeClass: string;
}> = [
    {
        id: 'jeju',
        patterns: [/제주/i, /jeju/i, /서귀포/i, /한라산/i],
        emoji: '🍊',
        label: '감귤 나라',
        message: '상큼한 제주 여행! 감귤이랑 흑돼지 챙기세요',
        badgeClass: 'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/40 dark:text-orange-300 dark:border-orange-800/60',
    },
    {
        id: 'japan',
        patterns: [/일본/i, /오사카/i, /도쿄/i, /교토/i, /후쿠오카/i, /삿포로/i, /오키나와/i, /japan/i, /tokyo/i, /osaka/i],
        emoji: '🌸',
        label: '벚꽃 에디션',
        message: '즐거운 일본 여행! 교통카드(Suica/ICOCA) 잊지 마세요',
        badgeClass: 'bg-pink-50 text-pink-700 border-pink-200 dark:bg-pink-950/40 dark:text-pink-300 dark:border-pink-800/60',
    },
    {
        id: 'winter',
        patterns: [/크리스마스/i, /겨울/i, /스키/i, /눈꽃/i, /christmas/i, /winter/i],
        emoji: '❄️',
        label: '겨울 왕국',
        message: '따뜻한 목도리와 핫팩 필수! 포근한 겨울 여행 되세요',
        badgeClass: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-800/60',
    },
    {
        id: 'beach',
        patterns: [/바다/i, /휴양/i, /하와이/i, /괌/i, /사이판/i, /발리/i, /다낭/i, /세부/i, /보라카이/i, /beach/i, /bali/i, /hawaii/i],
        emoji: '🌴',
        label: '휴양 모드',
        message: '선크림과 선글라스 챙기고 파도 소리 들으러 가요!',
        badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60',
    },
    {
        id: 'europe',
        patterns: [/유럽/i, /파리/i, /런던/i, /로마/i, /스위스/i, /바르셀로나/i, /프라하/i, /paris/i, /london/i, /europe/i],
        emoji: '🏰',
        label: '유럽 투어',
        message: '유럽 감성 충전! 소매치기 조심하고 인생샷 많이 남기세요',
        badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-300 dark:border-indigo-800/60',
    },
];

/**
 * 여행 제목이나 지역명에서 이스터에그 키워드를 감지합니다.
 */
export function detectTravelKeyword(title?: string, region?: string): TravelKeywordMatch | null {
    const text = `${title || ''} ${region || ''}`.trim();
    if (!text) return null;

    for (const rule of KEYWORD_RULES) {
        if (rule.patterns.some((re) => re.test(text))) {
            return {
                id: rule.id,
                emoji: rule.emoji,
                label: rule.label,
                message: rule.message,
                badgeClass: rule.badgeClass,
            };
        }
    }
    return null;
}
