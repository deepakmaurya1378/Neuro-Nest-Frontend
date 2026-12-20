import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import axiosInstance, { getErrorMessage } from '../utils/axiosInstance';

// Only non-sensitive profile info is cached locally; the auth token stays in an httpOnly cookie.
const loadStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem('user')) || null;
  } catch {
    return null;
  }
};

const storeUser = (user) => {
  try {
    if (user) localStorage.setItem('user', JSON.stringify(user));
    else localStorage.removeItem('user');
    localStorage.removeItem('token'); // clean up value written by older versions
  } catch {
    /* storage unavailable (private mode) — state still works in memory */
  }
};

export const checkAuth = createAsyncThunk('auth/checkAuth', async (_, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get('/api/users/check');
    return response.data.user;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error, 'Failed to authenticate.'));
  }
});

export const handleLogin = createAsyncThunk('auth/login', async ({ email, password }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post('/api/users/login', { email, password });
    return response.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error, "We couldn't log you in. Please try again."));
  }
});

export const logoutUser = createAsyncThunk('auth/logoutUser', async (_, { dispatch }) => {
  try {
    await axiosInstance.post('/api/users/logout');
  } catch {
    // Clear local state even if the server can't be reached.
  }
  dispatch(logout());
});

export const updatePassword = createAsyncThunk(
  'auth/update',
  async ({ password, newPassword }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post('/api/users/updatePassword', { password, newPassword });
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "We couldn't update your password. Please try again."));
    }
  }
);

export const register = createAsyncThunk('auth/register', async ({ name, email, password, role }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post('/api/users/register', { name, email, password, role });
    return response.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error, "We couldn't create your account. Please try again."));
  }
});

const initialUser = loadStoredUser();

export const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: initialUser,
    // Optimistic until checkAuth confirms the cookie is still valid.
    isAuthenticated: Boolean(initialUser),
    authChecked: false,
    loading: false,
    error: null,
  },
  reducers: {
    login(state, action) {
      state.user = action.payload.user;
      state.isAuthenticated = true;
      state.authChecked = true;
      storeUser(state.user);
    },
    logout(state) {
      state.user = null;
      state.isAuthenticated = false;
      state.authChecked = true;
      storeUser(null);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(checkAuth.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthenticated = true;
        state.authChecked = true;
        storeUser(action.payload);
      })
      .addCase(checkAuth.rejected, (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.authChecked = true;
        storeUser(null);
      })
      .addCase(handleLogin.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(handleLogin.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.isAuthenticated = true;
        state.authChecked = true;
        storeUser(state.user);
      })
      .addCase(handleLogin.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(updatePassword.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updatePassword.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(updatePassword.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { login, logout } = authSlice.actions;
export default authSlice.reducer;
