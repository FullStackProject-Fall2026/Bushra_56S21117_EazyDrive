import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api, { errorMessage } from "../services/api";

// the saved login, so a page refresh does not log the user out
const loadUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user")) || {};
  } catch (error) {
    return {};
  }
};

// LOGIN
export const login = createAsyncThunk(
  "user/login",
  async (udata, { rejectWithValue }) => {
    try {
      const response = await api.post("/login", udata);

      if (response.data.user && response.data.token) {
        localStorage.setItem("token", response.data.token);
        localStorage.setItem("user", JSON.stringify(response.data.user));
        return response.data;
      } else {
        return rejectWithValue(response.data.message || "Invalid Credentials");
      }
    } catch (error) {
      return rejectWithValue(errorMessage(error, "Invalid Credentials"));
    }
  },
);

// REGISTER
export const register = createAsyncThunk(
  "user/register",
  async (udata, { rejectWithValue }) => {
    try {
      const response = await api.post("/register", udata);

      if (response.data.message === "User Registered") {
        return response.data;
      } else {
        return rejectWithValue(response.data.message || "Error in Registration");
      }
    } catch (error) {
      return rejectWithValue(errorMessage(error, "Error in Registration"));
    }
  },
);

// UPDATE PROFILE (the Profile page)
export const updateProfile = createAsyncThunk(
  "user/updateProfile",
  async (udata, { rejectWithValue }) => {
    try {
      const response = await api.put("/profile", udata);
      localStorage.setItem("user", JSON.stringify(response.data.user));
      return response.data;
    } catch (error) {
      return rejectWithValue(errorMessage(error, "Unable to update the profile"));
    }
  },
);

// LOGOUT: clear the saved login, then clear the Redux state
export const logoutUser = () => (dispatch) => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  dispatch(logout());
};

const initialState = {
  user: loadUser(),
  isLoading: false,
  isSuccess: false,
  isError: false,
  message: "",
};

export const UserSlice = createSlice({
  name: "user",
  initialState,

  reducers: {
    // clears the flags only, it does not log the user out
    resetStatus: (state) => {
      state.isLoading = false;
      state.isSuccess = false;
      state.isError = false;
      state.message = "";
    },
    logout: (state) => {
      state.user = {};
      state.isLoading = false;
      state.isSuccess = false;
      state.isError = false;
      state.message = "";
    },
  },

  extraReducers: (builder) => {
    builder
      // LOGIN
      .addCase(login.pending, (state) => {
        state.isLoading = true;
        state.isError = false;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.message = action.payload.message;
        state.isSuccess = true;
        state.isError = false;
      })
      .addCase(login.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })

      // REGISTER
      .addCase(register.pending, (state) => {
        state.isLoading = true;
        state.isError = false;
        state.message = "";
      })
      .addCase(register.fulfilled, (state, action) => {
        state.isLoading = false;
        state.message = action.payload.message;
        state.isSuccess = true;
        state.isError = false;
      })
      .addCase(register.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload || "Error in Registration";
        state.isSuccess = false;
      })

      // UPDATE PROFILE
      .addCase(updateProfile.pending, (state) => {
        state.isLoading = true;
        state.isError = false;
        state.isSuccess = false;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.message = action.payload.message;
        state.isSuccess = true;
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      });
  },
});

export const { resetStatus, logout } = UserSlice.actions;

export default UserSlice.reducer;