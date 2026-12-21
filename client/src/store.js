import { configureStore } from '@reduxjs/toolkit';
import userReducer from './features/UserSlice';
import branchReducer from './features/BranchSlice';
import vehicleReducer from './features/VehicleSlice';
import rentalReducer from './features/RentalSlice';

export const store = configureStore({
    reducer: {
        user: userReducer,
        branch: branchReducer,
        vehicle: vehicleReducer,
        rental: rentalReducer,
    },
});