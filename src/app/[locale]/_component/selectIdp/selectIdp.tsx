import { Box, Button, Dialog, Typography } from '@mui/material';
import React from 'react';
import { SpidLevels } from '../../_model/SpidLevels';
import { IdpList } from './idpList';

type SelectIdpProps = {
  isOpen: boolean;
  spidLevel: SpidLevels;
  onClose: (open: boolean) => void;
  currentPage: string;
};

export function SelectIdp({ isOpen, spidLevel, onClose, currentPage }: SelectIdpProps) {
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
      <IdpList spidLevel={spidLevel} loginPage={currentPage} />
      <Box p={4}>
        <Button onClick={() => onClose(false)} fullWidth variant="outlined">
          Annulla
        </Button>
      </Box>
    </Dialog>
  );
}
