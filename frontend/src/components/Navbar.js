import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

function Navbar({ role, onLogout }) {
  const navigate = useNavigate();
  let userName = localStorage.getItem('userName') || 'User';

  const handleLogout = () => {
    onLogout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <h2>Store Rating App</h2>
      <div className="navbar-links">
        {role === 'admin' && (
          <>
            <Link to="/admin/dashboard">Dashboard</Link>
            <Link to="/admin/users">Users</Link>
            <Link to="/admin/stores">Stores</Link>
          </>
        )}
        {role === 'user' && (
          <Link to="/dashboard">Stores</Link>
        )}
        {role === 'owner' && (
          <Link to="/owner/dashboard">Dashboard</Link>
        )}
        <Link to="/change-password">Change Password</Link>
        <span style={{ color: '#bdc3c7', fontSize: '14px' }}>Hi, {userName}</span>
        <button onClick={handleLogout}>Logout</button>
      </div>
    </nav>
  );
}

export default Navbar;
