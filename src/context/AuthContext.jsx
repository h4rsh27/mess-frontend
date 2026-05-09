import { createContext, useContext, useEffect, useState } from 'react';
import { getMe } from '../api';

const AuthContext = createContext(null);

// Normalize different shapes (AuthResponse vs UserDto) into a consistent object.
// AuthResponse has: token, userId, name, email, role, planType, ...
// UserDto has:      id, name, email, role, planType, ...
// We always expose: id, name, email, role, planType, messId, approvalStatus, phone, isActive
function normalizeUser(raw) {
  if (!raw) return null;
  return {
    id: raw.id ?? raw.userId,         // UserDto uses id, AuthResponse uses userId
    userId: raw.id ?? raw.userId,     // keep both for backward compat
    name: raw.name,
    email: raw.email,
    role: raw.role,
    planType: raw.planType,
    subscriptionPreference: raw.subscriptionPreference,
    messId: raw.messId,
    approvalStatus: raw.approvalStatus,
    phone: raw.phone,
    isActive: raw.isActive ?? true,
    createdAt: raw.createdAt,
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      setLoading(false);
      return;
    }

    getMe()
      .then((response) => setUser(normalizeUser(response.data.data)))
      .catch(() => {
        localStorage.clear();
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const loginUser = (authResponse) => {
    localStorage.setItem('token', authResponse.token);
    setUser(normalizeUser(authResponse));
  };

  const logout = () => {
    localStorage.clear();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, loginUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
