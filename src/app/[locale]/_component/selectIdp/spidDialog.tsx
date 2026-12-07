'use client';
import { MISpidSelectOIDialog } from '@pagopa/mui-italia';
import { useMemo } from 'react';
import useGetIdps from '../../_hooks/useGetIdps';
import useOneIdentityEnv from '../../_hooks/useOneIdentityEnv';
import { OneIdentityEnv, getOneIdentityCdnBaseUrl } from '../../_utils/oneIdentity';
import { SpidLevels } from '../../_model/SpidLevels';
import { SelectIdp } from './selectIdp';

type SpidDialogProps = {
  isOpen: boolean;
  spidLevel: SpidLevels;
  onClose: (open: boolean) => void;
  currentPage: string;
};

type OneIdentitySpidDialogProps = {
  env: OneIdentityEnv;
  isOpen: boolean;
  onClose: () => void;
};

const OneIdentitySpidDialog = ({ env, isOpen, onClose }: OneIdentitySpidDialogProps) => {
  const { idps, loading, error } = useGetIdps({ env, enabled: isOpen });
  // MISpidSelectOIDialog shuffles the array it receives in place: give it a copy that stays
  // the same between renders, otherwise the list would be reshuffled at every render
  const idpList = useMemo(() => [...idps], [idps]);

  return (
    <MISpidSelectOIDialog
      show={isOpen}
      idps={idpList}
      loading={loading}
      error={error}
      oneIdentityCdnBaseUrl={getOneIdentityCdnBaseUrl(env)}
      onClose={onClose}
      handleSelectIDP={() => {
        // TODO: start the OneIdentity login 
      }}
    />
  );
};

/** SPID Identity Provider selection dialog: OneIdentity when enabled, legacy otherwise */
export function SpidDialog({ isOpen, spidLevel, onClose, currentPage }: SpidDialogProps) {
  const oneIdentityEnv = useOneIdentityEnv();

  if (oneIdentityEnv) {
    return (
      <OneIdentitySpidDialog env={oneIdentityEnv} isOpen={isOpen} onClose={() => onClose(false)} />
    );
  }

  return (
    <SelectIdp isOpen={isOpen} spidLevel={spidLevel} onClose={onClose} currentPage={currentPage} />
  );
}
