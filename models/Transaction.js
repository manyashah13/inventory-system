const mongoose = require('mongoose');

const TransactionSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  type: {
    type: String,
    enum: ['Stock In', 'Stock Out'],
    required: true
  },
  quantity: {
    type: Number,
    required: true
  },
  price: {
    type: Number,
    required: true,
    default: 0
  },
  totalAmount: {
    type: Number,
    required: true,
    default: 0
  },
  invoiceNumber: {
    type: String,
    unique: true,
    sparse: true
  },
  date: {
    type: Date,
    required: true
  },
  performedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Calculate totalAmount before saving if not provided
TransactionSchema.pre('save', function(next) {
  if (this.type === 'Stock Out' && !this.totalAmount) {
    this.totalAmount = this.quantity * this.price;
  }
  next();
});

module.exports = mongoose.model('Transaction', TransactionSchema);