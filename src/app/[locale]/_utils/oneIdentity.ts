import { isBrowser } from './common';
import { cookieRead } from './cookie-utils';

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

const ONE_IDENTITY_URLS: Record<OneIdentityEnv, { idps: string; cdn: string }> = {
  prod: { idps: 'https://oneid.pagopa.it/idps', cdn: 'https://assets.oneid.pagopa.it' },
  uat: { idps: 'https://uat.oneid.pagopa.it/idps', cdn: 'https://assets.uat.oneid.pagopa.it' },
};

/** Endpoint returning the SPID Identity Providers list of the given OneIdentity environment */
export const getOneIdentityIdpsUrl = (env: OneIdentityEnv) => ONE_IDENTITY_URLS[env].idps;

/** CDN base url used by MISpidSelectOIDialog to resolve the Identity Providers logos */
export const getOneIdentityCdnBaseUrl = (env: OneIdentityEnv) => ONE_IDENTITY_URLS[env].cdn;
