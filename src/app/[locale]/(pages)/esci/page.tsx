'use client';

import { Grid, Button } from '@mui/material';
import { useTranslations } from 'next-intl';
import { CieIcon } from '@pagopa/mui-italia/icons/CieIcon';
import { SpidIcon } from '@pagopa/mui-italia/icons/SpidIcon';
import { useEffect, useState } from 'react';
import { Introduction } from '../../_component/introduction/introduction';
import { commonBackgroundDark } from '../../_utils/styles';
import { FAQ } from '../../_component/accordion/faqDefault';
import { SpidDialog } from '../../_component/selectIdp/spidDialog';
import { SpidLevels } from '../../_model/SpidLevels';
import { redirectToCieLogin } from '../../_utils/cie';
import { trackEvent } from '../../_utils/mixpanel';
import { ROUTES } from '../../_utils/routes';
import { getOneIdentityEnv } from '../../_utils/oneIdentity';

const SPID_LEVEL: SpidLevels = { type: 'L1' };

const Init = (): React.ReactElement => {
  const t = useTranslations('ioesco');
  const [openDialog, setOpenDialog] = useState<boolean>(false);

  useEffect(() => {
    trackEvent('IO_SESSION_EXIT_LOGIN', {
      event_category: 'UX',
      event_type: 'screen_view',
    });
  }, []);

  const handleCIELogin = () => {
    trackEvent('IO_SESSION_EXIT_LOGIN_CIE', { event_category: 'UX', event_type: 'action' });
    redirectToCieLogin(SPID_LEVEL, ROUTES.LOGOUT_INIT, getOneIdentityEnv());
  };

  const handleSPIDLogin = () => {
    trackEvent('IO_SESSION_EXIT_LOGIN_SPID', { event_category: 'UX', event_type: 'action' });
    setOpenDialog(true);
  };

  return (
    <>
      <Grid sx={commonBackgroundDark} container>
        <Grid item xs={12} justifySelf={'center'}>
          <Introduction
            title={t('common.logout')}
            summary={t('lplogout.lostdevice')}
            summaryColumns={{ xs: 12, md: 8 }}
            summaryColor={'primary.contrastText'}
            titleColor={'primary.contrastText'}
          />
        </Grid>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={5} md={4} lg={3} xl={2}>
            <Button
              fullWidth
              sx={{
                mr: 2,
                backgroundColor: 'background.paper',
                '&:hover': {
                  backgroundColor: '#ffffff',
                },
              }}
              onClick={event => {
                event.preventDefault();
                handleSPIDLogin();
              }}
              startIcon={<SpidIcon />}
              variant="outlined"
            >
              {t('common.loginspid')}
            </Button>
          </Grid>
          <Grid item xs={12} sm={5} md={4} lg={3} xl={2}>
            <Button
              fullWidth
              sx={{
                backgroundColor: 'background.paper',
                '&:hover': {
                  backgroundColor: '#ffffff',
                },
              }}
              startIcon={<CieIcon />}
              variant="outlined"
              onClick={() => handleCIELogin()}
            >
              {t('common.logincie')}
            </Button>
          </Grid>
        </Grid>
      </Grid>
      <FAQ />
      <SpidDialog
        isOpen={openDialog}
        spidLevel={SPID_LEVEL}
        onClose={() => setOpenDialog(false)}
        loginPage={ROUTES.LOGOUT_INIT}
      />
    </>
  );
};

export default Init;
