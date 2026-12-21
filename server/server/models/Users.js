import mongoose from "mongoose";

const UserSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,     // no two accounts with the same email
    lowercase: true,
    trim: true,
  },
  uname: {
    type: String,
    required: true,
    trim: true,
  },
  phone: {
    type: String,
    required: true,
    trim: true,
  },
  password: {
    type: String,
    required: true,
  },
  // set by the server only, never taken from the request
  role: {
    type: String,
    enum: ["customer", "admin"],
    default: "customer",
  },
});

const UserModel = mongoose.model("users", UserSchema, "UserTb");

export default UserModel;