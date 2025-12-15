import React from 'react';
import PropTypes from 'prop-types';
import {
  Grid,
  Pagination as MuiPagination,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Box,
  Typography
} from '@mui/material';

const Pagination = ({
  count,
  page,
  onPageChange,
  pageSize,
  onPageSizeChange,
  pageSizeOptions = [5, 10, 20, 50,100],
  showFirstLastButtons = true,
  showPageSize = true,
  showCount = true,
  sx = {}
}) => {
  const handlePageChange = (event, newPage) => {
    onPageChange(newPage);
  };

  const handlePageSizeChange = (event) => {
    onPageSizeChange(event.target.value);
  };

  return (
    <Box sx={{ mt: 3, ...sx  }}>
      <Grid container justifyContent="space-between" alignItems="center">
        {showPageSize && (
          <Grid item>
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <InputLabel>Items per page</InputLabel>
              <Select
                value={pageSize}
                onChange={handlePageSizeChange}
                label="Items per page"
              >
                {pageSizeOptions.map((size) => (
                  <MenuItem key={size} value={size}>
                    {size}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
        )}

        {showCount && count > 0 && (
          <Grid item>
            <Typography variant="body2" color="text.secondary">
              Showing {(page - 1) * pageSize + 1}-
              {Math.min(page * pageSize, count)} of {count} items
            </Typography>
          </Grid>
        )}

        <Grid item>
          <MuiPagination
            count={Math.ceil(count / pageSize)}
            page={page}
            onChange={handlePageChange}
            color="primary"
            showFirstButton={showFirstLastButtons}
            showLastButton={showFirstLastButtons}
          />
        </Grid>
      </Grid>
    </Box>
  );
};

Pagination.propTypes = {
  count: PropTypes.number.isRequired,
  page: PropTypes.number.isRequired,
  onPageChange: PropTypes.func.isRequired,
  pageSize: PropTypes.number.isRequired,
  onPageSizeChange: PropTypes.func.isRequired,
  pageSizeOptions: PropTypes.arrayOf(PropTypes.number),
  showFirstLastButtons: PropTypes.bool,
  showPageSize: PropTypes.bool,
  showCount: PropTypes.bool,
  sx: PropTypes.object
};

export default Pagination;