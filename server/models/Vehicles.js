import mongoose from 'mongoose';

const VehicleSchema = mongoose.Schema({
    name: { type: String, required: true, trim: true },
    type: { type: String, enum: ["car", "bike"], required: true },
    dailyRate: { type: Number, required: true, min: 1 },
    isAvailable: { type: Boolean, default: true },   // false = maintenance
    addedDate: { type: Date, default: Date.now },
    branchId: { type: mongoose.Schema.Types.ObjectId, ref: "Branches", required: true },
    imageUrl: { type: String, default: "" },
    description: { type: String, default: "" },
    category: { type: String, default: "Economy" },
    seats: { type: Number, default: 5, min: 1 },
    transmission: { type: String, default: "Automatic" },
});

const VehicleModel = mongoose.model("Vehicles", VehicleSchema, "Vehicles");
export default VehicleModel;