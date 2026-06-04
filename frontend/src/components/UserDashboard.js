import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function UserDashboard() {
  const [allStores, setAllStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchName, setSearchName] = useState('');
  const [searchAddress, setSearchAddress] = useState('');
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    let token = localStorage.getItem('token');
    let role = localStorage.getItem('role');
    if (!token || role !== 'user') {
      navigate('/login');
      return;
    }
    fetchStores();
  }, []);

  useEffect(() => {
    fetchStores();
  }, [searchName, searchAddress]);

  const fetchStores = async () => {
    try {
      let token = localStorage.getItem('token');

      let params = new URLSearchParams();
      if (searchName) params.append('name', searchName);
      if (searchAddress) params.append('address', searchAddress);

      let response = await fetch('http://localhost:5001/api/stores?' + params.toString(), {
        headers: {
          'Authorization': 'Bearer ' + token
        }
      });

      let data = await response.json();
      setAllStores(data);
      setLoading(false);
    } catch (err) {
      console.log('Error fetching stores:', err);
      setLoading(false);
    }
  };

  const handleRating = async (storeId, ratingValue) => {
    try {
      let token = localStorage.getItem('token');

      let response = await fetch('http://localhost:5001/api/stores/' + storeId + '/rate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + token
        },
        body: JSON.stringify({ rating: ratingValue })
      });

      let data = await response.json();

      if (response.ok) {
        setMessage(data.message);
        fetchStores();
        setTimeout(() => setMessage(''), 2000);
      } else {
        setMessage(data.message);
      }
    } catch (err) {
      console.log('Rating error:', err);
      setMessage('Error submitting rating');
    }
  };

  // render 5 clickable stars, filled up to the current rating
  const renderStars = (storeId, currentRating) => {
    let stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <span
          key={i}
          className={`star ${i <= currentRating ? 'filled' : ''}`}
          onClick={() => handleRating(storeId, i)}
        >
          *
        </span>
      );
    }
    return stars;
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="page-container">
      <h2 className="page-title">Browse Stores</h2>

      {message && <div className="success-msg">{message}</div>}

      <div className="search-bar">
        <input
          type="text"
          placeholder="Search by store name..."
          value={searchName}
          onChange={(e) => setSearchName(e.target.value)}
        />
        <input
          type="text"
          placeholder="Search by address..."
          value={searchAddress}
          onChange={(e) => setSearchAddress(e.target.value)}
        />
      </div>

      <div className="store-list">
        {allStores.length === 0 ? (
          <p style={{ textAlign: 'center', color: '#7f8c8d' }}>No stores found</p>
        ) : (
          allStores.map(store => (
            <div className="store-card" key={store.id}>
              <div className="store-info">
                <h3>{store.name}</h3>
                <p>{store.address}</p>
              </div>
              <div className="store-rating">
                <div className="overall">
                  Overall Rating: <span className="rating-value">{store.overall_rating > 0 ? store.overall_rating : 'N/A'}</span>
                </div>
                <div className="stars">
                  {renderStars(store.id, store.user_rating || 0)}
                </div>
                <div className="your-rating">
                  {store.user_rating
                    ? 'Your rating: ' + store.user_rating + '/5'
                    : 'Click to rate'}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default UserDashboard;
