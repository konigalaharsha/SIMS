const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    fullName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['admin', 'store_manager'], default: 'store_manager' },
    age: { type: Number },
    qualification: { type: String },
    profilePhoto: { type: String }, // Path to the photo
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', userSchema);
