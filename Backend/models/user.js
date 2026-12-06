import mongoose from "mongoose";
import bcrypt from "bcryptjs";

// Schema
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    username: { type: String, lowercase: true, trim: true, match: /^[a-z0-9_]{3,24}$/ },
    bio: { type: String, maxlength: 280, default: "" },
    profileVisibility: { type: String, enum: ["public", "private"], default: "public" },
    shareWorkouts: { type: Boolean, default: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, "Please use a valid email"],
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
    },
    profilePic: {
      type: String,
    },
    weight: Number,
    height: Number,
    age: Number,

    sex: {
      type: String,
      enum: ["male", "female"],
      default: null,
    },

    activityLevel: {
      type: String,
      enum: ["light", "moderate", "active", "very_active"],
    },

    goal: {
      type: String,
      enum: ["cut", "maintain", "bulk"],
    },
    bodyProfileCompleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

userSchema.index({ username: 1 }, { unique: true, partialFilterExpression: { username: { $type: "string" } } });

userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.__v;
  delete obj.createdAt;
  delete obj.updatedAt;
  return obj;
};

// Model
const User = mongoose.model("User", userSchema);

export default User;
