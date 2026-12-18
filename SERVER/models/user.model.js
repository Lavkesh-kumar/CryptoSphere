import mongoose from "mongoose";

const UserSchema = new mongoose.Schema({
  first_name: { type: String, required: true },
  last_name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  credits: { type: Number, required: true },
  stocks: { type: Array, required: true },
  // Tokens with iat(time when jwt issued) older than this timestamp are considered logged out.
  // Null/absent on pre-existing users means all their tokens remain valid.
  tokenValidAfter: { type: Date, default: null },
});

const User = mongoose.model("User", UserSchema);
export default User;
