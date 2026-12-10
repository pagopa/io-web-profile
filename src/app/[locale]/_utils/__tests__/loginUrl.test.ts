import { getIdpLoginUrl } from '../loginUrl';

describe('getIdpLoginUrl', () => {
  const params = { idp: 'https://posteid.poste.it', spidLevel: { type: 'L2' as const } };

  test('builds the legacy login url when OneIdentity is disabled', () => {
    expect(getIdpLoginUrl(params)).toBe(
      'https://api.example/v1/login?entityID=https%3A%2F%2Fposteid.poste.it&authLevel=SpidL2&RelayState=ioapp'
    );
  });

  test.each(['uat', 'prod'] as const)(
    'builds the OneIdentity login url with the "%s" env',
    oneIdentityEnv => {
      expect(getIdpLoginUrl({ ...params, oneIdentityEnv })).toBe(
        `https://api.example/v2/login?env=${oneIdentityEnv.toUpperCase()}&min_auth_level=SpidL2&idp=https%3A%2F%2Fposteid.poste.it`
      );
    }
  );
});
