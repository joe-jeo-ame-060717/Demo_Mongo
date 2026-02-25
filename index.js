// import cac thu vien
const express = require("express");
require("dotenv").config();
const mongoose = require("mongoose");

// tao server
const server = express();
server.use(express.json());

mongoose
  .connect(`${process.env.URL}${process.env.DBNAME}`)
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

// Schema dung de  dinh nghia cau truc du lieu , validate du lieu , tranh du lieu ban
const studentSchema = new mongoose.Schema({
  name: { type: String, require: true },
  age: { type: Number, min: 0 },
  mark: { type: Number, min: 0, max: 10 },
  class: [String],
});

const memberSchema = new mongoose.Schema(
  {
    // require : bat buoc phai co  , unique la duy nhat
    username: { type: String, require: true, unique: true },
    email: { type: String, require: true, unique: true },
    password: { type: String, require: true },
    fullName: String,
    age: { type: Number, min: 0 },
    gender: { type: String, enum: ["male", "female", "other"] },
    phone: String,
    address: {
      city: String,
      district: String,
      street: String,
    },
    // default : tranh giu lieu null , enum : co dinh giu lieu co the co tranh giu lieu rac
    role: {
      type: String,
      enum: ["member", "admin", "staff"],
      default: "member",
    },
    status: {
      type: String,
      enum: ["active", "inactive", "banned"],
      default: "active",
    },
    // su dung giu lieu mang de mo rong
    bobbies: [String],
    // min max gioi han giu lieu so
    score: { type: Number, min: 0, max: 10 },
    isVerfied: { type: Boolean, default: false },
  },
  // tu sinh  createdAt updatedAt

  { timestamps: true },
);

// tao cac Model , model la cau noi giua code va MongoDB
const Student = mongoose.model("Student", studentSchema, "Student");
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
// 1. Update Get-/products : Get danh sach product tang dan theo price
// 2 . API POST-/products : insert product moi
// 3 .API GET (/users/name/:key) : search user co name contain key
// 4 .API PUT (/products/:id) Update product theo id
// 5 .API DELETE (/products/:id) : delete product theo id
// 6. Tao cacs API GET ,POST,PUT,DELETE cho cac collection con lai

//question 1 :
// server.get("/SortProduct", async (req, res) => {
//   const result = await Product.find().sort({ price: -1 });
//   res.status(200).json(result);
// });
server.get("/SortProduct", async (req, res) => {
  try {
    const result = await Product.find().sort({ price: -1 });
    res.status(200).json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
// test sort voi Student
server.get("/SortStudents", async (req, res) => {
  try {
    const result = await Student.find().sort({ age: 1 });
    res.status(200).json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// question 2
server.post("/product", async (req, res) => {
  try {
    // lay du lieu tu client o day la chung ta se cho 1 Product vao phan body de add vao
    const data = req.body;
    // tao Product moi theo Schema
    const product = new Product(data);
    // luu vao MongoDB
    await product.save();

    const result = await Product.find();
    // tra ve ket qua
    res.status(201).json({
      message: "Insert successfully",
      result,
    });
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
});
// question 3
server.get("/users/name/:key", async (req, res) => {
  try {
    // lay key tu prameter tren duong dan
    const key = req.params.key;
    // lay du lieu tra ve  regex : key la tim chuoi co chua key con option i la bo qua in hoa in thuong
    const result = await User.find({
      name: { $regex: key, $options: "i" },
    });
    // tra ve ket qua
    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});
// question 4 :
server.put("/products/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const data = req.body;
    // tra ve du lieu sau khi update
    const result = await Product.findByIdAndUpdate(id, data, { new: true });
    if (!result) {
      return res.status(400).json({ message: "Product not found" });
    }
    res.status(200).json(result);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});
// question 5 :
server.delete("/products/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const result = await Product.findByIdAndDelete(id);
    if (!result) {
      return res.status(404).json({
        message: "Product not found",
      });
    }
    res.status(200).json({
      message: "Delete product successfully",
      product: result,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

const PORT = process.env.PORT;
const HOST = process.env.HOST;
server.listen(PORT, HOST, () => {
  console.log(`serve is running at http://${HOST}:${PORT}`);
});
