import { vi } from 'vitest';
import { getIdpLoginUrl } from '../loginUrl';

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('getIdpLoginUrl', () => {
  const params = { idp: 'https://posteid.poste.it', spidLevel: { type: 'L2' as const } };

  test('builds the legacy login url when OneIdentity is disabled', () => {
    expect(getIdpLoginUrl(params)).toBe(
      'https://api.example/v1/login?entityID=https%3A%2F%2Fposteid.poste.it&authLevel=SpidL2&RelayState=ioapp'
    );
  });

  test('builds the OneIdentity login url when OneIdentity is enabled', () => {
    vi.stubEnv('NEXT_PUBLIC_ONE_IDENTITY_ENV', 'uat');

    expect(getIdpLoginUrl(params)).toBe(
      'https://api.example/v2/login?env=UAT&min_auth_level=SpidL2&idp=https%3A%2F%2Fposteid.poste.it'
    );
  });
});
