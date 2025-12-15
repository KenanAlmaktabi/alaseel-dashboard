import React, { useEffect, useState } from 'react';
import { FaShoppingCart, FaStore, FaTruck, FaCheckCircle } from 'react-icons/fa';
import './MetricCard.css';
import { getOrdersStats } from '../../api/dashbordApi';
import {extractErrorMessages} from "../../helpers/HelperFunctions";

const OrdersStatsCard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await getOrdersStats();
        setStats(data);
      } catch (err) {
        console.error('Error load Data:', err);
        const errorMessage = err
            ? extractErrorMessages(err)
            : 'حدث خطأ أثناء محاولة تحميل البيانات';

        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) return <div className="metric-card">جاري التحميل...</div>;
  if (error) return <div className="metric-card">خطأ: {error}</div>;
  if (!stats) return <div className="metric-card">لا توجد بيانات متاحة</div>;

  const cardsData = [
    {
      title: 'إجمالي الطلبات',
      value: stats.total_orders || 0,
      icon: FaShoppingCart,
      color: '#5479f2'
    },
    {
      title: 'إجمالي المتاجر',
      value: stats.total_tores || 0,
      icon: FaStore,
      color: '#4CAF50'
    },
    {
      title: 'إجمالي الرحلات',
      value: stats.total_trips || 0,
      icon: FaTruck,
      color: '#FF9800'
    },
    {
      title: 'الرحلات المكتملة',
      value: stats.finished_trips || 0,
      icon: FaCheckCircle,
      color: '#9C27B0'
    },
    {
      title: 'الرحلات النشطة',
      value: stats.active_trips || 0,
      icon: FaTruck,
      color: '#F44336'
    }
  ];

  return (
      <div className="metric-cards">
        {cardsData.map((card, index) => (
            <div key={index} className="metric-card">
              <div className="card-header">
                <h3>{card.title}</h3>
                <div className="card-icon" style={{ color: card.color }}>
                  <card.icon />
                </div>
              </div>
              <div className="card-value">
                <strong>{card.value}</strong>
              </div>
            </div>
        ))}
      </div>
  );
};
export default OrdersStatsCard;