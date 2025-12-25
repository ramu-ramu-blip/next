import Invoice from '../models/Invoice.js';

// @desc    Get all invoices for a user
// @route   GET /api/invoices
export const getInvoices = async (req, res) => {
    const invoices = await Invoice.find({ userId: req.user._id }).sort('-createdAt');
    res.json(invoices);
};

// @desc    Create an invoice
// @route   POST /api/invoices
export const createInvoice = async (req, res) => {
    const {
        invoiceNumber,
        customerName,
        customerPhone,
        products,
        subtotal,
        discountPercentage,
        discountAmount,
        grandTotal,
    } = req.body;

    const invoice = new Invoice({
        userId: req.user._id,
        invoiceNumber,
        customerName,
        customerPhone,
        products,
        subtotal,
        discountPercentage,
        discountAmount,
        grandTotal,
    });

    const createdInvoice = await invoice.save();
    res.status(201).json(createdInvoice);
};
