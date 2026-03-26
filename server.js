const express = require("express");
const mongoose = require("mongoose");

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));

mongoose.connect("mongodb://127.0.0.1:27017/sans_refurb_store", {
    serverSelectionTimeoutMS: 5000
})
    .then(() => console.log("Connected to MongoDB"))
    .catch((err) => console.error("MongoDB connection error:", err.message));

const productSchema = new mongoose.Schema({
    name: { type: String, required: true },
    price: { type: Number, required: true },
    originalPrice: { type: Number, required: true },
    condition: { type: String, required: true },
    grade: { type: String, required: true },
    stock: { type: Number, required: true },
    warranty: { type: String, required: true },
    description: { type: String, required: true },
    image: { type: String, required: true }
});

const orderSchema = new mongoose.Schema({
    productId: { type: String, required: true },
    productName: { type: String, required: true },
    total: { type: Number, required: true },
    paymentStatus: { type: String, required: true },
    date: { type: String, required: true }
});

const Product = mongoose.model("Product", productSchema);
const Order = mongoose.model("Order", orderSchema);

async function seedProducts() {
    try {
        const count = await Product.countDocuments();

        if (count === 0) {
            await Product.insertMany([
                {
                    name: "M1 MacBook Pro (2020) 16-inch",
                    price: 799,
                    originalPrice: 1199,
                    condition: "Excellent",
                    grade: "A",
                    stock: 5,
                    warranty: "6 months",
                    description: "A budget-friendly refurbished MacBook that is still very capable in 2026.",
                    image: "https://cdn.idealo.com/folder/Product/201636/3/201636377/s1_produktbild_mittelgross/apple-macbook-pro-14-2021-m1-pro-8-core-silber-mkgr3d-a.jpg"
                },
                {
                    name: "S24 Ultra (Titanium Grey)",
                    price: 599,
                    originalPrice: 1199,
                    condition: "Very good",
                    grade: "B",
                    stock: 3,
                    warranty: "12 months + 1 year (If purchased before April 30)",
                    description: "Refurbished Galaxy S24 Ultra with strong performance, great camera, and smooth display.",
                    image: "https://files.refurbed.com/ii/samsung-galaxy-s24-ultra-1705563165.jpg?t=fitdesign&h=600&w=800&t=convert&f=webp"
                },
                {
                    name: "iPhone 13 (Midnight)",
                    price: 479,
                    originalPrice: 899,
                    condition: "Excellent",
                    grade: "A",
                    stock: 6,
                    warranty: "12 months",
                    description: "Refurbished iPhone 13 with smooth performance, great camera, and reliable battery life.",
                    image: "images/iphone.jpg"
                },
                {
                    name: "MacBook Air M1 (Space Grey)",
                    price: 699,
                    originalPrice: 1099,
                    condition: "Very good",
                    grade: "B+",
                    stock: 4,
                    warranty: "6 months",
                    description: "Refurbished MacBook Air with M1 chip, lightweight design, and excellent battery life.",
                    image: "images/macbookairm1.jpg"
                },
                {
                    name: "Sony WH-1000XM5 (Black)",
                    price: 229,
                    originalPrice: 399,
                    condition: "Excellent",
                    grade: "A",
                    stock: 7,
                    warranty: "6 months",
                    description: "Refurbished Sony WH-1000XM5 with industry-leading noise cancellation and premium sound.",
                    image: "images/sony.jpg"
                },
                {
                    name: "Dell XPS 13 (Silver)",
                    price: 629,
                    originalPrice: 999,
                    condition: "Good",
                    grade: "B",
                    stock: 3,
                    warranty: "6 months",
                    description: "Refurbished Dell XPS 13 with compact design and solid performance for everyday use.",
                    image: "images/dell.jpg"
                },
                {
                    name: "PlayStation 5 (Standard Edition)",
                    price: 399,
                    originalPrice: 549,
                    condition: "Very good",
                    grade: "B+",
                    stock: 2,
                    warranty: "6 months",
                    description: "Refurbished PS5 console with powerful gaming performance and smooth gameplay experience.",
                    image: "images/ps5standard.jpg"
                }
            ]);

            console.log("Default products added to MongoDB");
        }
    } catch (error) {
        console.error("Seed error:", error.message);
    }
}

app.get("/api/products", async (req, res) => {
    try {
        const search = req.query.search;

        let products;
        if (search) {
            products = await Product.find({
                name: { $regex: search, $options: "i" }
            });
        } else {
            products = await Product.find();
        }

        res.json(products);
    } catch (error) {
        console.error("Products error:", error.message);
        res.status(500).json({ message: "Error loading products" });
    }
});

app.get("/api/products/:id", async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        res.json(product);
    } catch (error) {
        console.error("Single product error:", error.message);
        res.status(500).json({ message: "Error loading product" });
    }
});

app.post("/api/products", async (req, res) => {
    try {
        const {
            name,
            price,
            originalPrice,
            condition,
            grade,
            stock,
            warranty,
            description,
            image
        } = req.body;

        if (!name || !price || !originalPrice || !condition || !grade || !stock || !warranty || !description) {
            return res.status(400).json({ message: "Please fill all required fields" });
        }

        const newProduct = new Product({
            name,
            price: Number(price),
            originalPrice: Number(originalPrice),
            condition,
            grade,
            stock: Number(stock),
            warranty,
            description,
            image: image || "https://via.placeholder.com/200?text=Product"
        });

        await newProduct.save();

        res.json({ message: "Product added successfully", product: newProduct });
    } catch (error) {
        console.error("Add product error:", error.message);
        res.status(500).json({ message: "Error adding product" });
    }
});

app.get("/api/orders", async (req, res) => {
    try {
        const orders = await Order.find();
        res.json(orders);
    } catch (error) {
        console.error("Orders error:", error.message);
        res.status(500).json({ message: "Error loading orders" });
    }
});

app.post("/api/orders", async (req, res) => {
    try {
        const { productId } = req.body;
        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        const newOrder = new Order({
            productId: product._id.toString(),
            productName: product.name,
            total: product.price,
            paymentStatus: "Paid via PayPal Sandbox",
            date: new Date().toLocaleString()
        });

        await newOrder.save();

        res.json({ message: "Order placed successfully", order: newOrder });
    } catch (error) {
        console.error("Order error:", error.message);
        res.status(500).json({ message: "Error placing order" });
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});

mongoose.connection.once("open", async () => {
    await seedProducts();
});