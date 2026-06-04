import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function AddUser() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [address, setAddress] = useState('');
  const [role, setRole] = useState('user');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  const validateForm = () => {
    let newErrors = {};

    if (name.length < 20 || name.length > 60) {
      newErrors.name = 'Name must be between 20 and 60 characters';
    }

    let emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (password.length < 8 || password.length > 16) {
      newErrors.password = 'Password must be between 8 and 16 characters';
    } else {
      let hasUppercase = /[A-Z]/.test(password);
      let hasSpecial = /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password);
      if (!hasUppercase || !hasSpecial) {
        newErrors.password = 'Must have at least one uppercase letter and one special character';
      }
    }

    if (address.length > 400) {
      newErrors.address = 'Address must be less than 400 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!validateForm()) {
      return;
    }

    try {
      let token = localStorage.getItem('token');
      let response = await fetch('http://localhost:5001/api/admin/add-user', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + token
        },
        body: JSON.stringify({ name, email, password, address, role })
      });

      let data = await response.json();

      if (!response.ok) {
        setError(data.message);
        return;
      }

      setSuccess('User added successfully!');
      setName('');
      setEmail('');
      setPassword('');
      setAddress('');
      setRole('user');

    } catch (err) {
      console.log('Add user error:', err);
      setError('Something went wrong');
    }
  };

  return (
    <div className="auth-container">
      <h2>Add New User</h2>
      {error && <div className="error-msg">{error}</div>}
      {success && <div className="success-msg">{success}</div>}
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Min 20, Max 60 characters"
            required
          />
          {errors.name && <p className="error-text">{errors.name}</p>}
        </div>
        <div className="form-group">
          <label>Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter email"
            required
          />
          {errors.email && <p className="error-text">{errors.email}</p>}
        </div>
        <div className="form-group">
          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="8-16 chars, 1 uppercase, 1 special char"
            required
          />
          {errors.password && <p className="error-text">{errors.password}</p>}
        </div>
        <div className="form-group">
          <label>Address</label>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Enter address (max 400 chars)"
            required
          />
          {errors.address && <p className="error-text">{errors.address}</p>}
        </div>
        <div className="form-group">
          <label>Role</label>
          <select value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="user">Normal User</option>
            <option value="admin">Admin</option>
            <option value="owner">Store Owner</option>
          </select>
        </div>
        <button type="submit" className="btn btn-primary">Add User</button>
      </form>
      <div className="auth-link" style={{ marginTop: '15px' }}>
        <button onClick={() => navigate('/admin/users')} style={{ background: 'none', border: 'none', color: '#3498db', cursor: 'pointer' }}>
          ← Back to Users List
        </button>
      </div>
    </div>
  );
}

export default AddUser;
