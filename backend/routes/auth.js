const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const User = require('../models/User');
const { auth, adminOnly } = require('../middleware/auth');

// Multer config for PNG only
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const fileFilter = (req, file, cb) => {
    if (file.mimetype === 'image/png') {
        cb(null, true);
    } else {
        cb(new Error('Only PNG images are allowed'), false);
    }
};

const upload = multer({ storage, fileFilter });

// @route   POST api/auth/login
// @desc    Authenticate user & get token (MOCK)
router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    
    // Mock validation
    if (email === 'admin@sims.com' && password === 'admin123') {
        const payload = { user: { id: 'mock-admin-id', role: 'admin' } };
        jwt.sign(payload, process.env.JWT_SECRET || 'secret', { expiresIn: 360000 }, (err, token) => {
            if (err) throw err;
            res.json({ 
                token, 
                user: { 
                    id: 'mock-admin-id', 
                    fullName: 'System Admin', 
                    email, 
                    role: 'admin',
                    phone: '+1 (555) 012-3456',
                    address: '123 Tech Avenue, Silicon Valley, CA',
                    joinedDate: 'January 15, 2024',
                    profilePhoto: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=200&h=200'
                } 
            });
        });
    } else {
        res.status(400).json({ msg: 'Invalid Credentials' });
    }
});

// @route   POST api/auth/register-manager
// @desc    Register a Store Manager (Admin only) - MOCK
router.post('/register-manager', [auth, adminOnly, upload.single('profilePhoto')], async (req, res) => {
    // In mock mode, we just return success
    res.json({ msg: 'Store Manager created successfully (Mock Mode)' });
});

module.exports = router;
