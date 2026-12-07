import { z } from 'zod';

const httpUrl = z.url({ protocol: /^https?$/ });
const nonEmptyString = z
  .string()
  .trim()
  .min(1);

const publicEnvSchema = z.object({
  NEXT_PUBLIC_URL_SPID_LOGIN: httpUrl,
  NEXT_PUBLIC_SPID_CIE_ENTITY_ID: nonEmptyString,
  NEXT_PUBLIC_ONE_IDENTITY_LOGIN_URL: httpUrl,
  NEXT_PUBLIC_ONE_IDENTITY_CIE_ENTITY_ID: nonEmptyString,
});

export type PublicEnv = z.infer<typeof publicEnvSchema>;

export const parsePublicEnv = (rawEnv: Record<keyof PublicEnv, string | undefined>): PublicEnv => {
  const result = publicEnvSchema.safeParse(rawEnv);
  if (!result.success) {
    const names = result.error.issues.map(({ path }) => path.join('.')).join(', ');
    throw new Error(`Invalid or missing environment variables: ${names}`);
  }
  return result.data;
};

export const publicEnv = parsePublicEnv({
  NEXT_PUBLIC_URL_SPID_LOGIN: process.env.NEXT_PUBLIC_URL_SPID_LOGIN,
  NEXT_PUBLIC_SPID_CIE_ENTITY_ID: process.env.NEXT_PUBLIC_SPID_CIE_ENTITY_ID,
  NEXT_PUBLIC_ONE_IDENTITY_LOGIN_URL: process.env.NEXT_PUBLIC_ONE_IDENTITY_LOGIN_URL,
  NEXT_PUBLIC_ONE_IDENTITY_CIE_ENTITY_ID: process.env.NEXT_PUBLIC_ONE_IDENTITY_CIE_ENTITY_ID,
});
