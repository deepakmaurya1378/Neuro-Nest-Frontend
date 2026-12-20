import { configureStore } from '@reduxjs/toolkit';
import authReducer, { logout } from '../features/authSlice';
import journalReducer from '../features/emotionSlice';
import sessionReducer from '../features/sessionSlice';
import messageReducer from '../features/messageSlice';
import therapistReducer from '../features/therapistsSlice';
import { setUnauthorizedHandler } from '../utils/axiosInstance';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    journal: journalReducer,
    sessions: sessionReducer,
    messages: messageReducer,
    therapists: therapistReducer,
  },
});

// Any 401 from the API (expired cookie) logs the user out; route guards then send them to login.
setUnauthorizedHandler(() => {
  if (store.getState().auth.isAuthenticated) store.dispatch(logout());
});

export default store;
