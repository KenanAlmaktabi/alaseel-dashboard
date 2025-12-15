
import React, { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import './OrdersSummary.css';

const OrdersSummary = () => {
  const [ordersData, setOrdersData] = useState([
    { name: 'New Orders', value: 60, color: '#5479f2' },
    { name: 'Pending Orders', value: 28, color: '#e044dc' },
    { name: 'Canceled Orders', value: 2, color: '#ff7300' },
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [totalOrders, setTotalOrders] = useState(0);
  const [activeIndex, setActiveIndex] = useState(null);

  useEffect(() => {
    setTotalOrders(ordersData.reduce((sum, item) => sum + item.value, 0));
  }, [ordersData]);

  const handleMouseEnter = (data, index) => {
    setActiveIndex(index);
  };

  const handleMouseLeave = () => {
    setActiveIndex(null);
  };

  if (loading) {
    return <div className="loading-state">Loading data...</div>;
  }

  if (error) {
    return (
      <div className="error-state">
        Error: {error}
        {error.includes('Unauthorized') && (
          <button onClick={() => window.location.href='/login'}>
            Login
          </button>
        )}
      </div>
    );
  }

  if (!ordersData.length) {
    return <div className="empty-state">No data available</div>;
  }

  return (
    <div className="dashboard-widget">
      <h2 className="widget-title">Orders Summary</h2>
      
      <div className="visualization-container">
        <div className="pie-chart-wrapper">
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={ordersData}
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
                {ordersData.map((entry, index) => (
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
                <tspan x="50%" dy="1.2em" fontSize="0.8em">Total Orders</tspan>
              </text>
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="data-table">
          <div className="table-header">
            <span>Order Type</span>
            <span>Count</span>
            <span>%</span>
          </div>
          <div className="table-body">
            {ordersData.map((entry, index) => (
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
                <span>{Math.round((entry.value / totalOrders) * 100)}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrdersSummary;