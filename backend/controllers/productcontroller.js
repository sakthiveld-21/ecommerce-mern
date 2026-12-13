
const Product = require("../models/product");
const cloudinary = require("../config/cloudinary");
const { Readable } = require("stream");

// Upload image to Cloudinary
const uploadToCloudinary = (buffer) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "shopEase-products",
        resource_type: "image"
      },
      (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve(result.secure_url);
        }
      }
    );

    Readable.from(buffer).pipe(uploadStream);
  });
};

// Get all products
const getProducts = async (req, res) => {
  const { search, category, sort, featured } = req.query;
  const filter = {};

  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } }
    ];
  }

  if (category && category !== "All") {
    filter.category = category;
  }

  if (featured === "true") {
    filter.featured = true;
  }

  let query = Product.find(filter);

  if (sort === "price-low") {
    query = query.sort({ price: 1 });
  } else if (sort === "price-high") {
    query = query.sort({ price: -1 });
  } else {
    query = query.sort({ createdAt: -1 });
  }

  const products = await query;
  res.json(products);
};

// Get one product
const getProductById = async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    return res.status(404).json({
      message: "Product not found."
    });
  }

  res.json(product);
};

// Add product
const createProduct = async (req, res) => {
  const {
    name,
    description,
    price,
    image,
    category,
    stock,
    featured
  } = req.body;

  if (!name || !description || price === undefined || !category) {
    return res.status(400).json({
      message: "Please provide all required product details."
    });
  }

  let imageUrl = image || "";

  if (req.file) {
    imageUrl = await uploadToCloudinary(req.file.buffer);
  }

  const product = await Product.create({
    name,
    description,
    price: Number(price),
    image: imageUrl,
    category,
    stock: Number(stock || 0),
    featured: featured === true || featured === "true"
  });

  res.status(201).json({
    message: "Product created successfully.",
    product
  });
};

// Update product
const updateProduct = async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    return res.status(404).json({
      message: "Product not found."
    });
  }

  const allowedFields = [
    "name",
    "description",
    "price",
    "image",
    "category",
    "stock",
    "featured"
  ];

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      product[field] =
        field === "featured"
          ? req.body[field] === true || req.body[field] === "true"
          : req.body[field];
    }
  });

  if (req.file) {
    product.image = await uploadToCloudinary(req.file.buffer);
  }

  const updatedProduct = await product.save();

  res.json({
    message: "Product updated successfully.",
    product: updatedProduct
  });
};

// Delete product
const deleteProduct = async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    return res.status(404).json({
      message: "Product not found."
    });
  }

  await product.deleteOne();

  res.json({
    message: "Product deleted successfully."
  });
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
};
