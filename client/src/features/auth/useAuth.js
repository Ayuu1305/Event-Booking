import { useContext, useState } from 'react';
import { AuthContext } from '../../context/AuthContext.jsx';

/**
 * Custom Hook: useAuth
 * Provides access to AuthContext methods and local loader/error flags
 */
const useAuth = () => {
  const context = useContext(AuthContext);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  const handleLogin = async (email, password) => {
  setLoading(true);
  setError(null);
  try {
    await context.login(email, password);
  } catch (err) {
    const message = err.response?.data?.message || 'Login failed. Please try again.';
    setError(message);
  } finally {
    setLoading(false);
  }
};

const handleRegister = async (name, email, password) => {
  setLoading(true);
  setError(null);
  try {
    await context.register(name, email, password);
  } catch (err) {
    const message = err.response?.data?.message || 'Registration failed. Please try again.';
    setError(message);
  } finally {
    setLoading(false);
  }
};

  return {
    user: context.user,
    isAuthenticated: !!context.user,
    loading: loading || context.loading,
    error,
    login: handleLogin,
    register: handleRegister,
    logout: context.logout,
  };
};

export default useAuth;
