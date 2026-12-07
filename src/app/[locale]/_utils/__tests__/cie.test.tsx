import { vi } from 'vitest';
import { ONE_ID_COOKIE } from '../oneIdentity';
import { redirectToCieLogin } from '../cie';

const CIE_ONE_IDENTITY_ENTITY_ID =
  'https://produzione.idserver.servizicie.interno.gov.it/idp/profile/SAML2/POST/SSO';

const assignMock = vi.fn();

beforeEach(() => {
  vi.stubGlobal('location', { ...window.location, assign: assignMock });
});

afterEach(() => {
  document.cookie = `${ONE_ID_COOKIE}=; path=/; max-age=0`;
  vi.unstubAllGlobals();
});

describe('redirectToCieLogin', () => {
  test('uses the legacy login when OneIdentity is disabled', () => {
    redirectToCieLogin({ type: 'L2' }, '/accedi/');

    expect(assignMock).toHaveBeenCalledWith(
      'https://api.example/v1/login?entityID=servizicie&authLevel=SpidL2&RelayState=ioapp'
    );
  });

  test('uses the OneIdentity login when OneIdentity is enabled', () => {
    document.cookie = `${ONE_ID_COOKIE}=prod; path=/`;

    redirectToCieLogin({ type: 'L2' }, '/accedi/');

    expect(assignMock).toHaveBeenCalledWith(
      `https://api.example/v2/login?env=PROD&min_auth_level=SpidL2&idp=${encodeURIComponent(
        CIE_ONE_IDENTITY_ENTITY_ID
      )}`
    );
  });
});
