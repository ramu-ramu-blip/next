import Product from '../models/Product.js';

// @desc    Get all products for a user
// @route   GET /api/products
export const getProducts = async (req, res) => {
    const products = await Product.find({ userId: req.user._id });
    res.json(products);
};

// @desc    Create a product
// @route   POST /api/products
export const createProduct = async (req, res) => {
    const { name, price, stock, category, shopType, customFields } = req.body;

    const product = new Product({
        userId: req.user._id,
        name,
        price,
        stock,
        category,
        shopType,
        customFields,
    });

    const createdProduct = await product.save();
    res.status(201).json(createdProduct);
};

// @desc    Update a product
// @route   PUT /api/products/:id
export const updateProduct = async (req, res) => {
    const { name, price, stock, category, customFields } = req.body;

    const product = await Product.findById(req.params.id);

    if (product) {
        if (product.userId.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        product.name = name || product.name;
        product.price = price !== undefined ? price : product.price;
        product.stock = stock !== undefined ? stock : product.stock;
        product.category = category || product.category;
        product.customFields = customFields || product.customFields;

        const updatedProduct = await product.save();
        res.json(updatedProduct);
    } else {
        res.status(404).json({ message: 'Product not found' });
    }
};

// @desc    Delete a product
// @route   DELETE /api/products/:id
export const deleteProduct = async (req, res) => {
    const product = await Product.findById(req.params.id);

    if (product) {
        if (product.userId.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        await Product.deleteOne({ _id: product._id });
        res.json({ message: 'Product removed' });
    } else {
        res.status(404).json({ message: 'Product not found' });
    }
};
