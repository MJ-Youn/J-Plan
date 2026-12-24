import { jwtVerify, SignJWT, type JWTPayload } from 'jose';

export const AUTH_COOKIE_NAME = 'auth_token';
export const OAUTH_STATE_COOKIE_NAME = 'oauth_state';
export const SHARE_ACCESS_COOKIE_NAME = 'share_access';

/**
 * 요청 프로토콜이 HTTPS인지 판별합니다. (로컬 HTTP 개발 환경 호환)
 */
export function isSecureRequest(request: Request): boolean {
    try {
        return new URL(request.url).protocol === 'https:';
    } catch {
        return true;
    }
}

/**
 * Cookie 헤더에서 정확한 쿠키 이름과 일치하는 값을 안전하게 추출합니다.
 */
export function getCookieValue(request: Request, name: string): string | null {
    const cookieHeader = request.headers.get('Cookie');
    if (!cookieHeader) return null;

    const prefix = `${name}=`;
    const parts = cookieHeader.split(';');
    for (const part of parts) {
        const trimmed = part.trim();
        if (trimmed.startsWith(prefix)) {
            const value = trimmed.slice(prefix.length);
            return value || null;
        }
    }
    return null;
}

/**
 * JWT 서명·검증용 시크릿 키를 반환합니다.
 * 미설정 시 하드코딩된 기본값을 사용하지 않고 예외를 발생시킵니다 (Fail-Closed).
 */
export function getJwtSecretBytes(env: Record<string, unknown>): Uint8Array {
    const raw = typeof env.JWT_SECRET === 'string' ? env.JWT_SECRET.trim() : '';
    if (!raw) {
        throw new Error('JWT_SECRET environment variable is required');
    }
    return new TextEncoder().encode(raw);
}

/**
 * 인증 쿠키 헤더 문자열을 생성합니다. (HTTPS 환경에서는 Secure 강제)
 */
export function buildCookieHeader(
    name: string,
    value: string,
    options: { maxAge: number; secure: boolean; httpOnly?: boolean; sameSite?: 'Lax' | 'Strict'; path?: string },
): string {
    const parts = [
        `${name}=${value}`,
        `Path=${options.path ?? '/'}`,
        `Max-Age=${options.maxAge}`,
        `SameSite=${options.sameSite ?? 'Lax'}`,
    ];
    if (options.httpOnly !== false) {
        parts.push('HttpOnly');
    }
    if (options.secure) {
        parts.push('Secure');
    }
    return parts.join('; ');
}

/**
 * HS256 알고리즘을 명시해 JWT 토큰을 검증합니다.
 */
export async function verifyHs256Jwt(token: string, env: Record<string, unknown>): Promise<JWTPayload> {
    const secret = getJwtSecretBytes(env);
    const { payload } = await jwtVerify(token, secret, { algorithms: ['HS256'] });
    return payload;
}

/**
 * Turnstile 검증을 통과한 비로그인 공유 링크 열람자에게 발급할 단기 공유 접근 쿠키 JWT를 생성합니다.
 */
export async function signShareAccessToken(shareId: string, env: Record<string, unknown>): Promise<string> {
    const secret = getJwtSecretBytes(env);
    return new SignJWT({ shareId, scope: 'share_view' })
        .setProtectedHeader({ alg: 'HS256' })
        .setIssuedAt()
        .setExpirationTime('2h')
        .sign(secret);
}

/**
 * 비로그인 공유 접근 쿠키가 현재 shareId에 유효한지 검증합니다.
 */
export async function verifyShareAccessCookie(
    request: Request,
    shareId: string,
    env: Record<string, unknown>,
): Promise<boolean> {
    const token = getCookieValue(request, SHARE_ACCESS_COOKIE_NAME);
    if (!token) return false;
    try {
        const payload = await verifyHs256Jwt(token, env);
        return payload.scope === 'share_view' && payload.shareId === shareId;
    } catch {
        return false;
    }
}

/**
 * 타이밍 공격을 완화하기 위한 고정 시간 문자열 비교 함수입니다.
 */
export function safeEqualStrings(a: string, b: string): boolean {
    if (a.length !== b.length) return false;
    let diff = 0;
    for (let i = 0; i < a.length; i++) {
        diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
    }
    return diff === 0;
}

/**
 * 요청 Origin 헤더가 존재하는 경우 동일 출처인지 검증합니다.
 */
export function isSameOriginIfPresent(request: Request): boolean {
    const origin = request.headers.get('Origin');
    if (!origin) return true;
    try {
        const reqOrigin = new URL(request.url).origin;
        return origin === reqOrigin;
    } catch {
        return false;
    }
}
