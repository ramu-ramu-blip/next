import mongoose from 'mongoose';

const invoiceSchema = mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User',
    },
    invoiceNumber: {
        type: Number,
        required: true,
    },
    date: {
        type: Date,
        default: Date.now,
    },
    customerName: {
        type: String,
        required: true,
    },
    customerPhone: {
        type: String,
        required: true,
    },
    products: [
        {
            name: String,
            price: Number,
            quantity: Number,
            total: Number,
        },
    ],
    subtotal: {
        type: Number,
        required: true,
    },
    discountPercentage: {
        type: Number,
        required: true,
    },
    discountAmount: {
        type: Number,
        required: true,
    },
    grandTotal: {
        type: Number,
        required: true,
    },
}, {
    timestamps: true,
});

const Invoice = mongoose.model('Invoice', invoiceSchema);

export default Invoice;
