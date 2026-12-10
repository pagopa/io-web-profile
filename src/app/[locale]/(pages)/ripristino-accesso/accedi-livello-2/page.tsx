'use client';
import { Box, Button, Card, CardContent, Divider, Grid, Typography, Link } from '@mui/material';
import { CieIcon } from '@pagopa/mui-italia/icons/CieIcon';
import { SpidIcon } from '@pagopa/mui-italia/icons/SpidIcon';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { SpidLevels } from '../../../_model/SpidLevels';
import { SpidDialog } from '../../../_component/selectIdp/spidDialog';
import { redirectToCieLogin } from '@/app/[locale]/_utils/cie';
import { getOneIdentityEnv } from '@/app/[locale]/_utils/oneIdentity';
import useToken from '@/app/[locale]/_hooks/useToken';
import { ROUTES } from '@/app/[locale]/_utils/routes';

const SPID_LEVEL: SpidLevels = { type: 'L2' };

const Access = (): React.ReactElement => {
  const t = useTranslations('ioesco');
  const { removeToken } = useToken();
  const [openDialog, setOpenDialog] = useState<boolean>(false);

  const handleCIELogin = () => {
    removeToken();
    redirectToCieLogin(SPID_LEVEL, ROUTES.LOGIN_L2, getOneIdentityEnv());
  };

  const handleSPIDLogin = () => {
    setOpenDialog(true);
  };

  return (
    <Grid container justifyContent="center" bgcolor="background.default">
      <Grid item xs={12} sm={7.2} md={8}>
        <Grid container direction={'column'} alignItems={'center'} pt={{ xs: 4, sm: 8, md: 20 }}>
          <Typography
            variant="h3"
            color="textPrimary"
            sx={{
              textAlign: 'center',
            }}
            mb={2}
          >
            {t('common.restoreioaccess')}
          </Typography>

          <Grid item justifyContent="center">
            <Typography
              variant="body1"
              color="textPrimary"
              sx={{
                textAlign: 'center',
              }}
              mb={{ xs: 4, md: 6 }}
              maxWidth={{ xs: '327px', sm: '330px', md: '480px' }}
            >
              {t('magiclink.restore')}
            </Typography>
          </Grid>

          <Grid item justifyContent="center" maxWidth="500px" mb={{ xs: 6, sm: 8, md: 16 }}>
            <Card
              sx={{
                boxShadow:
                  '0px 8px 10px -5px rgba(0, 43, 85, 0.1), 0px 16px 24px 2px rgba(0, 43, 85, 0.05), 0px 6px 30px 5px rgba(0, 43, 85, 0.1)',
                borderRadius: '16px',
                bgcolor: 'background.paper',
              }}
            >
              <CardContent sx={{ p: { xs: 3, md: 4 }, width: { sm: '276px', md: '416px' } }}>
                <Box display="flex" justifyContent="center" alignItems="center">
                  <Button
                    id="spidButton"
                    sx={{
                      borderRadius: '4px',
                      width: '100%',
                      height: '50px',
                    }}
                    onClick={handleSPIDLogin}
                    variant="contained"
                    startIcon={<SpidIcon />}
                  >
                    {t('common.loginspid')}
                  </Button>
                </Box>
                <Box display="flex" justifyContent="center" alignItems="center">
                  <Button
                    sx={{
                      borderRadius: '4px',
                      width: '100%',
                      height: '50px',
                      marginTop: 2,
                    }}
                    variant="contained"
                    startIcon={<CieIcon />}
                    onClick={handleCIELogin}
                  >
                    {t('common.logincie')}
                  </Button>
                </Box>
                <Divider sx={{ my: { xs: 2, md: 4 } }} variant="fullWidth" />
                <Grid
                  textAlign={'center'}
                  container
                  gap={1}
                  alignItems={'baseline'}
                  justifyContent={'center'}
                >
                  <Typography variant="body1">{t('lpaccess.nospidorcie')}</Typography>
                  <Typography variant="body1" color={'primary.dark'}>
                    <Link target="_blank" fontWeight={600} href={'https://identitadigitale.gov.it'}>
                      {t('common.more')}
                    </Link>
                  </Typography>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Grid>

      <SpidDialog
        isOpen={openDialog}
        spidLevel={SPID_LEVEL}
        onClose={() => setOpenDialog(false)}
        loginPage={ROUTES.LOGIN_L2}
      />
    </Grid>
  );
};

export default Access;
