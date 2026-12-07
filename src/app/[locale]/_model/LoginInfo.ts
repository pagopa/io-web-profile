import { SpidLevels } from './SpidLevels';

export type LoginInfo = {
  idpSecurityLevel: SpidLevels;
  idpId: string;
  idpName: string;
  loginPage: string;
};
