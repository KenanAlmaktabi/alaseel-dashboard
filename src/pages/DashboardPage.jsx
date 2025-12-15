import MetricCards from "../components/Dashboard/MetricCard";
import OrdersSummary from "../components/Dashboard/OrdersSummary";
import NumberOfAreas from "../components/Dashboard/NumberOfAreas";
import RegionsOrders from '../components/Dashboard/RegionsOrders';
import OrdersStatus from '../components/Dashboard/OrdersStatus';
import OrdersStatsCard from '../components/Dashboard/OrdersStatsCard';
import './DashboardPage.css';

export default function DashboardPage() {
    return (
        <div className="dashboard-container">
            <div className="metrics-section">
               
                <OrdersStatsCard />
            </div>
            <div className="content-section">
                <RegionsOrders />
                <NumberOfAreas />
            </div>
            <div className="content-section">
                <OrdersStatus />
                
            </div>
        </div>
    )
}