import { act, renderHook, waitFor } from '@testing-library/react';
import { Result, err, ok } from 'neverthrow';
import { vi } from 'vitest';
import { IDP } from '@pagopa/mui-italia';
import { OneIdentityApi } from '@/api/oneIdentityApi';
import useGetIdps from '../useGetIdps';

vi.mock('@/api/oneIdentityApi', () => ({
  OneIdentityApi: { getIdps: vi.fn() },
}));

const getIdpsMock = vi.mocked(OneIdentityApi.getIdps);

const IDPS: IDP[] = [
  {
    entityID: 'https://posteid.poste.it',
    pointer: 'LATEST_SPID',
    status: 'OK',
    idpSSOEndpoints: {},
    certificates: [],
    friendlyName: 'Poste Italiane SpA',
    active: true,
  },
];

const LOADING = { idps: [], error: false, loading: true };
const SUCCESS = { idps: IDPS, error: false, loading: false };
const FAILURE = { idps: [], error: true, loading: false };

type IdpsResult = Result<IDP[], string>;

/** A promise resolved manually by the test, to control when the response arrives */
const deferred = () => {
  // eslint-disable-next-line functional/no-let
  let resolve: (value: IdpsResult) => void = () => undefined;
  const promise = new Promise<IdpsResult>(res => {
    resolve = res;
  });
  return { promise, resolve };
};

const renderUseGetIdps = (initialProps: Parameters<typeof useGetIdps>[0]) =>
  renderHook(props => useGetIdps(props), { initialProps });

beforeEach(() => {
  getIdpsMock.mockReset();
});

describe('useGetIdps', () => {
  test('does not fetch while disabled', () => {
    renderUseGetIdps({ env: 'prod', enabled: false });

    expect(getIdpsMock).not.toHaveBeenCalled();
  });

  test('is loading from the first render after being enabled, then returns the list', async () => {
    const response = deferred();
    getIdpsMock.mockReturnValue(response.promise);

    const { result } = renderUseGetIdps({ env: 'prod', enabled: true });

    expect(result.current).toEqual(LOADING);
    expect(getIdpsMock).toHaveBeenCalledWith('prod');

    await act(async () => response.resolve(ok(IDPS)));

    expect(result.current).toEqual(SUCCESS);
  });

  test('returns an error when the request fails', async () => {
    getIdpsMock.mockResolvedValue(err('Unexpected HTTP status 500'));

    const { result } = renderUseGetIdps({ env: 'uat', enabled: true });

    await waitFor(() => expect(result.current).toEqual(FAILURE));
    expect(getIdpsMock).toHaveBeenCalledWith('uat');
  });

  test('ignores a response arriving after being disabled', async () => {
    const response = deferred();
    getIdpsMock.mockReturnValue(response.promise);

    const { result, rerender } = renderUseGetIdps({ env: 'prod', enabled: true });
    rerender({ env: 'prod', enabled: false });
    await act(async () => response.resolve(ok(IDPS)));

    expect(result.current).toEqual(LOADING);
  });

  test('starts from the loading state and fetches again when re-enabled after an error', async () => {
    getIdpsMock.mockResolvedValueOnce(err('timeout')).mockResolvedValueOnce(ok(IDPS));

    const { result, rerender } = renderUseGetIdps({ env: 'prod', enabled: true });
    await waitFor(() => expect(result.current).toEqual(FAILURE));

    rerender({ env: 'prod', enabled: false });
    expect(result.current).toEqual(LOADING);

    rerender({ env: 'prod', enabled: true });
    expect(result.current).toEqual(LOADING);
    await waitFor(() => expect(result.current).toEqual(SUCCESS));
    expect(getIdpsMock).toHaveBeenCalledTimes(2);
  });

  test('keeps only the latest response when an older one arrives later', async () => {
    const first = deferred();
    const second = deferred();
    getIdpsMock.mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise);

    const { result, rerender } = renderUseGetIdps({ env: 'prod', enabled: true });
    rerender({ env: 'prod', enabled: false });
    rerender({ env: 'prod', enabled: true });

    await act(async () => second.resolve(ok(IDPS)));
    await act(async () => first.resolve(err('stale error')));

    expect(result.current).toEqual(SUCCESS);
  });

  test('fetches the list of the new environment when env changes', async () => {
    getIdpsMock.mockResolvedValue(ok(IDPS));

    const { rerender } = renderUseGetIdps({ env: 'prod', enabled: true });
    await waitFor(() => expect(getIdpsMock).toHaveBeenCalledWith('prod'));

    rerender({ env: 'uat', enabled: true });
    await waitFor(() => expect(getIdpsMock).toHaveBeenCalledWith('uat'));
  });
});
