const express = require("express");
require("dotenv").config();
const mongoose = require("mongoose");

const server = express();
server.use(express.json());

mongoose
  .connect(`${process.env.URL}/${process.env.DBNAME}`)
  .then(() => console.log("Connected to DB using mongoose"))
  .catch((err) => console.error("Connection failed:", err));

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, required: true, unique: true },
  password: String,
  address: {
    city: { type: String, required: true },
    street: String,
    country: String,
  },
  phone: String,
  createdAt: { type: Date, default: Date.now },
  role: { type: String, enum: ["customer", "admin"] },
});

const ratingSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: "User" },
  score: { type: Number, min: 0, max: 10 },
  comment: String,
  createdAt: { type: Date, default: Date.now },
});

const productSchema = new mongoose.Schema({
  name: String,
  description: String,
  price: { type: Number, min: 0 },
  stock: { type: Number, min: 0 },
  category: mongoose.Schema.Types.ObjectId,
  brand: String,
  tags: [String],
  ratings: [ratingSchema],
});

const User = mongoose.model("User", userSchema, "users");
const Product = mongoose.model("Product", productSchema, "products");

server.get("/", (req, res) => {
  res.status(200).send("hello may con vo");
});

server.get("/users", async (req, res) => {
  const result = await User.find();
  res.status(200).json(result);
});

const check = async (req, res, next) => {
  const key = req.body.email;
  const result = await User.findOne({ email: key });
  if (result) return res.status(400).json({ message: "email đã tồn tại" });
  next();
};

server.post("/users", check, async (req, res) => {
  const sv = req.body;
  const user = new User(sv);
  await user.save();
  res.status(201).json({ message: "add successfully", user });
});

server.get("/products", async (req, res) => {
  const result = await Product.find();
  res.status(200).json(result);
});

//pratice :
// 1 update API get danh sach sinh vien hien thi 1-male , 0 la female , khac o0 va 1 thi other
// 2 update API post insert sinh vien : them ham check input (them 1 middleware )
// 3 API get (/student/:mark): Search sinh vien theo mark
// 4 : API put (/student/:id): update sinh vien theo id
// 5 . API delete (/students/:id): delete sinh vien theo id
const converGender = (g) => {
  if (String(g) === "1") return "male";
  if (String(g) === "0") return "female";
  return "other";
};
server.get("/students", (req, res) => {
  const result = data.map((sv) => ({
    id: sv.id,
    name: sv.name,
    gender: converGender(sv.gender),
    address: sv.address,
  }));
  res.json(result);
});

server.put("/students/:id", (req, res) => {
  const id = req.params.id;
  const index = data.findIndex((sv) => sv.id == id);
  if (index === -1) {
    return res.status(404).json({ message: "student not found" });
  }
  // cap nhat thong tin sinh vien
  const updateStudent = { ...data[index], ...req.body };
  data[index] = updateStudent;
  res
    .status(200)
    .json({ message: "update  succesfully", student: updateStudent });
});

server.get("/students/:mark", (req, res) => {
  const mark = req.params.mark;
  const result = data.filter((sv) => sv.mark == mark);
  if (result.length > 0) {
    res.status(200).json(result); // tra ve danh sach sinh vien tim duoc
  } else {
    res.status(404).json({ message: "no student found with mark" });
  }
});

server.delete("/students/:id", (req, res) => {
  const id = req.params.id;
  const index = data.findIndex((sv) => sv.id === id);
  if (index === -1) {
    return res.status(404).json({ message: "student not found" });
  }
  //xoa sinh vien khoi mang
  const deletedStudent = data.splice(index, 1);
  res.status(200).json({
    message: "delete successfully",
    student: deletedStudent[0],
  });
});

const PORT = process.env.PORT;
const HOST = process.env.HOST;
server.listen(PORT, HOST, () => {
  console.log(`serve is running at http://${HOST}:${PORT}`);
});
