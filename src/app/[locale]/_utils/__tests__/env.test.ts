import { parseEnv } from '../env';

const VALID_ENV = {
  NEXT_PUBLIC_URL_SPID_LOGIN: 'https://api.example/v1/login',
  NEXT_PUBLIC_SPID_CIE_ENTITY_ID: 'servizicie',
  NEXT_PUBLIC_ONE_IDENTITY_LOGIN_URL: 'https://api.example/v2/login',
  NEXT_PUBLIC_ONE_IDENTITY_CIE_ENTITY_ID_UAT: 'https://cie-uat.example/idp',
  NEXT_PUBLIC_ONE_IDENTITY_CIE_ENTITY_ID_PROD: 'https://cie-prod.example/idp',
  NEXT_PUBLIC_ONE_IDENTITY_IDPS_URL: undefined,
};

describe('parseEnv', () => {
  test('returns the variables when they are all valid', () => {
    expect(parseEnv(VALID_ENV)).toEqual(VALID_ENV);
  });

  test.each([undefined, ''])('treats IdP list url "%s" as not configured', value => {
    expect(
      parseEnv({ ...VALID_ENV, NEXT_PUBLIC_ONE_IDENTITY_IDPS_URL: value })
        .NEXT_PUBLIC_ONE_IDENTITY_IDPS_URL
    ).toBeUndefined();
  });

  test('accepts an IdP list url override', () => {
    expect(
      parseEnv({ ...VALID_ENV, NEXT_PUBLIC_ONE_IDENTITY_IDPS_URL: 'http://localhost:7071/idps' })
        .NEXT_PUBLIC_ONE_IDENTITY_IDPS_URL
    ).toBe('http://localhost:7071/idps');
  });

  test('throws naming every missing or invalid variable', () => {
    expect(() =>
      parseEnv({
        ...VALID_ENV,
        NEXT_PUBLIC_SPID_CIE_ENTITY_ID: '  ',
        NEXT_PUBLIC_ONE_IDENTITY_LOGIN_URL: undefined,
        NEXT_PUBLIC_URL_SPID_LOGIN: 'javascript:alert(1)',
        NEXT_PUBLIC_ONE_IDENTITY_IDPS_URL: 'not-a-url',
      })
    ).toThrow(
      'Invalid or missing environment variables: NEXT_PUBLIC_URL_SPID_LOGIN, NEXT_PUBLIC_SPID_CIE_ENTITY_ID, NEXT_PUBLIC_ONE_IDENTITY_LOGIN_URL, NEXT_PUBLIC_ONE_IDENTITY_IDPS_URL'
    );
  });
});
