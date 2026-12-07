import { SpidLevels } from '../_model/SpidLevels';
import { getLoginFlow } from './common';
import { publicEnv } from './env';
import { trackEvent } from './mixpanel';
import { getIdpLoginUrl } from './loginUrl';
import { getOneIdentityEnv } from './oneIdentity';
import { storageLoginInfoOps } from './storage';

const getCieEntityId = () =>
  getOneIdentityEnv()
    ? publicEnv.NEXT_PUBLIC_ONE_IDENTITY_CIE_ENTITY_ID
    : publicEnv.NEXT_PUBLIC_SPID_CIE_ENTITY_ID;

export const redirectToCieLogin = (spidLevel: SpidLevels, loginPage: string) => {
  const loginUrl = getIdpLoginUrl({ idp: getCieEntityId(), spidLevel });

  const loginInfo = {
    idpId: 'cie',
    idpName: 'CIE',
    idpSecurityLevel: spidLevel,
    loginPage,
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
