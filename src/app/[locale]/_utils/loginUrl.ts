import { SpidLevels } from '../_model/SpidLevels';
import { publicEnv } from './env';
import { getOneIdentityEnv } from './oneIdentity';

type IdpLoginParams = {
  /** `entityID` of the Identity Provider */
  idp: string;
  spidLevel: SpidLevels;
};

/** Url that starts the login with the given IdP: OneIdentity (v2) when enabled, legacy otherwise */
export const getIdpLoginUrl = ({ idp, spidLevel }: IdpLoginParams): string => {
  const env = getOneIdentityEnv();
  const minAuthLevel = `Spid${spidLevel.type}`;

  const { baseUrl, params } = env
    ? {
        baseUrl: publicEnv.NEXT_PUBLIC_ONE_IDENTITY_LOGIN_URL,
        params: { env: env.toUpperCase(), min_auth_level: minAuthLevel, idp },
      }
    : {
        baseUrl: publicEnv.NEXT_PUBLIC_URL_SPID_LOGIN,
        params: { entityID: idp, authLevel: minAuthLevel, RelayState: 'ioapp' },
      };

  const url = new URL(baseUrl);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  return url.toString();
};
