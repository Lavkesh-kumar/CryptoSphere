import mongoose from "mongoose";

const UserSchema = new mongoose.Schema({
  first_name: { type: String, required: true },
  last_name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  credits: { type: Number, required: true },
  stocks: { type: Array, required: true },
});

const User = mongoose.model("User", UserSchema);
export default User;
