'use client';

import { useEffect, useState } from 'react';
import { IDP } from '@pagopa/mui-italia';
import { OneIdentityApi } from '@/api/oneIdentityApi';
import { OneIdentityEnv } from '../_utils/oneIdentity';

type UseGetIdpsProps = {
  env: OneIdentityEnv;
  enabled: boolean;
};

type IdpsState = {
  idps: IDP[];
  error: boolean;
  loading: boolean;
};

const NO_IDPS: IDP[] = [];
const INITIAL_STATE: IdpsState = { idps: NO_IDPS, error: false, loading: true };

const useGetIdps = ({ env, enabled }: UseGetIdpsProps) => {
  const [state, setState] = useState<IdpsState>(INITIAL_STATE);

  useEffect(() => {
    if (!enabled) {
      return;
    }
    let ignore = false;

    const fetchIdpList = async () => {
      const result = await OneIdentityApi.getIdps(env);
      if (ignore) {
        return; // outdated: disabled, unmounted or a newer request started
      }
      if (result.isErr()) {
        setState({ idps: NO_IDPS, error: true, loading: false });
        return;
      }
      setState({ idps: result.value, error: false, loading: false });
    };

    fetchIdpList();

    return () => {
      ignore = true;
      setState(INITIAL_STATE);
    };
  }, [env, enabled]);

  return state;
};

export default useGetIdps;
