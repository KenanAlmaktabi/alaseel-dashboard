import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Divider
} from '@mui/material';
import { useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { getDriverReportDetails } from '../api/driverReportService';
import { LoadingComponent } from '../components/Loading/LoadingComponent';

const DriverReportDetailsPage = () => {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const { tripId } = useParams();
  const { token } = useAuth();

  useEffect(() => {
    const fetchReportDetails = async () => {
      try {
        setLoading(true);
        const response = await getDriverReportDetails(token, tripId);
        setReport(response.data);
      } catch (error) {
        console.error('Error fetching report details:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchReportDetails();
  }, [tripId, token]);

  if (loading) return <LoadingComponent />;
  if (!report) return <Typography>لا توجد بيانات</Typography>;

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('ar-SA');
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('ar-SA', {
      style: 'currency',
      currency: 'SYP'
    }).format(amount);
  };

  const formatGregorianDate = (dateString) => {
    if (!dateString) return 'غير محدد';
    
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };
return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        تفاصيل الرحلة #{report.id}
      </Typography>
  
      <Grid container spacing={3}>
      
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                معلومات السائق
              </Typography>
              <Typography>الاسم: {report.admin?.name}</Typography>
              <Typography>البريد: {report.admin?.email}</Typography>
              <Typography>الهاتف: {report.admin?.phone}</Typography>
            </CardContent>
          </Card>
        </Grid>
  
       
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                معلومات المركبة
              </Typography>
              <Typography>المركبة: {report.car?.name}</Typography>
              <Typography>لوحة التسجيل: {report.car?.license_plate}</Typography>
              <Typography>السعة: {report.car?.volume_capacity} م³</Typography>
              <Typography>
                التجمع: {report.car?.clusters?.map(cluster => cluster.name).join(', ') || 'غير محدد'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
  
      
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                معلومات الرحلة
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={6} md={3}>
                  <Typography variant="body2">تاريخ البدء (الميلادي)</Typography>
                  <Typography variant="body1">
                    {formatGregorianDate(report.started_at)}
                  </Typography>
                </Grid>
                <Grid item xs={6} md={3}>
                  <Typography variant="body2">تاريخ الانتهاء (الميلادي)</Typography>
                  <Typography variant="body1">
                    {formatGregorianDate(report.ended_at)}
                  </Typography>
                </Grid>
                <Grid item xs={6} md={3}>
                  <Typography variant="body2">مدة الرحلة</Typography>
                  <Typography variant="body1">
                    {Math.round((new Date(report.ended_at) - new Date(report.started_at)) / (1000 * 60))} دقيقة
                  </Typography>
                </Grid>
                <Grid item xs={6} md={3}>
                  <Typography variant="body2">عدد الطلبات</Typography>
                  <Chip 
                    label={report.split_orders?.length || 0} 
                    color="primary" 
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
  
      
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                الطلبات في هذه الرحلة
              </Typography>
              
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>رقم الطلب</TableCell>
                      <TableCell>المتجر</TableCell>
                      <TableCell>المبلغ الإجمالي</TableCell>
                      <TableCell>الحجم</TableCell>
                      <TableCell>الحالة</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {report.split_orders?.map((order) => (
                      <TableRow key={order.id}>
                        <TableCell>{order.order_id}</TableCell>
                        <TableCell>متجر #{order.order?.store_id}</TableCell>
                        <TableCell>{formatCurrency(order.order?.final_total)}</TableCell>
                        <TableCell>{order.total_volume} م³</TableCell>
                        <TableCell>
                          <Chip 
                            label="مكتمل" 
                            color="success" 
                            size="small" 
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
 
};

export default DriverReportDetailsPage;