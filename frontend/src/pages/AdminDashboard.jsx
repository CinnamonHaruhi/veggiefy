import { useEffect, useState } from 'react';
import FontLinks from '../components/FontLinks';
import Sidebar from '../components/sidebar/Sidebar';
import axios from 'axios';
import { createColumnHelper } from '@tanstack/react-table';
import Table from '../components/Table';

const AdminDashboard = () => {
  const [ dashboardStats, setDashboardStats ] = useState({
    total_orders: 0,
    pending_orders: 0,
    ready_for_pickup: 0,
    total_customers: 0
  });
  const [ recentOrders, setRecentOrders ] = useState([]);

  useEffect(() => {
    const fetchDashboardStats = async () => {
      const stats = await axios.get("http://localhost:5000/admin/dashboard/stats");
      setDashboardStats(stats.data);
    }
    fetchDashboardStats();
  }, []);

  useEffect(() => {
    const fetchRecentOrders = async () => {
      const recentOrders = await axios.get("http://localhost:5000/admin/dashboard/recent-orders");
      setRecentOrders(recentOrders.data)
    }
    fetchRecentOrders();
  }, []);

  const columnHelper = createColumnHelper()
  const columns = [
    columnHelper.accessor("order_no", {
      header: "Order No",
     cell: (props) => <p>{props.getValue()}</p>
    }),
    columnHelper.accessor("order_date", {
      header: "Order date",
     cell: (props) => <p>{new Date(props.getValue()).toLocaleDateString()}</p>
    }),
    columnHelper.accessor("total_amount", {
      header: "Total amount",
     cell: (props) => <p>₱{props.getValue()}</p>
    }),
    columnHelper.accessor("status_name", {
      header: "Status",
     cell: (props) => <p>{props.getValue()}</p>
    }),
  ]

  return (
    <>
      <FontLinks/>
      <div className="main-page">
        <div className="main-app">
          <Sidebar/>
          <main className="main-content">
            <h1 className="main-title">Dashboard</h1>

            <div className="stat-wrapper">
                <div className="stat-row">
                  <div className="stat-box">
                    <h3>Total Orders</h3>
                    <div>
                      <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="4" width="14" height="18" rx="2"/><path d="M9 2h6v4H9zM9 11h6M9 15h6"/></svg>
                      <span>{dashboardStats.total_orders}</span>
                    </div>
                  </div>
                  <div className="stat-box">
                    <h3>Pending orders</h3>
                    <div>
                      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 3h3l2.5 12h11L21 7H6"/><circle className="products-fill" cx="9" cy="20" r="1.5"/><circle className="products-fill" cx="17" cy="20" r="1.5"/></svg>
                      <span>{dashboardStats.pending_orders}</span>
                    </div>
                  </div>
                </div>
                <div className="stat-row">
                  <div className="stat-box">
                    <h3>Ready for pickup</h3>
                    <div>
                      <svg viewBox="0 0 640 640"><path fill="rgb(27, 94, 32)" d="M530.8 134.1C545.1 144.5 548.3 164.5 537.9 178.8L281.9 530.8C276.4 538.4 267.9 543.1 258.5 543.9C249.1 544.7 240 541.2 233.4 534.6L105.4 406.6C92.9 394.1 92.9 373.8 105.4 361.3C117.9 348.8 138.2 348.8 150.7 361.3L252.2 462.8L486.2 141.1C496.6 126.8 516.6 123.6 530.9 134z"/></svg>
                      <span>{dashboardStats.ready_for_pickup}</span>
                    </div>
                  </div>
                  <div className="stat-box">
                    <h3>Total customers</h3>
                    <div>
                      <svg viewBox="0 0 24 24" aria-hidden="true"><path className="products-fill" d="M12 12a5 5 0 1 0-5-5 5 5 0 0 0 5 5Zm0 2c-4.4 0-8 2.2-8 5v2h16v-2c0-2.8-3.6-5-8-5Z"/></svg>
                      <span>{dashboardStats.total_customers}</span>
                    </div>
                  </div>
              </div>
            </div>

            <h2>Recent Orders</h2>
            <Table columns={columns} data={recentOrders} />
          </main>
        </div>
      </div>
    </>
  )
}

export default AdminDashboard