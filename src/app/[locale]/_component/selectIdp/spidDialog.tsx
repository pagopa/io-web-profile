'use client';
import { IDP, MISpidSelectOIDialog } from '@pagopa/mui-italia';
import { useCallback, useMemo } from 'react';
import useGetIdps from '../../_hooks/useGetIdps';
import useOneIdentityEnv from '../../_hooks/useOneIdentityEnv';
import { OneIdentityEnv, getOneIdentityCdnBaseUrl } from '../../_utils/oneIdentity';
import { redirectToSpidLogin } from '../../_utils/spid';
import { SpidLevels } from '../../_model/SpidLevels';
import { SelectIdp } from './selectIdp';

type SpidDialogProps = {
  isOpen: boolean;
  spidLevel: SpidLevels;
  onClose: () => void;
  loginPage: string;
};

type OneIdentitySpidDialogProps = {
  env: OneIdentityEnv;
  isOpen: boolean;
  spidLevel: SpidLevels;
  onClose: () => void;
  loginPage: string;
};

const OneIdentitySpidDialog = ({
  env,
  isOpen,
  spidLevel,
  onClose,
  loginPage,
}: OneIdentitySpidDialogProps) => {
  const { idps, loading, error } = useGetIdps({ env, enabled: isOpen });
  // MISpidSelectOIDialog shuffles the array it receives in place: give it a copy that stays
  // the same between renders, otherwise the list would be reshuffled at every render
  const idpList = useMemo(() => [...idps], [idps]);

  const handleSelectIDP = useCallback(
    ({ entityID, friendlyName }: IDP) => {
      redirectToSpidLogin(entityID, friendlyName, spidLevel, loginPage, env);
      onClose();
    },
    [spidLevel, loginPage, env, onClose]
  );

  return (
    <MISpidSelectOIDialog
      show={isOpen}
      idps={idpList}
      loading={loading}
      error={error}
      oneIdentityCdnBaseUrl={getOneIdentityCdnBaseUrl(env)}
      onClose={onClose}
      handleSelectIDP={handleSelectIDP}
    />
  );
};

/** SPID Identity Provider selection dialog: OneIdentity when enabled, legacy otherwise */
export function SpidDialog(props: SpidDialogProps) {
  const oneIdentityEnv = useOneIdentityEnv();

  if (oneIdentityEnv) {
    return <OneIdentitySpidDialog env={oneIdentityEnv} {...props} />;
  }

  return <SelectIdp {...props} />;
}
