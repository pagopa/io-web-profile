import { SpidLevels } from '../_model/SpidLevels';
import { getLoginFlow } from './common';
import { env } from './env';
import { trackEvent } from './mixpanel';
import { getIdpLoginUrl } from './loginUrl';
import { getOneIdentityCieEntityId, OneIdentityEnv } from './oneIdentity';
import { storageLoginInfoOps } from './storage';

export const redirectToCieLogin = (
  spidLevel: SpidLevels,
  loginPage: string,
  oneIdentityEnv?: OneIdentityEnv
) => {
  const entityId = oneIdentityEnv
    ? getOneIdentityCieEntityId(oneIdentityEnv)
    : env.NEXT_PUBLIC_SPID_CIE_ENTITY_ID;

  const loginUrl = getIdpLoginUrl({
    idp: entityId,
    spidLevel,
    oneIdentityEnv,
  });

  const loginInfo = {
    idpId: 'cie',
    idpName: 'CIE',
    idpSecurityLevel: spidLevel,
    loginPage,
    oneIdentityEnv,
  };
  storageLoginInfoOps.write(loginInfo);

  trackEvent('IO_LOGIN_START', {
    SPID_IDP_ID: 'cie',
    SPID_IDP_NAME: 'CIE',
    Flow: getLoginFlow(loginInfo),
    event_category: 'TECH',
  });

  window.location.assign(loginUrl);
};
