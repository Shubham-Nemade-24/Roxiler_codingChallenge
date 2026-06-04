import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function StoreOwnerDashboard() {
  const [storeData, setStoreData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    let token = localStorage.getItem('token');
    let role = localStorage.getItem('role');
    if (!token || role !== 'owner') {
      navigate('/login');
      return;
    }

    fetchDashboard();
  }, []);

  const fetchDashboard = () => {
    let token = localStorage.getItem('token');

    fetch('http://localhost:5001/api/user/owner/dashboard', {
      headers: {
        'Authorization': 'Bearer ' + token
      }
    })
    .then(res => {
      if (!res.ok) {
        throw new Error('Failed to fetch');
      }
      return res.json();
    })
    .then(data => {
      setStoreData(data);
      setLoading(false);
    })
    .catch(err => {
      console.log('Owner dashboard error:', err);
      setError('No store assigned to your account yet.');
      setLoading(false);
    });
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (error) {
    return (
      <div className="page-container">
        <h2 className="page-title">Store Owner Dashboard</h2>
        <div className="error-msg">{error}</div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <h2 className="page-title">Store Owner Dashboard</h2>

      {storeData && (
        <>
          <div className="owner-stats">
            <p style={{ fontSize: '18px', marginBottom: '10px' }}>
              <strong>{storeData.store.name}</strong>
            </p>
            <h3>{storeData.averageRating}</h3>
            <p>Average Rating out of 5</p>
            <p style={{ marginTop: '5px', color: '#95a5a6' }}>
              {storeData.ratings.length} total rating(s)
            </p>
          </div>

          <div className="table-container">
            <h3 style={{ marginBottom: '15px', color: '#2c3e50' }}>User Ratings</h3>
            <table>
              <thead>
                <tr>
                  <th>User Name</th>
                  <th>Email</th>
                  <th>Rating</th>
                </tr>
              </thead>
              <tbody>
                {storeData.ratings.length === 0 ? (
                  <tr>
                    <td colSpan="3" style={{ textAlign: 'center' }}>No ratings yet</td>
                  </tr>
                ) : (
                  storeData.ratings.map((item, index) => (
                    <tr key={index}>
                      <td>{item.name}</td>
                      <td>{item.email}</td>
                      <td>
                        <span style={{ color: '#f39c12', fontWeight: 'bold', fontSize: '16px' }}>
                          {'*'.repeat(item.rating)}{'-'.repeat(5 - item.rating)}
                        </span>
                        <span style={{ marginLeft: '8px', color: '#7f8c8d' }}>
                          ({item.rating}/5)
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

export default StoreOwnerDashboard;
