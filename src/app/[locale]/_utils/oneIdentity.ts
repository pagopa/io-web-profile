import { isBrowser } from './common';
import { cookieRead } from './cookie-utils';
import { env } from './env';

export const ONE_ID_COOKIE = 'oneid';

export type OneIdentityEnv = 'prod' | 'uat';

const isOneIdentityEnv = (value: unknown): value is OneIdentityEnv =>
  value === 'prod' || value === 'uat';

const oneIdentityEnvFromBuild = () => {
  const env = process.env.NEXT_PUBLIC_ONE_IDENTITY_ENV;
  return isOneIdentityEnv(env) ? env : undefined;
};

const oneIdentityEnvFromCookie = () => {
  if (!isBrowser()) {
    return undefined;
  }
  const value = cookieRead(ONE_ID_COOKIE, 'string');
  return isOneIdentityEnv(value) ? value : undefined;
};

/** `undefined` means OneIdentity is disabled (legacy login flow) */
export const getOneIdentityEnv = () => oneIdentityEnvFromBuild() ?? oneIdentityEnvFromCookie();

const ONE_IDENTITY_URLS: Record<
  OneIdentityEnv,
  { idps: string; cdnBaseUrl: string; cieEntityId: string }
> = {
  prod: {
    idps: 'https://oneid.pagopa.it/idps',
    cdnBaseUrl: 'https://assets.oneid.pagopa.it',
    cieEntityId: env.NEXT_PUBLIC_ONE_IDENTITY_CIE_ENTITY_ID_PROD,
  },
  uat: {
    idps: 'https://uat.oneid.pagopa.it/idps',
    cdnBaseUrl: 'https://assets.uat.oneid.pagopa.it',
    cieEntityId: env.NEXT_PUBLIC_ONE_IDENTITY_CIE_ENTITY_ID_UAT,
  },
};

export const getOneIdentityIdpsUrl = (oneIdentityEnv: OneIdentityEnv) =>
  env.NEXT_PUBLIC_ONE_IDENTITY_IDPS_URL ?? ONE_IDENTITY_URLS[oneIdentityEnv].idps;

export const getOneIdentityCdnBaseUrl = (env: OneIdentityEnv) => ONE_IDENTITY_URLS[env].cdnBaseUrl;

export const getOneIdentityCieEntityId = (env: OneIdentityEnv) =>
  ONE_IDENTITY_URLS[env].cieEntityId;
