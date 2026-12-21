import { createSlice, createAsyncThunk, isAnyOf } from "@reduxjs/toolkit";
import api, { errorMessage } from "../services/api";

// filters: { type, branch, available, search }
export const getVehicles = createAsyncThunk(
  "vehicle/getVehicles",
  async (filters = {}, { rejectWithValue }) => {
    try {
      const response = await api.get("/vehicles", { params: filters });
      return response.data.vehicles;
    } catch (error) {
      return rejectWithValue(errorMessage(error, "Unable to load the vehicles"));
    }
  },
);

export const getVehicle = createAsyncThunk(
  "vehicle/getVehicle",
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.get(`/vehicles/${id}`);
      return response.data.vehicle;
    } catch (error) {
      return rejectWithValue(errorMessage(error, "Unable to load the vehicle"));
    }
  },
);

export const addVehicle = createAsyncThunk(
  "vehicle/addVehicle",
  async (vdata, { rejectWithValue }) => {
    try {
      const response = await api.post("/vehicles", vdata);
      return response.data;
    } catch (error) {
      return rejectWithValue(errorMessage(error, "Unable to add the vehicle"));
    }
  },
);

export const updateVehicle = createAsyncThunk(
  "vehicle/updateVehicle",
  async ({ id, ...vdata }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/vehicles/${id}`, vdata);
      return response.data;
    } catch (error) {
      return rejectWithValue(errorMessage(error, "Unable to update the vehicle"));
    }
  },
);

export const deleteVehicle = createAsyncThunk(
  "vehicle/deleteVehicle",
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/vehicles/${id}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(errorMessage(error, "Unable to delete the vehicle"));
    }
  },
);

const initialState = {
  vehicles: [],
  vehicle: {},        // the vehicle on the details page
  isLoading: false,
  isSaving: false,
  isSuccess: false,
  isError: false,
  message: "",
};

export const VehicleSlice = createSlice({
  name: "vehicle",
  initialState,

  reducers: {
    resetVehicleStatus: (state) => {
      state.isLoading = false;
      state.isSaving = false;
      state.isSuccess = false;
      state.isError = false;
      state.message = "";
    },
  },

  extraReducers: (builder) => {
    builder
      // LIST
      .addCase(getVehicles.fulfilled, (state, action) => {
        state.isLoading = false;
        state.vehicles = action.payload;
      })
      // ONE
      .addCase(getVehicle.fulfilled, (state, action) => {
        state.isLoading = false;
        state.vehicle = action.payload;
      })
      // DELETE removes the vehicle from the list
      .addCase(deleteVehicle.fulfilled, (state, action) => {
        state.vehicles = state.vehicles.filter(
          (v) => v._id !== action.payload.vehicle._id,
        );
      })

      // loading status of the two read operations
      .addMatcher(isAnyOf(getVehicles.pending, getVehicle.pending), (state) => {
        state.isLoading = true;
        state.isError = false;
      })
      .addMatcher(isAnyOf(getVehicles.rejected, getVehicle.rejected), (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })

      // ADD / UPDATE / DELETE share the same status handling
      .addMatcher(
        isAnyOf(addVehicle.pending, updateVehicle.pending, deleteVehicle.pending),
        (state) => {
          state.isSaving = true;
          state.isError = false;
          state.isSuccess = false;
          state.message = "";
        },
      )
      .addMatcher(
        isAnyOf(addVehicle.fulfilled, updateVehicle.fulfilled, deleteVehicle.fulfilled),
        (state, action) => {
          state.isSaving = false;
          state.isSuccess = true;
          state.message = action.payload.message;
        },
      )
      .addMatcher(
        isAnyOf(addVehicle.rejected, updateVehicle.rejected, deleteVehicle.rejected),
        (state, action) => {
          state.isSaving = false;
          state.isError = true;
          state.message = action.payload;
        },
      );
  },
});

export const { resetVehicleStatus } = VehicleSlice.actions;

export default VehicleSlice.reducer;