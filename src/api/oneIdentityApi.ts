import { z } from 'zod';
import { IDP } from '@pagopa/mui-italia';
import { retryingFetch } from '@/app/[locale]/_utils/api-utils';
import { jsonFetchToSchema } from '@/app/[locale]/_utils/json-fetch-to-schema';
import { OneIdentityEnv, getOneIdentityIdpsUrl } from '@/app/[locale]/_utils/oneIdentity';

/**
 * Schema of a single IDP returned by the OneIdentity IDPs list endpoint.
 * `satisfies` makes the build fail if it drifts from the mui-italia `IDP` type.
 */
export const IdpSchema = z.object({
  entityID: z.string(),
  pointer: z.string(),
  status: z.enum(['OK', 'WARNING', 'DANGER']),
  idpSSOEndpoints: z.record(z.string(), z.string()),
  certificates: z.array(z.string()),
  friendlyName: z.string(),
  active: z.boolean(),
}) satisfies z.ZodType<IDP>;

export const IdpsSchema = z.array(IdpSchema);

export type Idps = z.infer<typeof IdpsSchema>;

const fetchWithRetry = retryingFetch();

export const OneIdentityApi = {
  /** Fetches the SPID Identity Providers list of the given OneIdentity environment */
  getIdps: (env: OneIdentityEnv) => {
    const url = getOneIdentityIdpsUrl(env);
    const request = fetchWithRetry(url);
    return jsonFetchToSchema(request, IdpsSchema);
  },
};
