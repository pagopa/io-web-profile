import { OneIdentityApi } from '../oneIdentityApi';
import { env } from '@/app/[locale]/_utils/env';

// retryingFetch is created at module load: mock it before importing the client
const { fetchMock } = vi.hoisted(() => ({ fetchMock: vi.fn() }));
vi.mock('@/app/[locale]/_utils/api-utils', () => ({
  retryingFetch: () => fetchMock,
}));

const VALID_IDP = {
  entityID: 'https://posteid.poste.it',
  pointer: 'LATEST_SPID',
  status: 'OK',
  idpSSOEndpoints: {
    'urn:oasis:names:tc:SAML:2.0:bindings:HTTP-POST': 'https://posteid.poste.it/jod-fs/ssoservicepost',
  },
  certificates: ['MIIEKzCCAxOgAwIBAgIDE2Y0MA0GCSqGSIb3DQEBCwUAMGAxCzAJBgNVBAYTAklU'],
  friendlyName: 'Poste Italiane SpA',
  active: true,
};

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

beforeEach(() => {
  fetchMock.mockReset();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('OneIdentityApi.getIdps', () => {
  test.each([
    ['prod', 'https://oneid.pagopa.it/idps'],
    ['uat', 'https://uat.oneid.pagopa.it/idps'],
  ] as const)('requests the %s list from %s', async (env, url) => {
    fetchMock.mockResolvedValue(jsonResponse([VALID_IDP]));

    await OneIdentityApi.getIdps(env);

    expect(fetchMock).toHaveBeenCalledWith(url);
  });

  test.each(['prod', 'uat'] as const)(
    'requests the %s list from the configured override url',
    async oneIdentityEnv => {
      vi.spyOn(env, 'NEXT_PUBLIC_ONE_IDENTITY_IDPS_URL', 'get').mockReturnValue(
        'http://localhost:7071/idps'
      );
      fetchMock.mockResolvedValue(jsonResponse([VALID_IDP]));

      await OneIdentityApi.getIdps(oneIdentityEnv);

      expect(fetchMock).toHaveBeenCalledWith('http://localhost:7071/idps');
    }
  );

  test('returns Ok with the list when the payload is valid', async () => {
    fetchMock.mockResolvedValue(jsonResponse([VALID_IDP]));

    const result = await OneIdentityApi.getIdps('prod');

    expect(result.isOk() && result.value).toEqual([VALID_IDP]);
  });

  test('drops fields that are not part of the IDP schema', async () => {
    fetchMock.mockResolvedValue(jsonResponse([{ ...VALID_IDP, newField: 'unexpected' }]));

    const result = await OneIdentityApi.getIdps('prod');

    expect(result.isOk() && result.value).toEqual([VALID_IDP]);
  });

  test.each([
    ['an unknown status', { ...VALID_IDP, status: 'BROKEN' }],
    ['a missing entityID', { ...VALID_IDP, entityID: undefined }],
    ['a non boolean active', { ...VALID_IDP, active: 'true' }],
  ])('returns Err when an IDP has %s', async (_, idp) => {
    fetchMock.mockResolvedValue(jsonResponse([idp]));

    const result = await OneIdentityApi.getIdps('prod');

    expect(result.isErr()).toBe(true);
  });

  test('returns Err when the payload is not a list', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ error: 'unexpected' }));

    const result = await OneIdentityApi.getIdps('prod');

    expect(result.isErr()).toBe(true);
  });

  test('returns Err when OneIdentity answers with an error status', async () => {
    fetchMock.mockResolvedValue(jsonResponse({}, 503));

    const result = await OneIdentityApi.getIdps('uat');

    expect(result.isErr() && result.error).toBe('Unexpected HTTP status 503');
  });
});
