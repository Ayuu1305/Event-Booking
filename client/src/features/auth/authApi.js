import api from '../../utils/axiosInstance';

/**
 * Register user
 */
export const registerUser = async (name, email, password) => {
  // TODO: implement call to POST /api/auth/register
  console.log('API call registerUser stub triggered', { name, email });
  return { data: { token: 'mock_token_register', user: { name, email } } };
};

/**
 * Login user
 */
export const loginUser = async (email, password) => {
  // TODO: implement call to POST /api/auth/login
  console.log('API call loginUser stub triggered', { email });
  return { data: { token: 'mock_token_login', user: { name: 'Mock User', email } } };
};

/**
 * Verify session token (load user details on startup)
 */
export const checkAuthStatus = async () => {
  // TODO: implement call to GET /api/auth/me or verify token validity
  console.log('API call checkAuthStatus stub triggered');
  return { data: { user: null } };
};
