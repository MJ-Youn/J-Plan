/**
 * 개발자 도구 콘솔을 연 사용자에게 J-Plan ASCII 아트와 유쾌한 메시지를 출력합니다.
 */
export function printConsoleGreeting(): void {
    const ascii = `
      _        ____  _
     | |      |  _ \\| | __ _ _ __
  _  | |_____ | |_) | |/ _\` | '_ \\
 | |_| |_____||  __/| | (_| | | | |
  \\___/       |_|   |_|\\__,_|_| |_|
`;
    console.log(
        `%c${ascii}`,
        'color: #f59e0b; font-weight: bold; font-family: monospace; line-height: 1.15;',
    );
    console.log(
        '%c✈️ 여행 계획 세우다 개발자 도구까지 열어보신 당신, 혹시 진짜 파워 J이신가요?',
        'color: #fbbf24; font-size: 13px; font-weight: bold;',
    );
    console.log(
        '%c💡 힌트: 상단 로고를 5번 빠르게 탭하거나, 키보드 ↑↑↓↓←→←→BA 를 입력해 보세요! 숨겨진 로고 박물관(/logos)도 있어요.',
        'color: #94a3b8; font-size: 11px;',
    );
}
