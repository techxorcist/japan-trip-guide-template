export const config = {
  matcher: '/((?!api|_vercel|favicon.svg|icons/).*)',
};

export default function middleware(request) {
  const auth = request.headers.get('authorization');

  if (auth) {
    const [scheme, encoded] = auth.split(' ');
    if (scheme === 'Basic') {
      const decoded = atob(encoded);
      const [user, pass] = decoded.split(':');
      const expectedUser = process.env.BASIC_AUTH_USER || 'admin';
      const expectedPass = process.env.BASIC_AUTH_PASSWORD || '';

      if (user === expectedUser && pass === expectedPass && expectedPass !== '') {
        return;
      }
    }
  }

  return new Response('Authentication required', {
    status: 401,
    headers: {
      'WWW-Authenticate': 'Basic realm="Trip Guide"',
    },
  });
}
