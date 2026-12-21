import { createSlice, createAsyncThunk, isAnyOf } from "@reduxjs/toolkit";
import api, { errorMessage } from "../services/api";

// customer: make a booking
export const createRental = createAsyncThunk(
  "rental/createRental",
  async (rdata, { rejectWithValue }) => {
    try {
      const response = await api.post("/rentals", rdata);
      return response.data;
    } catch (error) {
      return rejectWithValue(errorMessage(error, "Unable to create the booking"));
    }
  },
);

// customer: my bookings
export const getMyRentals = createAsyncThunk(
  "rental/getMyRentals",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/rentals/mine");
      return response.data.rentals;
    } catch (error) {
      return rejectWithValue(errorMessage(error, "Unable to load your bookings"));
    }
  },
);

// one booking
export const getRental = createAsyncThunk(
  "rental/getRental",
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.get(`/rentals/${id}`);
      return response.data.rental;
    } catch (error) {
      return rejectWithValue(errorMessage(error, "Unable to load the booking"));
    }
  },
);

// customer: cancel a booking
export const cancelRental = createAsyncThunk(
  "rental/cancelRental",
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.patch(`/rentals/${id}/cancel`);
      return response.data;
    } catch (error) {
      return rejectWithValue(errorMessage(error, "Unable to cancel the booking"));
    }
  },
);

// admin: all bookings
export const getAllRentals = createAsyncThunk(
  "rental/getAllRentals",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/rentals");
      return response.data.rentals;
    } catch (error) {
      return rejectWithValue(errorMessage(error, "Unable to load the rentals"));
    }
  },
);

// admin: mark a rental as returned (the server calculates the late fee)
export const returnRental = createAsyncThunk(
  "rental/returnRental",
  async ({ id, returnedDate }, { rejectWithValue }) => {
    try {
      const response = await api.patch(`/rentals/${id}/return`, { returnedDate });
      return response.data;
    } catch (error) {
      return rejectWithValue(errorMessage(error, "Unable to return the rental"));
    }
  },
);

// admin: dashboard numbers
export const getStats = createAsyncThunk(
  "rental/getStats",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/stats");
      return response.data;
    } catch (error) {
      return rejectWithValue(errorMessage(error, "Unable to load the dashboard"));
    }
  },
);

const initialState = {
  rentals: [],
  rental: {},      // the last booking made, or the one being viewed
  stats: {},       // admin dashboard
  isLoading: false,
  isSaving: false,
  isSuccess: false,
  isError: false,
  message: "",
};

export const RentalSlice = createSlice({
  name: "rental",
  initialState,

  reducers: {
    resetRentalStatus: (state) => {
      state.isLoading = false;
      state.isSaving = false;
      state.isSuccess = false;
      state.isError = false;
      state.message = "";
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(getMyRentals.fulfilled, (state, action) => {
        state.isLoading = false;
        state.rentals = action.payload;
      })
      .addCase(getAllRentals.fulfilled, (state, action) => {
        state.isLoading = false;
        state.rentals = action.payload;
      })
      .addCase(getRental.fulfilled, (state, action) => {
        state.isLoading = false;
        state.rental = action.payload;
      })
      .addCase(getStats.fulfilled, (state, action) => {
        state.isLoading = false;
        state.stats = action.payload;
      })
      .addCase(createRental.fulfilled, (state, action) => {
        state.rental = action.payload.rental;
      })
      .addCase(cancelRental.fulfilled, (state, action) => {
        const r = state.rentals.find((x) => x._id === action.payload.rental._id);
        if (r) r.isCancelled = true;
      })
      .addCase(returnRental.fulfilled, (state, action) => {
        const r = state.rentals.find((x) => x._id === action.payload.rental._id);
        if (r) {
          r.isReturned = true;
          r.returnedDate = action.payload.rental.returnedDate;
          r.lateDays = action.payload.rental.lateDays;
          r.lateFee = action.payload.rental.lateFee;
        }
      })

      // loading status of the read operations
      .addMatcher(
        isAnyOf(getMyRentals.pending, getAllRentals.pending, getRental.pending, getStats.pending),
        (state) => {
          state.isLoading = true;
          state.isError = false;
        },
      )
      .addMatcher(
        isAnyOf(getMyRentals.rejected, getAllRentals.rejected, getRental.rejected, getStats.rejected),
        (state, action) => {
          state.isLoading = false;
          state.isError = true;
          state.message = action.payload;
        },
      )

      // saving status of the write operations
      .addMatcher(
        isAnyOf(createRental.pending, cancelRental.pending, returnRental.pending),
        (state) => {
          state.isSaving = true;
          state.isError = false;
          state.isSuccess = false;
          state.message = "";
        },
      )
      .addMatcher(
        isAnyOf(createRental.fulfilled, cancelRental.fulfilled, returnRental.fulfilled),
        (state, action) => {
          state.isSaving = false;
          state.isSuccess = true;
          state.message = action.payload.message;
        },
      )
      .addMatcher(
        isAnyOf(createRental.rejected, cancelRental.rejected, returnRental.rejected),
        (state, action) => {
          state.isSaving = false;
          state.isError = true;
          state.message = action.payload;
        },
      );
  },
});

export const { resetRentalStatus } = RentalSlice.actions;

export default RentalSlice.reducer;