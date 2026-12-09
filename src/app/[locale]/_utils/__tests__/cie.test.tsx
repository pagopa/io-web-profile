import { vi } from 'vitest';
import { ONE_ID_COOKIE } from '../oneIdentity';
import { redirectToCieLogin } from '../cie';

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

  test.each([
    ['uat', 'https://cie-uat.example/idp'],
    ['prod', 'https://cie-prod.example/idp'],
  ])('uses the OneIdentity login with the "%s" CIE IdP', (oneIdentityEnv, cieEntityId) => {
    document.cookie = `${ONE_ID_COOKIE}=${oneIdentityEnv}; path=/`;

    redirectToCieLogin({ type: 'L2' }, '/accedi/');

    expect(assignMock).toHaveBeenCalledWith(
      `https://api.example/v2/login?env=${oneIdentityEnv.toUpperCase()}&min_auth_level=SpidL2&idp=${encodeURIComponent(
        cieEntityId
      )}`
    );
  });
});
