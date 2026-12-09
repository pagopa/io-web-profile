import { Button, Grid, Icon } from '@mui/material';
import { IDPS } from '../../_utils/idps';
import { redirectToSpidLogin } from '../../_utils/spid';
import { SpidLevels } from '../../_model/SpidLevels';

type IdpListProps = {
  spidLevel: SpidLevels;
  loginPage: string;
};

export function IdpList({ spidLevel, loginPage }: IdpListProps) {
  return (
    <>
      <Grid item maxWidth={375}>
        <Grid container direction="row" justifyItems="center">
          {IDPS.identityProviders.map((IDP, i) => (
            <Grid
              item
              key={IDP.entityId}
              xs={6}
              p={1}
              textAlign={i % 2 === 0 ? 'right' : 'left'}
              sx={{ minWidth: '100px' }}
            >
              <Button
                onClick={() => redirectToSpidLogin(IDP.entityId, IDP.name, spidLevel, loginPage)}
                sx={{ backgroundColor: 'background.default', alignItems: 'center' }}
                aria-label={IDP.name}
                id={IDP.entityId}
              >
                <Icon
                  sx={{ width: '100px', height: '48px', display: 'flex', alignItems: ' center' }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img width="100px" src={IDP.imageUrl} alt={IDP.name} />
                </Icon>
              </Button>
            </Grid>
          ))}
        </Grid>
      </Grid>
    </>
  );
}
