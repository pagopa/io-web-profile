import { SHA256 } from 'crypto-js';
import { SpidLevels } from '../_model/SpidLevels';
import { getLoginFlow } from './common';
import { userFromJwtToken } from './jwt';
import { getIdpLoginUrl } from './loginUrl';
import { trackEvent } from './mixpanel';
import {
  clearUserSession,
  storageLoginInfoOps,
  storagePrivilegeOps,
  storageTokenOps,
  storageUserOps,
} from './storage';
import { OneIdentityEnv } from './oneIdentity';

/**
 * Starts the SPID login with the selected IdP: builds the login url (OneIdentity or legacy),
 * saves the login info, tracks the events, clears the current session and redirects.
 */
export const redirectToSpidLogin = (
  entityId: string,
  name: string,
  spidLevel: SpidLevels,
  loginPage: string,
  oneIdentityEnv?: OneIdentityEnv
) => {
  const loginUrl = getIdpLoginUrl({ idp: entityId, spidLevel, oneIdentityEnv });

  const token = storageTokenOps.read();
  const taxCode = token ? userFromJwtToken(token)?.taxCode : undefined;
  if (taxCode) {
    storagePrivilegeOps.write({
      previousSecurityLevel: storageUserOps.read()?.spidLevel || undefined,
      identity: SHA256(taxCode).toString(),
    });
  }

  const loginInfo = {
    idpId: entityId,
    idpName: name,
    idpSecurityLevel: spidLevel,
    loginPage,
    oneIdentityEnv,
  };
  storageLoginInfoOps.write(loginInfo);

  if (spidLevel.type === 'L1') {
    trackEvent('IO_SESSION_EXIT_LOGIN_IDP_SELECTED', {
      event_category: 'UX',
      event_type: 'action',
    });
  } else {
    trackEvent('IO_PROFILE_LOGIN_IDP_SELECTED', {
      SPID_IDP_ID: entityId,
      SPID_IDP_NAME: name,
      event_category: 'UX',
      event_type: 'action',
    });
  }

  trackEvent('IO_LOGIN_START', {
    SPID_IDP_ID: entityId,
    SPID_IDP_NAME: name,
    Flow: getLoginFlow(loginInfo),
    event_category: 'TECH',
  });

  clearUserSession();
  window.location.assign(loginUrl);
};
