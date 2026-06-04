import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';

function AdminStores() {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const [filterName, setFilterName] = useState('');
  const [filterEmail, setFilterEmail] = useState('');
  const [filterAddress, setFilterAddress] = useState('');

  const [sortBy, setSortBy] = useState('');
  const [sortOrder, setSortOrder] = useState('asc');

  useEffect(() => {
    let token = localStorage.getItem('token');
    let role = localStorage.getItem('role');
    if (!token || role !== 'admin') {
      navigate('/login');
      return;
    }
    fetchStores();
  }, []);

  useEffect(() => {
    fetchStores();
  }, [filterName, filterEmail, filterAddress, sortBy, sortOrder]);

  const fetchStores = () => {
    let token = localStorage.getItem('token');

    let params = new URLSearchParams();
    if (filterName) params.append('name', filterName);
    if (filterEmail) params.append('email', filterEmail);
    if (filterAddress) params.append('address', filterAddress);
    if (sortBy) {
      params.append('sortBy', sortBy);
      params.append('order', sortOrder);
    }

    fetch('http://localhost:5001/api/admin/stores?' + params.toString(), {
      headers: {
        'Authorization': 'Bearer ' + token
      }
    })
    .then(res => res.json())
    .then(data => {
      setStores(data);
      setLoading(false);
    })
    .catch(err => {
      console.log('Error fetching stores:', err);
      setLoading(false);
    });
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const getSortArrow = (field) => {
    if (sortBy !== field) return '';
    return sortOrder === 'asc' ? ' (asc)' : ' (desc)';
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="page-container">
      <h2 className="page-title">Stores List</h2>
      <Link to="/admin/add-store" className="add-btn">+ Add Store</Link>

      <div className="table-container">
        <div className="filter-row">
          <input
            type="text"
            placeholder="Filter by name..."
            value={filterName}
            onChange={(e) => setFilterName(e.target.value)}
          />
          <input
            type="text"
            placeholder="Filter by email..."
            value={filterEmail}
            onChange={(e) => setFilterEmail(e.target.value)}
          />
          <input
            type="text"
            placeholder="Filter by address..."
            value={filterAddress}
            onChange={(e) => setFilterAddress(e.target.value)}
          />
        </div>

        <table>
          <thead>
            <tr>
              <th onClick={() => handleSort('name')}>
                Name{getSortArrow('name')}
              </th>
              <th onClick={() => handleSort('email')}>
                Email{getSortArrow('email')}
              </th>
              <th onClick={() => handleSort('address')}>
                Address{getSortArrow('address')}
              </th>
              <th onClick={() => handleSort('rating')}>
                Rating{getSortArrow('rating')}
              </th>
            </tr>
          </thead>
          <tbody>
            {stores.length === 0 ? (
              <tr>
                <td colSpan="4" style={{ textAlign: 'center' }}>No stores found</td>
              </tr>
            ) : (
              stores.map(store => (
                <tr key={store.id}>
                  <td>{store.name}</td>
                  <td>{store.email}</td>
                  <td>{store.address}</td>
                  <td>
                    <span style={{ color: '#f39c12', fontWeight: 'bold' }}>
                      {store.rating > 0 ? store.rating + ' / 5' : 'No ratings'}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AdminStores;
