const express = require('express');
const router = express.Router();
const { auth, adminOnly } = require('../middleware/auth');

// In-memory mock data
let products = [
    { _id: 'mock_p1_long_string_for_id', name: 'iPhone 15 Pro', category: 'Electronics', price: 999, stock: 45, status: 'Active', createdAt: new Date() },
    { _id: 'mock_p2_long_string_for_id', name: 'Ergonomic Desk', category: 'Furniture', price: 299, stock: 8, status: 'Low Stock', createdAt: new Date() },
    { _id: 'mock_p3_long_string_for_id', name: 'Wireless Mouse', category: 'Accessories', price: 49, stock: 0, status: 'Out of Stock', createdAt: new Date() }
];

// @route   GET api/products/stats
// @desc    Get product stats (MOCK)
router.get('/stats', auth, async (req, res) => {
    const totalProducts = products.length;
    const availableStock = products.reduce((acc, p) => acc + p.stock, 0);
    const lowStock = products.filter(p => p.status === 'Low Stock').length;
    const outOfStock = products.filter(p => p.status === 'Out of Stock').length;
    
    // Category distribution
    const categories = {};
    products.forEach(p => {
        categories[p.category] = (categories[p.category] || 0) + 1;
    });

    res.json({
        totalProducts,
        availableStock,
        lowStock,
        outOfStock,
        categoryDistribution: categories,
        recentActivities: products.slice(0, 5).map(p => ({
            activity: `Added/Updated "${p.name}"`,
            user: 'System',
            status: 'Completed',
            time: 'Recently'
        }))
    });
});

// @route   GET api/products
// @desc    Get all products (MOCK)
router.get('/', auth, async (req, res) => {
    res.json(products);
});

// @route   POST api/products
// @desc    Create a product (Admin only) - MOCK
router.post('/', [auth, adminOnly], async (req, res) => {
    const { name, category, price, stock } = req.body;
    let status = 'Active';
    if (stock === 0) status = 'Out of Stock';
    else if (stock < 10) status = 'Low Stock';

    const newProduct = {
        _id: 'mock_' + Date.now(),
        name, category, price: parseFloat(price), stock: parseInt(stock), status,
        createdAt: new Date()
    };
    products.unshift(newProduct);
    res.json(newProduct);
});

// @route   PUT api/products/:id
// @desc    Update product stock or details (Admin only) - MOCK
router.put('/:id', [auth, adminOnly], async (req, res) => {
    const { name, category, price, stock } = req.body;
    let productIndex = products.findIndex(p => p._id === req.params.id);
    if (productIndex === -1) return res.status(404).json({ msg: 'Product not found' });

    if (name) products[productIndex].name = name;
    if (category) products[productIndex].category = category;
    if (price) products[productIndex].price = parseFloat(price);
    if (stock !== undefined) {
        const s = parseInt(stock);
        products[productIndex].stock = s;
        if (s === 0) products[productIndex].status = 'Out of Stock';
        else if (s < 10) products[productIndex].status = 'Low Stock';
        else products[productIndex].status = 'Active';
    }

    res.json(products[productIndex]);
});

// @route   DELETE api/products/:id
// @desc    Delete a product (Admin only) - MOCK
router.delete('/:id', [auth, adminOnly], async (req, res) => {
    products = products.filter(p => p._id !== req.params.id);
    res.json({ msg: 'Product removed' });
});

module.exports = router;


module.exports = router;
