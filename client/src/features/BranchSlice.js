import { createSlice, createAsyncThunk, isAnyOf } from "@reduxjs/toolkit";
import api, { errorMessage } from "../services/api";

export const getBranches = createAsyncThunk(
  "branch/getBranches",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/branches");
      return response.data.branches;
    } catch (error) {
      return rejectWithValue(errorMessage(error, "Unable to load the branches"));
    }
  },
);

export const addBranch = createAsyncThunk(
  "branch/addBranch",
  async (bdata, { rejectWithValue }) => {
    try {
      const response = await api.post("/branches", bdata);
      return response.data;
    } catch (error) {
      return rejectWithValue(errorMessage(error, "Unable to add the branch"));
    }
  },
);

export const updateBranch = createAsyncThunk(
  "branch/updateBranch",
  async ({ id, ...bdata }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/branches/${id}`, bdata);
      return response.data;
    } catch (error) {
      return rejectWithValue(errorMessage(error, "Unable to update the branch"));
    }
  },
);

export const deleteBranch = createAsyncThunk(
  "branch/deleteBranch",
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/branches/${id}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(errorMessage(error, "Unable to delete the branch"));
    }
  },
);

const initialState = {
  branches: [],
  isLoading: false,
  isSaving: false,
  isSuccess: false,
  isError: false,
  message: "",
};

export const BranchSlice = createSlice({
  name: "branch",
  initialState,

  reducers: {
    resetBranchStatus: (state) => {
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
      .addCase(getBranches.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getBranches.fulfilled, (state, action) => {
        state.isLoading = false;
        state.branches = action.payload;
      })
      .addCase(getBranches.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })

      // DELETE removes the branch from the list
      .addCase(deleteBranch.fulfilled, (state, action) => {
        state.branches = state.branches.filter(
          (b) => b._id !== action.payload.branch._id,
        );
      })

      // ADD / UPDATE / DELETE share the same status handling
      .addMatcher(
        isAnyOf(addBranch.pending, updateBranch.pending, deleteBranch.pending),
        (state) => {
          state.isSaving = true;
          state.isError = false;
          state.isSuccess = false;
          state.message = "";
        },
      )
      .addMatcher(
        isAnyOf(addBranch.fulfilled, updateBranch.fulfilled, deleteBranch.fulfilled),
        (state, action) => {
          state.isSaving = false;
          state.isSuccess = true;
          state.message = action.payload.message;
        },
      )
      .addMatcher(
        isAnyOf(addBranch.rejected, updateBranch.rejected, deleteBranch.rejected),
        (state, action) => {
          state.isSaving = false;
          state.isError = true;
          state.message = action.payload;
        },
      );
  },
});

export const { resetBranchStatus } = BranchSlice.actions;

export default BranchSlice.reducer;