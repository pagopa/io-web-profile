import { parsePublicEnv } from '../env';

const VALID_ENV = {
  NEXT_PUBLIC_URL_SPID_LOGIN: 'https://api.example/v1/login',
  NEXT_PUBLIC_SPID_CIE_ENTITY_ID: 'servizicie',
  NEXT_PUBLIC_ONE_IDENTITY_LOGIN_URL: 'https://api.example/v2/login',
  NEXT_PUBLIC_ONE_IDENTITY_CIE_ENTITY_ID: 'https://cie.example/idp/profile/SAML2/POST/SSO',
};

describe('parsePublicEnv', () => {
  test('returns the variables when they are all valid', () => {
    expect(parsePublicEnv(VALID_ENV)).toEqual(VALID_ENV);
  });

  test('throws naming every missing or invalid variable', () => {
    expect(() =>
      parsePublicEnv({
        ...VALID_ENV,
        NEXT_PUBLIC_SPID_CIE_ENTITY_ID: '  ',
        NEXT_PUBLIC_ONE_IDENTITY_LOGIN_URL: undefined,
        NEXT_PUBLIC_URL_SPID_LOGIN: 'javascript:alert(1)',
      })
    ).toThrow(
      'Invalid or missing environment variables: NEXT_PUBLIC_URL_SPID_LOGIN, NEXT_PUBLIC_SPID_CIE_ENTITY_ID, NEXT_PUBLIC_ONE_IDENTITY_LOGIN_URL'
    );
  });
});
