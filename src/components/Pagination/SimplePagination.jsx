import React from 'react';
import { Pagination as MuiPagination } from '@mui/material';

const SimplePagination = ({ count, page, pageSize, onChange, sx = {} }) => {
  return (
    <MuiPagination
      count={Math.ceil(count / pageSize)}
      page={page}
      onChange={onChange}
      color="primary"
      size="small"
      sx={{
        mt: 1,
        '& .MuiPaginationItem-root': {
          fontSize: '0.75rem'
        },
        ...sx
      }}
    />
  );
};

export default SimplePagination;