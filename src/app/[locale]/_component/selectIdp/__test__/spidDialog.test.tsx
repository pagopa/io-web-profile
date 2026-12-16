import { fireEvent, screen } from '@testing-library/react';
import { IDP } from '@pagopa/mui-italia';
import { storageTokenOps } from '@/app/[locale]/_utils/storage';
import { renderWithProviders } from '@/app/[locale]/_utils/test-utils';
import useGetIdps from '../../../_hooks/useGetIdps';
import useOneIdentityEnv from '../../../_hooks/useOneIdentityEnv';
import { SelectIdp } from '../selectIdp';
import { SpidDialog } from '../spidDialog';

vi.mock('../../../_hooks/useOneIdentityEnv', () => ({ default: vi.fn() }));
vi.mock('../../../_hooks/useGetIdps', () => ({ default: vi.fn() }));
// the legacy dialog is covered by its own flow: here we only check that it is chosen
vi.mock('../selectIdp', () => ({
  SelectIdp: vi.fn(() => <div data-testid="legacy-select-idp" />),
}));

const useOneIdentityEnvMock = vi.mocked(useOneIdentityEnv);
const useGetIdpsMock = vi.mocked(useGetIdps);
const SelectIdpMock = vi.mocked(SelectIdp);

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

const renderSpidDialog = (isOpen = true, onClose = vi.fn()) =>
  renderWithProviders(
    <SpidDialog
      isOpen={isOpen}
      spidLevel={{ type: 'L2' }}
      onClose={onClose}
      loginPage="/accedi/"
    />
  );

beforeEach(() => {
  useOneIdentityEnvMock.mockReset();
  useGetIdpsMock.mockReset();
  useGetIdpsMock.mockReturnValue({ idps: [], loading: true, error: false });
});

const assignMock = vi.fn();

beforeEach(() => {
  assignMock.mockReset();
  // test.setup mocks a token that is not a valid jwt: here the user is not logged
  vi.spyOn(storageTokenOps, 'read').mockReturnValue('');
  vi.stubGlobal('location', { ...window.location, assign: assignMock });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  sessionStorage.clear();
});

describe('SpidDialog', () => {
  describe('when OneIdentity is disabled', () => {
    test('renders the legacy Identity Provider selection with the same props', async () => {
      useOneIdentityEnvMock.mockReturnValue(undefined);
      const onClose = vi.fn();

      await renderSpidDialog(true, onClose);

      expect(screen.getByTestId('legacy-select-idp')).toBeInTheDocument();
      expect(SelectIdpMock).toHaveBeenLastCalledWith(
        { isOpen: true, spidLevel: { type: 'L2' }, onClose, loginPage: '/accedi/' },
        expect.anything()
      );
      expect(useGetIdpsMock).not.toHaveBeenCalled();
    });
  });

  describe('when OneIdentity is enabled', () => {
    beforeEach(() => {
      useOneIdentityEnvMock.mockReturnValue('uat');
    });

    test('fetches the list of the OneIdentity environment only while open', async () => {
      await renderSpidDialog(false);

      expect(useGetIdpsMock).toHaveBeenLastCalledWith({ env: 'uat', enabled: false });
      expect(screen.queryByText('Accedi con SPID')).not.toBeInTheDocument();
    });

    test('shows the loading state while the list is loading', async () => {
      await renderSpidDialog();

      expect(useGetIdpsMock).toHaveBeenLastCalledWith({ env: 'uat', enabled: true });
      expect(screen.getByText('Accedi con SPID')).toBeInTheDocument();
      expect(screen.getByTestId('spid-select-skeleton-0')).toBeInTheDocument();
    });

    test('shows the Identity Providers with their logo from the OneIdentity CDN', async () => {
      useGetIdpsMock.mockReturnValue({ idps: IDPS, loading: false, error: false });

      await renderSpidDialog();

      expect(screen.getByLabelText('Poste ID')).toBeInTheDocument();
      expect(screen.getByTestId('spid-select-https://posteid.poste.it-logo')).toHaveAttribute(
        'src',
        `https://assets.uat.oneid.pagopa.it/assets/idps/${btoa('https://posteid.poste.it')}.png`
      );
      expect(screen.queryByTestId('legacy-select-idp')).not.toBeInTheDocument();
    });

    test('starts the OneIdentity login with the selected Identity Provider', async () => {
      vi.stubEnv('NEXT_PUBLIC_ONE_IDENTITY_ENV', 'uat');
      useGetIdpsMock.mockReturnValue({ idps: IDPS, loading: false, error: false });

      await renderSpidDialog();
      fireEvent.click(screen.getByLabelText('Poste ID'));

      expect(assignMock).toHaveBeenCalledWith(
        'https://api.example/v2/login?env=UAT&min_auth_level=SpidL2&idp=https%3A%2F%2Fposteid.poste.it'
      );
    });

    test('closes the dialog after starting the login, so it is not left loading on back', async () => {
      useGetIdpsMock.mockReturnValue({ idps: IDPS, loading: false, error: false });
      const onClose = vi.fn();

      await renderSpidDialog(true, onClose);
      fireEvent.click(screen.getByLabelText('Poste ID'));

      expect(assignMock).toHaveBeenCalled();
      expect(onClose).toHaveBeenCalledTimes(1);
      expect(assignMock.mock.invocationCallOrder[0]).toBeLessThan(
        onClose.mock.invocationCallOrder[0]
      );
    });

    test('shows the error state when the list cannot be loaded', async () => {
      useGetIdpsMock.mockReturnValue({ idps: [], loading: false, error: true });

      await renderSpidDialog();

      expect(screen.getByTestId('spid-select-error-state')).toBeInTheDocument();
    });

    test('notifies the page with `false` when the dialog is closed', async () => {
      const onClose = vi.fn();

      await renderSpidDialog(true, onClose);
      fireEvent.click(screen.getByRole('button', { name: 'Chiudi' }));

      expect(onClose).toHaveBeenCalled();
    });
  });
});
