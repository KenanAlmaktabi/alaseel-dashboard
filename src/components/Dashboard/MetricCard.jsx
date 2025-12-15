import React, { useEffect, useState } from 'react';
import './MetricCard.css';
import { FaShoppingCart, FaClock, FaDollarSign, FaUsers, FaChartBar } from 'react-icons/fa';

const fetchData = async (metricType) => {
  const mockData = {
    'total-orders': { title: 'Total Orders', subtitle: 'Last 7 days', value: '30,568', percentageChange: 10.6 },
    'pending-approvals': { title: 'Pending Approvals', subtitle: 'Last 7 days', value: '14,000', percentageChange: 20.5 },
    'total-sales': { title: 'Total Sales', subtitle: 'Last 7 days', value: '$612,17', percentageChange: 20.5 },
    'active-users': { title: 'Active Users', subtitle: 'Last 7 days', value: '2,500', percentageChange: 5.2 },
    'revenue-growth': { title: 'Revenue Growth', subtitle: 'Last Month', value: '+$12,000', percentageChange: 15.8 },
  };

  return new Promise((resolve) => {
    setTimeout(() => resolve(mockData[metricType]), 500); 
  });
};


const SingleMetricCard = ({ data, icon }) => {
  if (!data) {
    return <div className="metric-card">Loading...</div>;
  }

  return (
    <div className="metric-card">
   
      <div className="card-header">
        <h3>{data.title}</h3>
        <span>{data.subtitle}</span>
      </div>

     
      <div className="card-value">
        <strong>{data.value}</strong>
        {data.percentageChange !== undefined && (
          <span className="percentage-change" style={{ color: data.percentageChange > 0 ? 'green' : 'red' }}>
            {data.percentageChange > 0 ? `+${data.percentageChange}%` : `${data.percentageChange}%`}
          </span>
        )}
      </div>

    
      {icon && <div className="card-icon"><icon /></div>}
    </div>
  );
};


const MetricCards = () => {
  const [cardsData, setCardsData] = useState([]);

  
  useEffect(() => {
    const fetchAllMetrics = async () => {
      const metrics = [
        { type: 'total-orders', icon: FaShoppingCart },
        { type: 'pending-approvals', icon: FaClock },
        { type: 'total-sales', icon: FaDollarSign },
        { type: 'active-users', icon: FaUsers },
        { type: 'revenue-growth', icon: FaChartBar },
      ];

      const fetchedData = await Promise.all(
        metrics.map(async (metric) => ({
          ...await fetchData(metric.type),
          icon: metric.icon,
        }))
      );

      setCardsData(fetchedData);
    };

    fetchAllMetrics();
  }, []);

  return (
    <div className="metric-cards">
      {cardsData.map((cardData) => (
        <SingleMetricCard key={cardData.title} data={cardData} icon={cardData.icon} />
      ))}
    </div>
  );
};

export default MetricCards;