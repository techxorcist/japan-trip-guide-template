import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import middleware, { parseBasicAuth } from '../middleware.js';

const saved = {};

beforeEach(() => {
  saved.user = process.env.BASIC_AUTH_USER;
  saved.pass = process.env.BASIC_AUTH_PASSWORD;
  process.env.BASIC_AUTH_USER = 'traveller';
  process.env.BASIC_AUTH_PASSWORD = 'tokyo:2027';
});

afterEach(() => {
  for (const [key, value] of [['BASIC_AUTH_USER', saved.user], ['BASIC_AUTH_PASSWORD', saved.pass]]) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

function request(authorization) {
  const headers = authorization === undefined ? {} : { authorization };
  return new Request('https://example.test/', { headers });
}

const basic = (user, pass) => `Basic ${btoa(`${user}:${pass}`)}`;

test('correct credentials pass through, including a password containing colons', () => {
  assert.equal(middleware(request(basic('traveller', 'tokyo:2027'))), undefined);
});

test('wrong password, wrong user, and no header all get a 401 challenge', () => {
  for (const auth of [basic('traveller', 'tokyo'), basic('someone', 'tokyo:2027'), undefined]) {
    const res = middleware(request(auth));
    assert.equal(res.status, 401);
    assert.match(res.headers.get('www-authenticate'), /^Basic /);
  }
});

test('malformed headers get a 401, not a thrown error', () => {
  for (const auth of ['Basic', 'Basic !!!not-base64!!!', `Basic ${btoa('no-colon')}`, 'Bearer abc', '']) {
    assert.equal(middleware(request(auth)).status, 401);
  }
});

test('fails closed when no password is configured, even for an empty password', () => {
  delete process.env.BASIC_AUTH_PASSWORD;
  assert.equal(middleware(request(basic('traveller', ''))).status, 401);
  assert.equal(middleware(request(basic('admin', ''))).status, 401);
});

test('parseBasicAuth splits on the first colon only', () => {
  assert.deepEqual(parseBasicAuth(basic('u', 'a:b:c')), { user: 'u', pass: 'a:b:c' });
  assert.deepEqual(parseBasicAuth(basic('u', '')), { user: 'u', pass: '' });
  assert.equal(parseBasicAuth(null), null);
});
