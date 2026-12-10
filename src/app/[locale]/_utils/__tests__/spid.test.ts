import { SHA256 } from 'crypto-js';
import { redirectToSpidLogin } from '../spid';
import { trackEvent } from '../mixpanel';
import {
  storageLoginInfoOps,
  storagePrivilegeOps,
  storageTokenOps,
  storageUserOps,
} from '../storage';
import { ROUTES } from '../routes';

vi.mock('../mixpanel', () => ({ trackEvent: vi.fn() }));
vi.mock('../jwt', () => ({ userFromJwtToken: () => ({ taxCode: 'TAXCODE' }) }));

const assignMock = vi.fn();

beforeEach(() => {
  vi.stubGlobal('location', { ...window.location, assign: assignMock });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('redirectToSpidLogin', () => {
  test('saves the login data, tracks the events, clears the session and redirects', () => {
    const deleteTokenSpy = vi.spyOn(storageTokenOps, 'delete');
    storageUserOps.write({
      uid: '001',
      taxCode: 'TAXCODE',
      name: 'Carla',
      surname: 'Rossi',
      email: 'carla@rossi.com',
      spidLevel: { value: 'SPIDLevel2' },
    });

    redirectToSpidLogin('posteid', 'Poste ID', { type: 'L2' }, ROUTES.LOGIN_L2);

    expect(storageLoginInfoOps.read()).toEqual({
      idpId: 'posteid',
      idpName: 'Poste ID',
      idpSecurityLevel: { type: 'L2' },
      loginPage: ROUTES.LOGIN_L2,
    });
    expect(storagePrivilegeOps.read()).toEqual({
      previousSecurityLevel: { value: 'SPIDLevel2' },
      identity: SHA256('TAXCODE').toString(),
    });
    expect(trackEvent).toHaveBeenCalledWith('IO_PROFILE_LOGIN_IDP_SELECTED', {
      SPID_IDP_ID: 'posteid',
      SPID_IDP_NAME: 'Poste ID',
      event_category: 'UX',
      event_type: 'action',
    });
    expect(trackEvent).toHaveBeenCalledWith('IO_LOGIN_START', {
      SPID_IDP_ID: 'posteid',
      SPID_IDP_NAME: 'Poste ID',
      Flow: 'login_to_UnlockAccessL2',
      event_category: 'TECH',
    });
    expect(deleteTokenSpy).toHaveBeenCalled();
    expect(storageUserOps.read()).toBeUndefined();
    expect(assignMock).toHaveBeenCalledWith(
      'https://api.example/v1/login?entityID=posteid&authLevel=SpidL2&RelayState=ioapp'
    );
  });

  test('redirects to the OneIdentity login when an env is given', () => {
    redirectToSpidLogin('posteid', 'Poste ID', { type: 'L2' }, ROUTES.LOGIN_L2, 'uat');

    expect(storageLoginInfoOps.read()).toEqual(expect.objectContaining({ oneIdentityEnv: 'uat' }));

    expect(assignMock).toHaveBeenCalledWith(
      'https://api.example/v2/login?env=UAT&min_auth_level=SpidL2&idp=posteid'
    );
  });

  test('tracks the session exit event for the L1 login', () => {
    redirectToSpidLogin('posteid', 'Poste ID', { type: 'L1' }, ROUTES.LOGOUT_INIT);

    expect(trackEvent).toHaveBeenCalledWith('IO_SESSION_EXIT_LOGIN_IDP_SELECTED', {
      event_category: 'UX',
      event_type: 'action',
    });
    expect(trackEvent).not.toHaveBeenCalledWith('IO_PROFILE_LOGIN_IDP_SELECTED', expect.anything());
  });
});
