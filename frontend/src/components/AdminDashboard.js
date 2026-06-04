import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function AdminDashboard() {
  const [stats, setStats] = useState({ totalUsers: 0, totalStores: 0, totalRatings: 0 });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    let token = localStorage.getItem('token');
    let role = localStorage.getItem('role');
    if (!token || role !== 'admin') {
      navigate('/login');
      return;
    }

    fetchStats();
  }, []);

  const fetchStats = () => {
    let token = localStorage.getItem('token');

    fetch('http://localhost:5001/api/admin/dashboard', {
      headers: {
        'Authorization': 'Bearer ' + token
      }
    })
    .then(res => res.json())
    .then(data => {
      setStats(data);
      setLoading(false);
    })
    .catch(err => {
      console.log('Error fetching stats:', err);
      setLoading(false);
    });
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="dashboard-container">
      <h2 className="dashboard-title">Admin Dashboard</h2>
      <div className="stats-cards">
        <div className="stat-card">
          <h3>{stats.totalUsers}</h3>
          <p>Total Users</p>
        </div>
        <div className="stat-card">
          <h3>{stats.totalStores}</h3>
          <p>Total Stores</p>
        </div>
        <div className="stat-card">
          <h3>{stats.totalRatings}</h3>
          <p>Total Ratings</p>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
