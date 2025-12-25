import { useState, useEffect } from 'react'
import { Plus, Trash2, Download } from 'lucide-react'
import toast from 'react-hot-toast'
import jsPDF from 'jspdf'
import 'jspdf-autotable'
import { api } from '../api'

function Billing() {
    const [products, setProducts] = useState([])
    const [selectedProducts, setSelectedProducts] = useState([])
    const [customerName, setCustomerName] = useState('')
    const [customerPhone, setCustomerPhone] = useState('')
    const [discount, setDiscount] = useState(0)
    const [searchTerm, setSearchTerm] = useState('')

    useEffect(() => {
        fetchProducts()
    }, [])

    const fetchProducts = async () => {
        try {
            const data = await api.getProducts()
            setProducts(data)
        } catch (error) {
            toast.error('Failed to fetch products')
        }
    }

    const addProductToBill = (product) => {
        const existing = selectedProducts.find(p => p.id === product.id)
        if (existing) {
            setSelectedProducts(selectedProducts.map(p =>
                p.id === product.id ? { ...p, quantity: p.quantity + 1 } : p
            ))
        } else {
            setSelectedProducts([...selectedProducts, { ...product, quantity: 1 }])
        }
        setSearchTerm('')
    }

    const updateQuantity = (productId, quantity) => {
        if (quantity <= 0) {
            removeProduct(productId)
            return
        }
        setSelectedProducts(selectedProducts.map(p =>
            p.id === productId ? { ...p, quantity: parseInt(quantity) } : p
        ))
    }

    const removeProduct = (productId) => {
        setSelectedProducts(selectedProducts.filter(p => p.id !== productId))
    }

    const calculateSubtotal = () => {
        return selectedProducts.reduce((sum, p) => sum + (p.price * p.quantity), 0)
    }

    const calculateDiscount = () => {
        return (calculateSubtotal() * discount) / 100
    }

    const calculateTotal = () => {
        return calculateSubtotal() - calculateDiscount()
    }

    const generatePDF = () => {
        if (!customerName || !customerPhone) {
            toast.error('Please enter customer details')
            return
        }

        if (selectedProducts.length === 0) {
            toast.error('Please add products to the bill')
            return
        }

        const user = JSON.parse(localStorage.getItem('user') || '{}')
        const doc = new jsPDF()

        // Header
        doc.setFontSize(20)
        doc.text(user.shopName || 'Retail Shop', 105, 20, { align: 'center' })
        doc.setFontSize(10)
        doc.text(`Email: ${user.email}`, 105, 28, { align: 'center' })
        doc.text(`Phone: ${user.phoneNumber}`, 105, 34, { align: 'center' })

        // Invoice details
        doc.setFontSize(12)
        doc.text(`Invoice #${Date.now()}`, 14, 50)
        doc.text(`Date: ${new Date().toLocaleDateString()}`, 14, 56)

        doc.text(`Customer: ${customerName}`, 14, 66)
        doc.text(`Phone: ${customerPhone}`, 14, 72)

        // Products table
        const tableData = selectedProducts.map(p => [
            p.name,
            p.quantity,
            `₹${Number(p.price).toFixed(2)}`,
            `₹${(Number(p.price) * p.quantity).toFixed(2)}`
        ])

        doc.autoTable({
            startY: 80,
            head: [['Product', 'Qty', 'Price', 'Total']],
            body: tableData,
            theme: 'grid',
            headStyles: { fillColor: [14, 165, 233] }
        })

        // Totals
        const finalY = doc.lastAutoTable.finalY + 10
        doc.text(`Subtotal: ₹${calculateSubtotal().toFixed(2)}`, 140, finalY)
        doc.text(`Discount (${discount}%): -₹${calculateDiscount().toFixed(2)}`, 140, finalY + 6)
        doc.setFontSize(14)
        doc.text(`Grand Total: ₹${calculateTotal().toFixed(2)}`, 140, finalY + 14)

        // Save invoice
        const invoiceData = {
            invoiceNumber: Date.now(),
            customerName,
            customerPhone,
            products: selectedProducts.map(p => ({
                name: p.name,
                price: Number(p.price),
                quantity: p.quantity,
                total: Number(p.price) * p.quantity
            })),
            subtotal: calculateSubtotal(),
            discountPercentage: discount,
            discountAmount: calculateDiscount(),
            grandTotal: calculateTotal()
        }

        api.createInvoice(invoiceData)
            .then(() => {
                // Download PDF
                doc.save(`invoice-${invoiceData.invoiceNumber}.pdf`)
                toast.success('Invoice generated successfully!')

                // Reset form
                setSelectedProducts([])
                setCustomerName('')
                setCustomerPhone('')
                setDiscount(0)
            })
            .catch(() => {
                toast.error('Failed to save invoice to server')
            })
    }

    const filteredProducts = products.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-8">Create Bill</h1>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left: Product Selection */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="card">
                        <h2 className="text-xl font-bold text-gray-900 mb-4">Customer Details</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="label">Customer Name</label>
                                <input
                                    type="text"
                                    value={customerName}
                                    onChange={(e) => setCustomerName(e.target.value)}
                                    className="input-field"
                                    placeholder="John Doe"
                                />
                            </div>
                            <div>
                                <label className="label">Phone Number</label>
                                <input
                                    type="tel"
                                    value={customerPhone}
                                    onChange={(e) => setCustomerPhone(e.target.value)}
                                    className="input-field"
                                    placeholder="1234567890"
                                    maxLength="10"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="card">
                        <h2 className="text-xl font-bold text-gray-900 mb-4">Add Products</h2>
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="input-field mb-4"
                            placeholder="Search products..."
                        />

                        {searchTerm && (
                            <div className="max-h-60 overflow-y-auto border border-gray-200 rounded-lg">
                                {filteredProducts.length === 0 ? (
                                    <p className="p-4 text-gray-600 text-center">No products found</p>
                                ) : (
                                    filteredProducts.map(product => (
                                        <button
                                            key={product.id}
                                            onClick={() => addProductToBill(product)}
                                            className="w-full p-3 hover:bg-gray-50 border-b border-gray-100 text-left flex justify-between items-center"
                                        >
                                            <div>
                                                <p className="font-medium text-gray-900">{product.name}</p>
                                                <p className="text-sm text-gray-600">Stock: {product.stock}</p>
                                            </div>
                                            <p className="font-bold text-primary-600">₹{product.price}</p>
                                        </button>
                                    ))
                                )}
                            </div>
                        )}
                    </div>

                    <div className="card">
                        <h2 className="text-xl font-bold text-gray-900 mb-4">Selected Products</h2>
                        {selectedProducts.length === 0 ? (
                            <p className="text-gray-600 text-center py-8">No products added yet</p>
                        ) : (
                            <div className="space-y-3">
                                {selectedProducts.map(product => (
                                    <div key={product.id} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
                                        <div className="flex-1">
                                            <p className="font-medium text-gray-900">{product.name}</p>
                                            <p className="text-sm text-gray-600">₹{product.price} each</p>
                                        </div>
                                        <input
                                            type="number"
                                            value={product.quantity}
                                            onChange={(e) => updateQuantity(product.id, e.target.value)}
                                            className="w-20 px-3 py-2 border border-gray-300 rounded-lg"
                                            min="1"
                                        />
                                        <p className="font-bold text-gray-900 w-24 text-right">
                                            ₹{(Number(product.price) * product.quantity).toFixed(2)}
                                        </p>
                                        <button
                                            onClick={() => removeProduct(product.id)}
                                            className="text-red-600 hover:text-red-700"
                                        >
                                            <Trash2 className="w-5 h-5" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Right: Bill Summary */}
                <div className="lg:col-span-1">
                    <div className="card sticky top-4">
                        <h2 className="text-xl font-bold text-gray-900 mb-4">Bill Summary</h2>

                        <div className="space-y-3 mb-6">
                            <div className="flex justify-between text-gray-700">
                                <span>Subtotal:</span>
                                <span className="font-medium">₹{calculateSubtotal().toFixed(2)}</span>
                            </div>

                            <div>
                                <label className="label">Discount (%)</label>
                                <input
                                    type="number"
                                    value={discount}
                                    onChange={(e) => setDiscount(Math.max(0, Math.min(100, parseFloat(e.target.value) || 0)))}
                                    className="input-field"
                                    min="0"
                                    max="100"
                                />
                            </div>

                            <div className="flex justify-between text-gray-700">
                                <span>Discount:</span>
                                <span className="font-medium text-red-600">-₹{calculateDiscount().toFixed(2)}</span>
                            </div>

                            <div className="pt-3 border-t border-gray-200">
                                <div className="flex justify-between text-lg font-bold text-gray-900">
                                    <span>Grand Total:</span>
                                    <span className="text-primary-600">₹{calculateTotal().toFixed(2)}</span>
                                </div>
                            </div>
                        </div>

                        <button
                            onClick={generatePDF}
                            className="btn-primary w-full"
                        >
                            <Download className="w-4 h-4 inline mr-2" />
                            Generate Invoice
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Billing
