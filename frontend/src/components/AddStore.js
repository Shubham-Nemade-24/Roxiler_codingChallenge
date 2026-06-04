import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function AddStore() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [ownerId, setOwnerId] = useState('');
  const [owners, setOwners] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    let token = localStorage.getItem('token');
    fetch('http://localhost:5001/api/admin/store-owners', {
      headers: {
        'Authorization': 'Bearer ' + token
      }
    })
    .then(res => res.json())
    .then(data => {
      setOwners(data);
    })
    .catch(err => {
      console.log('Error getting owners:', err);
    });
  }, []);

  const validateForm = () => {
    let newErrors = {};

    if (name.length < 20 || name.length > 60) {
      newErrors.name = 'Store name must be between 20 and 60 characters';
    }

    let emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      newErrors.email = 'Please enter a valid email';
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
      let response = await fetch('http://localhost:5001/api/admin/add-store', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + token
        },
        body: JSON.stringify({
          name: name,
          email: email,
          address: address,
          owner_id: ownerId || null
        })
      });

      let data = await response.json();

      if (!response.ok) {
        setError(data.message);
        return;
      }

      setSuccess('Store added successfully!');
      setName('');
      setEmail('');
      setAddress('');
      setOwnerId('');

    } catch (err) {
      console.log('Add store error:', err);
      setError('Something went wrong');
    }
  };

  return (
    <div className="auth-container">
      <h2>Add New Store</h2>
      {error && <div className="error-msg">{error}</div>}
      {success && <div className="success-msg">{success}</div>}
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Store Name</label>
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
            placeholder="Store email"
            required
          />
          {errors.email && <p className="error-text">{errors.email}</p>}
        </div>
        <div className="form-group">
          <label>Address</label>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Store address (max 400 chars)"
            required
          />
          {errors.address && <p className="error-text">{errors.address}</p>}
        </div>
        <div className="form-group">
          <label>Store Owner (optional)</label>
          <select value={ownerId} onChange={(e) => setOwnerId(e.target.value)}>
            <option value="">-- Select Owner --</option>
            {owners.map(owner => (
              <option key={owner.id} value={owner.id}>
                {owner.name} ({owner.email})
              </option>
            ))}
          </select>
        </div>
        <button type="submit" className="btn btn-primary">Add Store</button>
      </form>
      <div className="auth-link" style={{ marginTop: '15px' }}>
        <button onClick={() => navigate('/admin/stores')} style={{ background: 'none', border: 'none', color: '#3498db', cursor: 'pointer' }}>
          ← Back to Stores List
        </button>
      </div>
    </div>
  );
}

export default AddStore;
