import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';

function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);
  const navigate = useNavigate();

  const [filterName, setFilterName] = useState('');
  const [filterEmail, setFilterEmail] = useState('');
  const [filterAddress, setFilterAddress] = useState('');
  const [filterRole, setFilterRole] = useState('');

  const [sortBy, setSortBy] = useState('');
  const [sortOrder, setSortOrder] = useState('asc');

  useEffect(() => {
    let token = localStorage.getItem('token');
    let role = localStorage.getItem('role');
    if (!token || role !== 'admin') {
      navigate('/login');
      return;
    }
    fetchUsers();
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [filterName, filterEmail, filterAddress, filterRole, sortBy, sortOrder]);

  const fetchUsers = async () => {
    try {
      let token = localStorage.getItem('token');

      let params = new URLSearchParams();
      if (filterName) params.append('name', filterName);
      if (filterEmail) params.append('email', filterEmail);
      if (filterAddress) params.append('address', filterAddress);
      if (filterRole) params.append('role', filterRole);
      if (sortBy) {
        params.append('sortBy', sortBy);
        params.append('order', sortOrder);
      }

      let response = await fetch('http://localhost:5001/api/admin/users?' + params.toString(), {
        headers: {
          'Authorization': 'Bearer ' + token
        }
      });

      let data = await response.json();
      setUsers(data);
      setLoading(false);
    } catch (err) {
      console.log('Error fetching users:', err);
      setLoading(false);
    }
  };

  const handleSort = (field) => {
    // if clicking same column, flip order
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

  const viewUserDetail = async (userId) => {
    try {
      let token = localStorage.getItem('token');
      let response = await fetch('http://localhost:5001/api/admin/user/' + userId, {
        headers: {
          'Authorization': 'Bearer ' + token
        }
      });
      let data = await response.json();
      setSelectedUser(data);
    } catch (err) {
      console.log('Error fetching user detail:', err);
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="page-container">
      <h2 className="page-title">Users List</h2>
      <Link to="/admin/add-user" className="add-btn">+ Add User</Link>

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
          <select value={filterRole} onChange={(e) => setFilterRole(e.target.value)}>
            <option value="">All Roles</option>
            <option value="admin">Admin</option>
            <option value="user">Normal User</option>
            <option value="owner">Store Owner</option>
          </select>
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
              <th onClick={() => handleSort('role')}>
                Role{getSortArrow('role')}
              </th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center' }}>No users found</td>
              </tr>
            ) : (
              users.map(user => (
                <tr key={user.id}>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>{user.address}</td>
                  <td>{user.role}</td>
                  <td>
                    <button className="action-btn" onClick={() => viewUserDetail(user.id)}>
                      View
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {selectedUser && (
        <div className="modal-overlay" onClick={() => setSelectedUser(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>User Details</h3>
            <p><strong>Name:</strong> {selectedUser.name}</p>
            <p><strong>Email:</strong> {selectedUser.email}</p>
            <p><strong>Address:</strong> {selectedUser.address}</p>
            <p><strong>Role:</strong> {selectedUser.role}</p>
            {selectedUser.role === 'owner' && selectedUser.store && (
              <>
                <hr style={{ margin: '10px 0' }} />
                <p><strong>Store:</strong> {selectedUser.store.store_name}</p>
                <p><strong>Store Rating:</strong> {selectedUser.store.rating} / 5</p>
              </>
            )}
            <button className="btn btn-primary" onClick={() => setSelectedUser(null)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminUsers;
