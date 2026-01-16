import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "./models/User.js";
import Product from "./models/Product.js";
import orderRoutes from './routes/order.routes.js';
import categoryRoutes from "./routes/category.routes.js"; 

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

if (!process.env.MONGO_URI) {
  process.exit(1);
}

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected successfully"))
  .catch((err) => console.error(err));

// const manageAdmins = async () => {
//   try {
//     const adminEmail = 'admin1234@techsource.com';
//     const adminExists = await User.findOne({ email: adminEmail });
    
//     if (!adminExists) {
//       const admin = new User({
//         name: 'Frank Admin',
//         email: adminEmail,
//         password: 'SuperSecurePass2026!', 
//         role: 'admin'
//       });
//       await admin.save();
//       console.log('Default admin created');
//     }

//     await User.findOneAndUpdate(
//       { email: 'customer@shop.com', role: 'admin' },
//       { role: 'client' }
//     );
//   } catch (err) {
//     console.error('Admin management error:', err);
//   }
// };

// manageAdmins();

app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ message: "User already exists" });
    const newUser = new User({ name, email, password, role: "client" });
    const savedUser = await newUser.save();
    const fakeToken = `token_${savedUser._id}_${Date.now()}`;
    res.status(201).json({
      token: fakeToken,
      user: { _id: savedUser._id, name: savedUser.name, email: savedUser.email, role: savedUser.role }
    });
  } catch (err) {
    res.status(500).json({ message: "Registration failed" });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || user.password !== password) return res.status(400).json({ message: "Invalid credentials" });
    const fakeToken = `token_${user._id}_${Date.now()}`;
    res.json({
      token: fakeToken,
      user: { _id: user._id, name: user.name, email: user.email, role: user.role }
    });
  } catch (err) {
    res.status(500).json({ message: "Login failed" });
  }
});

app.get("/api/auth/me", (req, res) => { res.json(null); });

app.get("/api/products", async (req, res) => {
  try {
    const { category, search } = req.query;
    let filter = {};
    if (category && category !== 'Всі товари' && category !== 'all') filter.category = category;
    if (search) filter.title = { $regex: search, $options: 'i' };
    const products = await Product.find(filter).sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch products" });
  }
});

app.get("/api/products/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  } catch (err) {
    res.status(400).json({ message: "Invalid ID" });
  }
});

app.post("/api/products", async (req, res) => {
  try {
    const newProduct = new Product(req.body);
    const savedProduct = await newProduct.save();
    res.status(201).json(savedProduct);
  } catch (err) {
    res.status(400).json({ message: "Failed to create product" });
  }
});

app.put("/api/products/:id", async (req, res) => {
  try {
    const updatedProduct = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updatedProduct) return res.status(404).json({ message: "Product not found" });
    res.json(updatedProduct);
  } catch (err) {
    res.status(400).json({ message: "Update failed" });
  }
});

app.delete("/api/products/:id", async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: "Product deleted" });
  } catch (err) {
    res.status(500).json({ message: "Delete failed" });
  }
});

app.use("/api/categories", categoryRoutes);
app.use('/api/orders', orderRoutes);

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));