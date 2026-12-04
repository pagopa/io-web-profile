'use client';
import { useEffect, useState } from 'react';
import { OneIdentityEnv, getOneIdentityEnv } from '../_utils/oneIdentity';

export type UseOneIdentityEnv = () => OneIdentityEnv | undefined;

/** Reads the `oneid` cookie after mount, so the first render matches the statically exported HTML */
const useOneIdentityEnv: UseOneIdentityEnv = () => {
  const [oneIdentityEnv, setOneIdentityEnv] = useState<OneIdentityEnv>();

  useEffect(() => {
    setOneIdentityEnv(getOneIdentityEnv());
  }, []);

  return oneIdentityEnv;
};

export default useOneIdentityEnv;
