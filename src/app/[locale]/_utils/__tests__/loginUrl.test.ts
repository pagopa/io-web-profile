import { vi } from 'vitest';
import { getIdpLoginUrl } from '../loginUrl';
import { ONE_ID_COOKIE } from '../oneIdentity';

afterEach(() => {
  vi.unstubAllEnvs();
  document.cookie = `${ONE_ID_COOKIE}=; path=/; max-age=0`;
});

describe('getIdpLoginUrl', () => {
  const params = { idp: 'https://posteid.poste.it', spidLevel: { type: 'L2' as const } };

  test('builds the legacy login url when OneIdentity is disabled', () => {
    expect(getIdpLoginUrl(params)).toBe(
      'https://api.example/v1/login?entityID=https%3A%2F%2Fposteid.poste.it&authLevel=SpidL2&RelayState=ioapp'
    );
  });

  test.each(['uat', 'prod'])('uses OneIdentity with the "%s" env from the cookie', cookie => {
    document.cookie = `${ONE_ID_COOKIE}=${cookie}; path=/`;

    expect(getIdpLoginUrl(params)).toBe(
      `https://api.example/v2/login?env=${cookie.toUpperCase()}&min_auth_level=SpidL2&idp=https%3A%2F%2Fposteid.poste.it`
    );
  });

  test('builds the OneIdentity login url when OneIdentity is enabled', () => {
    vi.stubEnv('NEXT_PUBLIC_ONE_IDENTITY_ENV', 'uat');

    expect(getIdpLoginUrl(params)).toBe(
      'https://api.example/v2/login?env=UAT&min_auth_level=SpidL2&idp=https%3A%2F%2Fposteid.poste.it'
    );
  });
});
