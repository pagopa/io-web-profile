import { SpidLevels } from '../_model/SpidLevels';
import { env } from './env';
import { OneIdentityEnv } from './oneIdentity';

type IdpLoginParams = {
  /** `entityID` of the Identity Provider */
  idp: string;
  spidLevel: SpidLevels;
  oneIdentityEnv?: OneIdentityEnv;
};

/** Url that starts the login with the given IdP: OneIdentity (v2) when enabled, legacy otherwise */
export const getIdpLoginUrl = ({ idp, spidLevel, oneIdentityEnv }: IdpLoginParams): string => {
  const minAuthLevel = `Spid${spidLevel.type}`;

  const { endpoint, params } = oneIdentityEnv
    ? {
        endpoint: env.NEXT_PUBLIC_ONE_IDENTITY_LOGIN_URL,
        params: { env: oneIdentityEnv.toUpperCase(), min_auth_level: minAuthLevel, idp },
      }
    : {
        endpoint: env.NEXT_PUBLIC_URL_SPID_LOGIN,
        params: { entityID: idp, authLevel: minAuthLevel, RelayState: 'ioapp' },
      };

  return `${endpoint}?${new URLSearchParams(params)}`;
};
