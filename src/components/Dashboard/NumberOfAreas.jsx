import React, { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { scaleOrdinal } from 'd3-scale';
import { schemeTableau10 } from 'd3-scale-chromatic';
import { getClustersStoresCount } from '../../api/dashbordApi';
import './NumberOfAreas.css';
import { extractErrorMessages } from "../../helpers/HelperFunctions";

const NumberOfAreas = () => {
  const [clustersData, setClustersData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [totalStores, setTotalStores] = useState(0);
  const [activeIndex, setActiveIndex] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getClustersStoresCount();
        const colorScale = scaleOrdinal(schemeTableau10);

        const processedData = data.map((item, index) => ({
          ...item,
          color: colorScale(index),
        }));

        setClustersData(processedData);
        setTotalStores(processedData.reduce((sum, item) => sum + item.value, 0));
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

  return (
    <div className="dashboard-widget">
      <h2 className="widget-title">توزيع المتاجر</h2>
      
      <div className="visualization-container">
        <div className="pie-chart-wrapper">
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={clustersData}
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
                {clustersData.map((entry, index) => (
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
                {totalStores}
                <tspan x="50%" dy="1.2em" fontSize="0.8em">إجمالي المتاجر</tspan>
              </text>
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="data-table">
          <div className="table-header">
            <span>المجموعة</span>
            <span>المتاجر</span>
          </div>
          <div className="table-body">
            {clustersData.map((entry, index) => (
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

export default NumberOfAreas;