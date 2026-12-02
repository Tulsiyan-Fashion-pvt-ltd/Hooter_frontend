
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { csrfManager } from "../../shared/api/csrfManager";

export const fetchCsrf = createAsyncThunk(
  "csrf/fetchCsrf",
  async (_, thunkAPI) => {
    try {
      const token = await csrfManager.refreshToken();
      return { csrf_token: token };
    } catch (err) {
      return thunkAPI.rejectWithValue(err?.message || "Error while fetching CSRF token");
    }
  }
);

const csrfSlice = createSlice({
  name: "csrf",
  initialState: {
    csrf: null,
    loading: false,
    error: null,
  },
  reducers: {
    setCsrfToken: (state, action) => {
      state.csrf = action.payload;
    },
    clearCsrfToken: (state) => {
      state.csrf = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCsrf.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCsrf.fulfilled, (state, action) => {
        state.loading = false;
        state.csrf = action.payload.csrf_token;
      })
      .addCase(fetchCsrf.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Error while fetching CSRF token";
      });
  },
});

export const { setCsrfToken, clearCsrfToken } = csrfSlice.actions;

export default csrfSlice.reducer;
