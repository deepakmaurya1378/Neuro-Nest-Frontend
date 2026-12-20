import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance, { getErrorMessage } from '../utils/axiosInstance';
import { logout } from './authSlice';

export const fetchMessages = createAsyncThunk(
  'messages/fetchMessages',
  async ({ receiverId }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post('/api/messages/getMessages', { receiverId });
      return { receiverId, messages: response.data };
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  }
);

export const sendMessage = createAsyncThunk(
  'messages/sendMessage',
  async ({ receiverId, message }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post('/api/messages/sendMessage', { receiverId, message });
      return response.data;
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  }
);

const initialState = {
  messages: [],
  receiverId: null,
  status: 'idle',
  error: null,
};

const messageSlice = createSlice({
  name: 'messages',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(logout, () => initialState)
      .addCase(fetchMessages.pending, (state, action) => {
        // Only show a loading state when switching conversations, not on background polls.
        if (state.receiverId !== action.meta.arg.receiverId) {
          state.status = 'loading';
          state.messages = [];
        }
      })
      .addCase(fetchMessages.fulfilled, (state, action) => {
        state.status = 'idle';
        state.error = null;
        state.receiverId = action.payload.receiverId;
        state.messages = action.payload.messages;
      })
      .addCase(fetchMessages.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      .addCase(sendMessage.fulfilled, (state, action) => {
        state.error = null;
        if (!state.messages.some((m) => m._id === action.payload._id)) {
          state.messages.push(action.payload);
        }
      })
      .addCase(sendMessage.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export default messageSlice.reducer;
