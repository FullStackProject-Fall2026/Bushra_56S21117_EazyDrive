import mongoose from 'mongoose';

const BranchSchema = mongoose.Schema({
    name: { type: String, required: true, unique: true, trim: true },
    address: { type: String, required: true, trim: true },
    latitude: { type: Number, required: true, min: -90, max: 90 },
    longitude: { type: Number, required: true, min: -180, max: 180 },
    isActive: { type: Boolean, default: true },
    openedDate: { type: Date, required: true },
});

const BranchModel = mongoose.model("Branches", BranchSchema, "Branches");
export default BranchModel;