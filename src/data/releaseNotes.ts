export interface ReleaseNoteEntry {
    version: string;
    date: string;
    title: string;
    highlights: string[];
}

export const GITHUB_REPO_URL = 'https://github.com/MJ-Youn/J-Plan';

export const RELEASE_NOTES: ReleaseNoteEntry[] = [
    {
        version: '2.1.0',
        date: '2026-12-21',
        title: '스마트 편집·예산·서비스 안내 & 운영 고도화',
        highlights: [
            '타임라인 실행 취소/다시 실행(Undo/Redo, Ctrl+Z) 및 사용자별 자동/수동 저장(기본값: 수동저장) 지원',
            '여행 복제, 여행 목록 검색·상태 필터(예정/완료), 목표 예산(Budget) 설정 및 초과 알림 추가',
            '일정 시간 겹침·이동시간 부족 경고 배지(항공 시차 예외), 짧은 일정 한 줄 컴팩트 뷰 및 오프라인 PWA 동기화 큐 지원',
            '지도 마커 hover 깜빡임 해결, 일자 변경 시 지도 자동 이동(fitBounds), 모바일 지원 공통 Tooltip 적용',
            '날씨(Open-Meteo)·환율(ExchangeRate-API) 출처 명시 및 클릭 시 새 탭에서 상세 날씨/실시간 환율 확인 연결',
            'AI 일정 프롬프트에 일정 사이 "이동" 일정 필수 포함 규칙 추가',
            '서비스 내 배포 버전 확인, 패치노트, Q&A 가이드, 버그 제보/피드백, 개인정보·암호화 안내, GitHub 바로가기 및 관리자 대시보드(/admin) 추가',
        ],
    },
    {
        version: '2.0.6',
        date: '2026-11-26',
        title: '날씨·환율 DB 스냅샷 & AI 영수증 정산 패치',
        highlights: [
            '종료된 여행의 날씨·환율 DB 스냅샷 저장 및 지도 지연 로드(Click-to-Load)로 외부 API 트래픽 절감',
            '일정 연동 경비 개별 카테고리 지정 및 AI 영수증 정산 Patch JSON(🔒 확정 경비 보호) 추가',
            '날씨 배너 일차/날짜 표기(N일차(MM/dd)) 및 모바일 반응형 개선',
        ],
    },
    {
        version: '2.0.5',
        date: '2026-11-26',
        title: '경비 카테고리 7종 세분화 & 모바일 다운로드 안정화',
        highlights: [
            '경비 카테고리를 7종(항공권, 렌트/교통, 숙소, 식비, 관광, 쇼핑(편의점), 기타)으로 세분화',
            'JSON 일괄 수정 모달에 경비·동행자 변경 요약 추가',
            '모바일 Safari/Chrome 환경 Excel(.xlsx) 다운로드 안정화',
        ],
    },
];

export interface FaqItem {
    question: string;
    answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
    {
        question: '왜 날씨가 "작년 기온"으로 표시되나요?',
        answer: '실시간 일기 예보(Open-Meteo API)는 출발일 기준 16일 이내 일정부터 제공됩니다. 출발일까지 16일 이상 남은 일정은 여행 준비에 참고할 수 있도록 작년 같은 기간의 실제 기온을 대신 표시하며, 16일 이내로 다가오면 자동으로 올해 실시간 예보로 전환됩니다.',
    },
    {
        question: '수정 내역은 언제 저장되나요? 오프라인에서도 수정할 수 있나요?',
        answer: '상단 헤더의 "자동저장 ON" 상태에서는 일정 수정 후 2.5초 뒤 자동으로 서버에 저장됩니다. 오프라인 상태이거나 네트워크가 불안정할 때는 브라우저 대기열에 임시 저장되었다가, 인터넷이 복구되면 자동으로 동기화됩니다.',
    },
    {
        question: '여행 필수 서류 보관함의 파일은 안전하게 보관되나요?',
        answer: '네. 업로드하는 파일(항공권, 바우처, QR 등)은 서버에서 AES-256-GCM 방식으로 암호화한 뒤 비공개 R2 스토리지에 저장됩니다. 퍼블릭 URL이 존재하지 않으며, 소유자 또는 허용된 공동 작업자가 인증된 API를 통해서만 복호화해 열람할 수 있습니다.',
    },
    {
        question: '공유 링크의 "읽기 전용"과 "공동 편집"은 어떤 차이가 있나요?',
        answer: '"읽기 전용" 링크는 로그인 없이도 일정표와 지도를 볼 수 있지만 수정할 수 없습니다. "공동 편집" 링크로 참여하거나 공동 작업자로 등록된 사용자는 함께 일정을 수정할 수 있으며, 리비전(revision) 기반 충돌 감지로 동시 수정 시 덮어쓰기를 방지합니다.',
    },
    {
        question: 'AI로 여행 일정을 한 번에 만들려면 어떻게 하나요?',
        answer: '여행 목록 상단의 "AI 일정 스킬" 버튼을 누르면 여행 조건에 맞는 J-Plan 전용 JSON 생성 프롬프트를 복사할 수 있습니다. Gemini, ChatGPT, Claude 등에 붙여넣어 받은 JSON을 "일정 가져오기"로 넣으면 타임라인·지도·경비가 한 번에 생성됩니다.',
    },
];
