import { Box, Button, Dialog, Typography } from '@mui/material';
import React from 'react';
import { SpidLevels } from '../../_model/SpidLevels';
import { IdpList } from './idpList';

type SelectIdpProps = {
  isOpen: boolean;
  spidLevel: SpidLevels;
  onClose: () => void;
  loginPage: string;
};

export function SelectIdp({ isOpen, spidLevel, onClose, loginPage }: SelectIdpProps) {
  return (
    <Dialog open={isOpen}>
      <Typography
        fontSize={24}
        fontWeight={600}
        py={4}
        px={2}
        color="textPrimary"
        sx={{
          textAlign: 'center',
        }}
      >
        {'Scegli il tuo Identity Provider'}
      </Typography>
      <IdpList spidLevel={spidLevel} loginPage={loginPage} />
      <Box p={4}>
        <Button onClick={onClose} fullWidth variant="outlined">
          Annulla
        </Button>
      </Box>
    </Dialog>
  );
}
