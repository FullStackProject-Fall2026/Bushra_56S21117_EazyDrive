import mongoose from 'mongoose';

const RentalSchema = mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "users", required: true },
    vehicleId: { type: mongoose.Schema.Types.ObjectId, ref: "Vehicles", required: true },
    pickupBranchId: { type: mongoose.Schema.Types.ObjectId, ref: "Branches", required: true },
    dropoffBranchId: { type: mongoose.Schema.Types.ObjectId, ref: "Branches", required: true },
    customerName: { type: String, required: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    totalDays: { type: Number, required: true, min: 1 },
    paymentMethod: { type: String, enum: ["cash", "card"], required: true },
    hasInsurance: { type: Boolean, default: false },
    totalCost: { type: Number, required: true, min: 0 },
    isReturned: { type: Boolean, default: false },
    returnedDate: { type: Date, default: null },
    lateDays: { type: Number, default: 0 },
    lateFee: { type: Number, default: 0 },
    isCancelled: { type: Boolean, default: false },
}, { timestamps: true });

const RentalModel = mongoose.model("Rentals", RentalSchema, "Rentals");
export default RentalModel;