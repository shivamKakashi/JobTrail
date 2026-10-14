// src/api/auth.js
import axios from 'axios';

const API_URL = 'http://localhost:5000';

/**
 * R1 Mock Auth (json-server): Queries GET /users?email=...
 * A1 Real API replacement: return (await axios.post(`${API_URL}/api/auth/login`, { email, password })).data;
 */
export const loginUser = async (email, password) => {
  const normalizedEmail = email.trim().toLowerCase();
  const { data: users } = await axios.get(`${API_URL}/users`, {
    params: { email: normalizedEmail }
  });

  const user = users.find(
    (u) => u.email.toLowerCase() === normalizedEmail && u.password === password
  );

  if (!user) {
    throw new Error('Invalid email or password. Try jane@gmail.com / password123');
  }

  // Never keep plain password in session state (good habit for A1!)
  const { password: _, ...safeUser } = user;
  return {
    user: safeUser,
    token: `mock-jwt-token-${user.id}`
  };
};

/**
 * R1 Mock Register (json-server): Checks duplicates, then POSTs to /users
 * A1 Real API replacement: return (await axios.post(`${API_URL}/api/auth/register`, { name, email, password })).data;
 */
export const registerUser = async ({ name, email, password }) => {
  const normalizedEmail = email.trim().toLowerCase();

  // Check if email already exists in db.json
  const { data: existing } = await axios.get(`${API_URL}/users`, {
    params: { email: normalizedEmail }
  });

  if (existing.length > 0) {
    throw new Error('An account with this email already exists.');
  }

  const newUser = {
    name: name.trim(),
    email: normalizedEmail,
    password, // In A1, Express will bcrypt hash this on the server
    masterResume: '',
    createdAt: new Date().toISOString()
  };

  const { data: created } = await axios.post(`${API_URL}/users`, newUser);
  const { password: _, ...safeUser } = created;

  return {
    user: safeUser,
    token: `mock-jwt-token-${created.id}`
  };
};