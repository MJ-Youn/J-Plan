import { sanitizeInternalRedirect } from '../_utils/shareDb';
import { buildCookieHeader, isSecureRequest, OAUTH_STATE_COOKIE_NAME } from '../_utils/security';

/**
 * Turnstile 검증 후 Google OAuth 로그인 페이지로 리다이렉트합니다.
 * CSRF 방어를 위해 랜덤 nonce를 쿠키와 state에 함께 바인딩합니다.
 */
export async function onRequestGet(context: any) {
    const { request, env } = context;
    const url = new URL(request.url);
    const cfToken = url.searchParams.get('cf_token');
    const safeRedirect = sanitizeInternalRedirect(url.searchParams.get('redirect'));

    // 1. Turnstile 검증
    if (!cfToken) {
        return new Response('Missing Turnstile Token', { status: 400 });
    }

    try {
        const turnstileRes = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({
                secret: env.TURNSTILE_SECRET_KEY,
                response: cfToken,
            }),
        });

        const turnstileData: any = await turnstileRes.json();
        if (!turnstileData.success) {
            return new Response('Turnstile verification failed', { status: 403 });
        }
    } catch {
        return new Response('Error verifying turnstile', { status: 500 });
    }

    // 2. Google OAuth URL 생성 + CSRF state nonce 발급
    const clientId = env.GOOGLE_CLIENT_ID;
    const redirectUri = env.GOOGLE_REDIRECT_URI || `${url.origin}/api/auth/callback`;

    if (!clientId) {
        return new Response('Missing GOOGLE_CLIENT_ID', { status: 500 });
    }

    const nonce = crypto.randomUUID();
    const statePayload = btoa(JSON.stringify({ nonce, redirect: safeRedirect }));

    const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    authUrl.searchParams.set('client_id', clientId);
    authUrl.searchParams.set('redirect_uri', redirectUri);
    authUrl.searchParams.set('response_type', 'code');
    authUrl.searchParams.set('scope', 'email profile openid');
    authUrl.searchParams.set('access_type', 'online');
    authUrl.searchParams.set('prompt', 'select_account');
    authUrl.searchParams.set('state', statePayload);

    const headers = new Headers();
    headers.set('Location', authUrl.toString());
    headers.set(
        'Set-Cookie',
        buildCookieHeader(OAUTH_STATE_COOKIE_NAME, nonce, {
            maxAge: 300,
            secure: isSecureRequest(request),
            httpOnly: true,
            sameSite: 'Lax',
        }),
    );

    return new Response(null, { status: 302, headers });
}
