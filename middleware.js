export const config = {
  matcher: '/((?!api|_vercel|favicon.svg|icons/).*)',
};

// Parses an "Authorization: Basic …" header into { user, pass }, or null if it is
// not a well-formed Basic credential. Per RFC 7617 the user-id cannot contain a
// colon but the password can, so split on the first colon only.
export function parseBasicAuth(header) {
  if (!header) return null;
  const [scheme, encoded] = header.split(' ');
  if (scheme !== 'Basic' || !encoded) return null;

  let decoded;
  try {
    decoded = atob(encoded);
  } catch {
    return null;
  }

  const sep = decoded.indexOf(':');
  if (sep === -1) return null;
  return { user: decoded.slice(0, sep), pass: decoded.slice(sep + 1) };
}

export default function middleware(request) {
  const credentials = parseBasicAuth(request.headers.get('authorization'));
  const expectedUser = process.env.BASIC_AUTH_USER || 'admin';
  const expectedPass = process.env.BASIC_AUTH_PASSWORD || '';

  if (
    credentials &&
    expectedPass !== '' &&
    credentials.user === expectedUser &&
    credentials.pass === expectedPass
  ) {
    return;
  }

  return new Response('Authentication required', {
    status: 401,
    headers: {
      'WWW-Authenticate': 'Basic realm="Trip Guide"',
    },
  });
}
