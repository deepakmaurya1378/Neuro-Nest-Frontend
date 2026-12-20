import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance, { getErrorMessage } from "../utils/axiosInstance";
import { logout } from './authSlice';

export const createSession = createAsyncThunk(
  'sessions/create',
  async (appointmentData, { rejectWithValue }) => {
    try { 
      const response = await axiosInstance.post(
        '/api/sessions/create',
         appointmentData);
      return response.data; // Assumes backend returns the created session
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  }
);

export const fetchClientSessions = createAsyncThunk(
  'sessions/fetchClientSessions',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get('/api/sessions/clientSession');
      return response.data; // Assumes backend returns the sessions for the client
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  }
);

export const fetchTherapistSessions = createAsyncThunk(
  'sessions/fetchTherapistSessions',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get('/api/sessions/therapistSession');
      return response.data; // Assumes backend returns the sessions for the therapist
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  }
);

// Fetches the sessions for whoever is logged in, based on their role. Use this instead of
// dispatching both fetchers, which race each other into the same `sessions` list.
export const fetchMySessions = () => (dispatch, getState) => {
  const role = getState().auth.user?.role;
  if (role === 'Therapist') return dispatch(fetchTherapistSessions());
  if (role === 'Client') return dispatch(fetchClientSessions());
  return Promise.resolve();
};

export const updateSession = createAsyncThunk(
  'sessions/updateSession',
  async ({ sessionId, updatedData }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.patch(`/api/sessions/${sessionId}`, updatedData);
      return response.data;
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  }
);

export const deleteSession = createAsyncThunk(
  'sessions/deleteSession',
  async (sessionId, { rejectWithValue }) => {
    try {
      await axiosInstance.delete(`/api/sessions/${sessionId}`);
      return sessionId;  // Return the deleted session's ID for removal from the state
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  }
);

const sessionSlice = createSlice({
  name: 'sessions',
  initialState: { sessions: [], loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(logout, () => ({ sessions: [], loading: false, error: null }))
      // Create Session
      .addCase(createSession.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createSession.fulfilled, (state, action) => {
        if (!state.sessions.some((s) => s._id === action.payload._id)) state.sessions.push(action.payload);
        state.loading = false;
      })
      .addCase(createSession.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to create session';
      })

      // Fetch Client Sessions
      .addCase(fetchClientSessions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchClientSessions.fulfilled, (state, action) => {
        state.sessions = action.payload;
        state.loading = false;
      })
      .addCase(fetchClientSessions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to fetch client sessions';
      })
      
      // Fetch Therapist Sessions
      .addCase(fetchTherapistSessions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTherapistSessions.fulfilled, (state, action) => {
        state.sessions = action.payload;
        state.loading = false;
      })
      .addCase(fetchTherapistSessions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to fetch therapist sessions';
      })
      
      // Update Session
      .addCase(updateSession.fulfilled, (state, action) => {
        const index = state.sessions.findIndex((session) => session._id === action.payload._id);
        if (index !== -1) {
          state.sessions[index] = action.payload;
        }
      })
      .addCase(updateSession.rejected, (state, action) => {
        state.error = action.payload || 'Failed to update session';
      })

      .addCase(deleteSession.fulfilled, (state, action) => {
        state.sessions = state.sessions.filter((session) => session._id !== action.payload);
      })
      .addCase(deleteSession.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to delete session'; // Show error message if deletion fails
      });
  },
});

export default sessionSlice.reducer;
