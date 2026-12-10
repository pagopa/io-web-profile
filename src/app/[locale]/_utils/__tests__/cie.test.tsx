import { redirectToCieLogin } from '../cie';
import { storageLoginInfoOps } from '../storage';

const assignMock = vi.fn();

beforeEach(() => {
  vi.stubGlobal('location', { ...window.location, assign: assignMock });
});

afterEach(() => {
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
  ] as const)('uses the OneIdentity login with the "%s" CIE IdP', (oneIdentityEnv, cieEntityId) => {
    redirectToCieLogin({ type: 'L2' }, '/accedi/', oneIdentityEnv);

    expect(storageLoginInfoOps.read()).toEqual(expect.objectContaining({ oneIdentityEnv }));

    expect(assignMock).toHaveBeenCalledWith(
      `https://api.example/v2/login?env=${oneIdentityEnv.toUpperCase()}&min_auth_level=SpidL2&idp=${encodeURIComponent(
        cieEntityId
      )}`
    );
  });
});
