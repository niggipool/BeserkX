import express, { json } from "express";
import axios from "axios";
import dotenv from "dotenv";
import userModel from "./models/user.js";
import connectDB from "./config/db.js";

dotenv.config();

const app = express();
const port = 3000;

connectDB();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/signup", (req, res) => {
  const user = new userModel({
    username: "yassh",
    email: "y@gmail.com",
    password: "12345678",
  });
  user.save();
  res.send(user);
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
