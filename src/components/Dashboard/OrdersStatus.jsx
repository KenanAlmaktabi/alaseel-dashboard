import React, { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { scaleOrdinal } from 'd3-scale';
import { schemeTableau10 } from 'd3-scale-chromatic';
import { getStatusOrdersCount } from '../../api/dashbordApi';
import './NumberOfAreas.css';

const OrdersStatus = () => {
  const [statusData, setStatusData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [totalOrders, setTotalOrders] = useState(0);
  const [activeIndex, setActiveIndex] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getStatusOrdersCount();
        const colorScale = scaleOrdinal(schemeTableau10);
        
        const processedData = data.map((item, index) => ({
          ...item,
          color: colorScale(index),
        }));

        setStatusData(processedData);
        setTotalOrders(data.reduce((sum, item) => sum + item.value, 0));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleMouseEnter = (data, index) => {
    setActiveIndex(index);
  };

  const handleMouseLeave = () => {
    setActiveIndex(null);
  };

  if (loading) {
    return <div className="loading-state">جاري تحميل البيانات...</div>;
  }

  if (error) {
    return (
      <div className="error-state">
        خطأ: {error}
        {error.includes('Unauthorized') && (
          <button onClick={() => window.location.href='/login'}>
            تسجيل الدخول
          </button>
        )}
      </div>
    );
  }

  if (!statusData.length) {
    return <div className="empty-state">لا توجد بيانات متاحة</div>;
  }

  return (
    <div className="dashboard-widget">
      <h2 className="widget-title">توزيع حالة الطلبات</h2>
      
      <div className="visualization-container">
        <div className="pie-chart-wrapper">
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={2}
                dataKey="value"
                labelLine={false}
                activeIndex={activeIndex}
                activeShape={{
                  outerRadius: 90,
                  fillOpacity: 0.8
                }}
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
              >
                {statusData.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={entry.color} 
                    stroke="#fff"
                    strokeWidth={2}
                  />
                ))}
              </Pie>
              <text 
                x="50%" 
                y="50%" 
                textAnchor="middle" 
                dominantBaseline="middle"
                className="total-label"
              >
                {totalOrders}
                <tspan x="50%" dy="1.2em" fontSize="0.8em">إجمالي الطلبات</tspan>
              </text>
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="data-table">
          <div className="table-header">
            <span>الحالة</span>
            <span>العدد</span>
          </div>
          <div className="table-body">
            {statusData.map((entry, index) => (
              <div 
                key={`row-${index}`}
                className={`table-row ${index === activeIndex ? 'active' : ''}`}
                onMouseEnter={() => handleMouseEnter(null, index)}
                onMouseLeave={handleMouseLeave}
              >
                <div className="cluster-info">
                  <span 
                    className="color-marker" 
                    style={{ backgroundColor: entry.color }}
                  />
                  <span>{entry.name}</span>
                </div>
                <span>{entry.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrdersStatus;