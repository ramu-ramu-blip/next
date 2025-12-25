import { useState, useEffect } from 'react'
import { Eye, Download, Calendar } from 'lucide-react'
import jsPDF from 'jspdf'
import 'jspdf-autotable'
import { api } from '../api'

function Invoices() {
    const [invoices, setInvoices] = useState([])
    const [selectedInvoice, setSelectedInvoice] = useState(null)

    useEffect(() => {
        fetchInvoices()
    }, [])

    const fetchInvoices = async () => {
        try {
            const data = await api.getInvoices()
            setInvoices(data)
        } catch (error) {
            toast.error('Failed to fetch invoices')
        }
    }

    const regeneratePDF = (invoice) => {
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
        doc.text(`Invoice #${invoice.invoiceNumber}`, 14, 50)
        doc.text(`Date: ${new Date(invoice.date).toLocaleDateString()}`, 14, 56)

        doc.text(`Customer: ${invoice.customerName}`, 14, 66)
        doc.text(`Phone: ${invoice.customerPhone}`, 14, 72)

        // Products table
        const tableData = invoice.products.map(p => [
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
        doc.text(`Subtotal: ₹${invoice.subtotal.toFixed(2)}`, 140, finalY)
        doc.text(`Discount (${invoice.discountPercentage}%): -₹${invoice.discountAmount.toFixed(2)}`, 140, finalY + 6)
        doc.setFontSize(14)
        doc.text(`Grand Total: ₹${invoice.grandTotal.toFixed(2)}`, 140, finalY + 14)

        doc.save(`invoice-${invoice.invoiceNumber}.pdf`)
    }

    return (
        <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-8">Invoices</h1>

            {invoices.length === 0 ? (
                <div className="card text-center py-12">
                    <p className="text-gray-600">No invoices yet. Create your first bill!</p>
                </div>
            ) : (
                <div className="card">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-gray-200">
                                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Invoice #</th>
                                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Date</th>
                                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Customer</th>
                                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Phone</th>
                                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Items</th>
                                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Total</th>
                                    <th className="text-right py-3 px-4 font-semibold text-gray-700">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {invoices.map((invoice) => (
                                    <tr key={invoice.id} className="border-b border-gray-100 hover:bg-gray-50">
                                        <td className="py-3 px-4 font-medium">#{invoice.invoiceNumber}</td>
                                        <td className="py-3 px-4">
                                            <div className="flex items-center gap-2">
                                                <Calendar className="w-4 h-4 text-gray-400" />
                                                {new Date(invoice.date).toLocaleDateString()}
                                            </div>
                                        </td>
                                        <td className="py-3 px-4">{invoice.customerName}</td>
                                        <td className="py-3 px-4">{invoice.customerPhone}</td>
                                        <td className="py-3 px-4">{invoice.products.length} items</td>
                                        <td className="py-3 px-4 font-bold text-primary-600">₹{Number(invoice.grandTotal).toFixed(2)}</td>
                                        <td className="py-3 px-4 text-right">
                                            <button
                                                onClick={() => setSelectedInvoice(invoice)}
                                                className="text-blue-600 hover:text-blue-700 mr-3"
                                            >
                                                <Eye className="w-4 h-4 inline" />
                                            </button>
                                            <button
                                                onClick={() => regeneratePDF(invoice)}
                                                className="text-green-600 hover:text-green-700"
                                            >
                                                <Download className="w-4 h-4 inline" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Invoice Detail Modal */}
            {selectedInvoice && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b border-gray-200">
                            <h2 className="text-2xl font-bold text-gray-900">Invoice #{selectedInvoice.invoiceNumber}</h2>
                            <p className="text-gray-600 mt-1">{new Date(selectedInvoice.date).toLocaleString()}</p>
                        </div>

                        <div className="p-6 space-y-6">
                            <div>
                                <h3 className="font-semibold text-gray-900 mb-2">Customer Details</h3>
                                <p className="text-gray-700">Name: {selectedInvoice.customerName}</p>
                                <p className="text-gray-700">Phone: {selectedInvoice.customerPhone}</p>
                            </div>

                            <div>
                                <h3 className="font-semibold text-gray-900 mb-2">Products</h3>
                                <div className="space-y-2">
                                    {selectedInvoice.products.map((product, index) => (
                                        <div key={index} className="flex justify-between p-3 bg-gray-50 rounded-lg">
                                            <div>
                                                <p className="font-medium text-gray-900">{product.name}</p>
                                                <p className="text-sm text-gray-600">Qty: {product.quantity} × ₹{product.price}</p>
                                            </div>
                                            <p className="font-bold text-gray-900">₹{(Number(product.price) * product.quantity).toFixed(2)}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="border-t border-gray-200 pt-4 space-y-2">
                                <div className="flex justify-between text-gray-700">
                                    <span>Subtotal:</span>
                                    <span>₹{selectedInvoice.subtotal.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-gray-700">
                                    <span>Discount ({selectedInvoice.discountPercentage}%):</span>
                                    <span className="text-red-600">-₹{selectedInvoice.discountAmount.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-xl font-bold text-gray-900 pt-2 border-t border-gray-200">
                                    <span>Grand Total:</span>
                                    <span className="text-primary-600">₹{Number(selectedInvoice.grandTotal).toFixed(2)}</span>
                                </div>
                            </div>
                        </div>

                        <div className="p-6 border-t border-gray-200 flex gap-3">
                            <button
                                onClick={() => regeneratePDF(selectedInvoice)}
                                className="btn-primary flex-1"
                            >
                                <Download className="w-4 h-4 inline mr-2" />
                                Download PDF
                            </button>
                            <button
                                onClick={() => setSelectedInvoice(null)}
                                className="btn-secondary flex-1"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default Invoices
