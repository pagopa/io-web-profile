import { vi } from 'vitest';
import { ONE_ID_COOKIE, getOneIdentityEnv } from '../oneIdentity';

const setCookie = (value: string) => {
  document.cookie = `${ONE_ID_COOKIE}=${value}; path=/`;
};

afterEach(() => {
  document.cookie = `${ONE_ID_COOKIE}=; path=/; max-age=0`;
  vi.unstubAllEnvs();
});

describe('getOneIdentityEnv', () => {
  test.each([
    // not released: cookie decides
    [undefined, 'uat', 'uat'],
    [undefined, 'prod', 'prod'],
    [undefined, undefined, undefined],
    [undefined, 'on', undefined],
    ['dev', 'uat', 'uat'],
    // released: build env wins over cookie
    ['prod', 'uat', 'prod'],
    ['uat', 'prod', 'uat'],
    ['prod', undefined, 'prod'],
  ])('build env "%s", cookie "%s" -> %s', (buildEnv, cookie, expected) => {
    vi.stubEnv('NEXT_PUBLIC_ONE_IDENTITY_ENV', buildEnv as string);
    if (cookie) {
      setCookie(cookie);
    }
    expect(getOneIdentityEnv()).toBe(expected);
  });
});
