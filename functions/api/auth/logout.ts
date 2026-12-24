import { AUTH_COOKIE_NAME, buildCookieHeader, isSecureRequest } from '../_utils/security';

export async function onRequestPost(context: { request: Request }) {
    const headers = new Headers();
    headers.set(
        'Set-Cookie',
        buildCookieHeader(AUTH_COOKIE_NAME, '', {
            maxAge: 0,
            secure: isSecureRequest(context.request),
            httpOnly: true,
            sameSite: 'Lax',
        }),
    );

    return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers,
    });
}
