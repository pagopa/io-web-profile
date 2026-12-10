import { z } from 'zod';

const httpUrl = z.url({ protocol: /^https?$/ });
const nonempty = z
  .string()
  .trim()
  .min(1);

const envSchema = z.object({
  NEXT_PUBLIC_URL_SPID_LOGIN: httpUrl,
  NEXT_PUBLIC_SPID_CIE_ENTITY_ID: nonempty,
  NEXT_PUBLIC_ONE_IDENTITY_LOGIN_URL: httpUrl,
  NEXT_PUBLIC_ONE_IDENTITY_CIE_ENTITY_ID_UAT: nonempty,
  NEXT_PUBLIC_ONE_IDENTITY_CIE_ENTITY_ID_PROD: nonempty,
});

export type Env = z.infer<typeof envSchema>;

export const parseEnv = (env: Record<keyof Env, string | undefined>): Env => {
  const result = envSchema.safeParse(env);
  if (!result.success) {
    const names = result.error.issues.map(({ path }) => path.join('.')).join(', ');
    throw new Error(`Invalid or missing environment variables: ${names}`);
  }
  return result.data;
};

export const env = parseEnv({
  NEXT_PUBLIC_URL_SPID_LOGIN: process.env.NEXT_PUBLIC_URL_SPID_LOGIN,
  NEXT_PUBLIC_SPID_CIE_ENTITY_ID: process.env.NEXT_PUBLIC_SPID_CIE_ENTITY_ID,
  NEXT_PUBLIC_ONE_IDENTITY_LOGIN_URL: process.env.NEXT_PUBLIC_ONE_IDENTITY_LOGIN_URL,
  NEXT_PUBLIC_ONE_IDENTITY_CIE_ENTITY_ID_UAT:
    process.env.NEXT_PUBLIC_ONE_IDENTITY_CIE_ENTITY_ID_UAT,
  NEXT_PUBLIC_ONE_IDENTITY_CIE_ENTITY_ID_PROD:
    process.env.NEXT_PUBLIC_ONE_IDENTITY_CIE_ENTITY_ID_PROD,
});
