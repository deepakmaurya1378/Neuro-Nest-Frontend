import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance, { getErrorMessage } from '../utils/axiosInstance';
import { logout } from './authSlice';

export const fetchEmotions = createAsyncThunk(
  'journal/fetchEmotions',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.get('/api/journals');
      return data.entries || [];
    } catch (error) {
      return rejectWithValue({ status: error.response?.status, message: getErrorMessage(error) });
    }
  }
);

export const addNewEmotion = createAsyncThunk(
  'journal/addEmotion',
  async (emotionData, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.post(
        '/api/journals/entries',
        emotionData
      );
      return data;
    } catch (error) {
      return rejectWithValue({ status: error.response?.status, message: getErrorMessage(error) });
    }
  }
);

export const deleteExistingEmotion = createAsyncThunk(
  'journal/deleteEmotion',
  async (id, { rejectWithValue }) => {
    try {
      await axiosInstance.delete(`/api/journals/${id}`);
      return id;
    } catch (error) {
      return rejectWithValue({ status: error.response?.status, message: getErrorMessage(error) });
    }
  }
);

const emotionSlice = createSlice({
  name: 'journal',
  initialState: {
    emotions: [],
    loading: false,
    error: null,
  },
  reducers: {
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Emotions
      .addCase(logout, () => ({ emotions: [], loading: false, error: null }))
      .addCase(fetchEmotions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchEmotions.fulfilled, (state, action) => {
        state.emotions = action.payload;
        state.loading = false;
      })
      .addCase(fetchEmotions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Add Emotion
      .addCase(addNewEmotion.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addNewEmotion.fulfilled, (state, action) => {
        state.emotions.push(action.payload);
        state.loading = false;
      })
      .addCase(addNewEmotion.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Delete Emotion
      .addCase(deleteExistingEmotion.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteExistingEmotion.fulfilled, (state, action) => {
        state.emotions = state.emotions.filter((e) => e._id !== action.payload);
        state.loading = false;
      })
      .addCase(deleteExistingEmotion.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError } = emotionSlice.actions;
export default emotionSlice.reducer;
