import { useState, useEffect } from 'react'
import { Plus, Edit2, Trash2, Upload, Store, Gift, ShoppingBag } from 'lucide-react'
import toast from 'react-hot-toast'
import Papa from 'papaparse'
import { api } from '../api'

function Products() {
    const [shopType, setShopType] = useState(localStorage.getItem('shopType') || '')
    const [products, setProducts] = useState([])
    const [showModal, setShowModal] = useState(false)
    const [editingProduct, setEditingProduct] = useState(null)
    const [formData, setFormData] = useState({})

    useEffect(() => {
        fetchProducts()
    }, [])

    const fetchProducts = async () => {
        try {
            const data = await api.getProducts()
            setProducts(Array.isArray(data) ? data : [])
        } catch (error) {
            toast.error('Failed to fetch products')
        }
    }

    const shopTypes = [
        { id: 'retail', name: 'Retail Shop', icon: Store, color: 'bg-blue-500' },
        { id: 'general', name: 'General Store', icon: ShoppingBag, color: 'bg-green-500' },
        { id: 'fancy', name: 'Fancy / Gift Store', icon: Gift, color: 'bg-purple-500' }
    ]

    const getFieldsByShopType = (type) => {
        const commonFields = ['name', 'price', 'stock', 'category']

        switch (type) {
            case 'retail':
                return [...commonFields, 'brand', 'size', 'color']
            case 'general':
                return [...commonFields, 'unit', 'expiryDate']
            case 'fancy':
                return [...commonFields, 'occasion', 'material', 'giftWrap']
            default:
                return commonFields
        }
    }

    const handleShopTypeSelect = (type) => {
        setShopType(type)
        localStorage.setItem('shopType', type)
    }

    const handleAddProduct = () => {
        const fields = getFieldsByShopType(shopType)
        const initialData = {}
        fields.forEach(field => initialData[field] = '')
        setFormData(initialData)
        setEditingProduct(null)
        setShowModal(true)
    }

    const handleEditProduct = (product) => {
        setFormData(product)
        setEditingProduct(product)
        setShowModal(true)
    }

    const handleDeleteProduct = async (productId) => {
        if (confirm('Are you sure you want to delete this product?')) {
            try {
                await api.deleteProduct(productId)
                setProducts(products.filter(p => p.id !== productId && p._id !== productId))
                toast.success('Product deleted successfully')
            } catch (error) {
                toast.error('Failed to delete product')
            }
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        if (!formData.name || !formData.price || !formData.stock) {
            toast.error('Please fill in all required fields')
            return
        }

        const cleanedData = {
            ...formData,
            price: Number(formData.price) || 0,
            stock: Number(formData.stock) || 0,
            shopType
        }

        try {
            if (editingProduct) {
                await api.updateProduct(editingProduct._id || editingProduct.id, cleanedData)
                toast.success('Product updated successfully')
            } else {
                await api.createProduct(cleanedData)
                toast.success('Product added successfully')
            }
            fetchProducts()
            setShowModal(false)
            setFormData({})
        } catch (error) {
            toast.error('Failed to save product')
        }
    }

    const handleCSVUpload = (e) => {
        const file = e.target.files[0]
        if (!file) return

        Papa.parse(file, {
            header: true,
            complete: (results) => {
                const newProducts = results.data
                    .filter(row => row.name && row.price)
                    .map(row => ({
                        ...row,
                        id: Date.now() + Math.random(),
                        shopType,
                        price: parseFloat(row.price) || 0,
                        stock: parseInt(row.stock) || 0
                    }))

                const savePromises = newProducts.map(p => api.createProduct(p))

                Promise.all(savePromises)
                    .then(() => {
                        fetchProducts()
                        toast.success(`${newProducts.length} products imported successfully`)
                    })
                    .catch(() => {
                        toast.error('Failed to import some products')
                        fetchProducts()
                    })
            },
            error: () => {
                toast.error('Failed to parse CSV file')
            }
        })
    }

    if (!shopType) {
        return (
            <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-8">Select Shop Type</h1>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {shopTypes.map((type) => (
                        <button
                            key={type.id}
                            onClick={() => handleShopTypeSelect(type.id)}
                            className="card hover:shadow-lg transition-all text-center group"
                        >
                            <div className={`${type.color} w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform`}>
                                <type.icon className="w-8 h-8 text-white" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900">{type.name}</h3>
                            <p className="text-gray-600 mt-2">Manage products for {type.name.toLowerCase()}</p>
                        </button>
                    ))}
                </div>
            </div>
        )
    }

    const currentShopType = shopTypes.find(t => t.id === shopType)
    const fields = getFieldsByShopType(shopType)

    return (
        <div>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Products</h1>
                    <p className="text-gray-600 mt-2">
                        Managing {currentShopType?.name} products
                        <button
                            onClick={() => setShopType('')}
                            className="text-primary-600 hover:text-primary-700 ml-2"
                        >
                            (Change)
                        </button>
                    </p>
                </div>
                <div className="flex gap-3 mt-4 md:mt-0">
                    <label className="btn-secondary cursor-pointer">
                        <Upload className="w-4 h-4 inline mr-2" />
                        Import CSV
                        <input type="file" accept=".csv" onChange={handleCSVUpload} className="hidden" />
                    </label>
                    <button onClick={handleAddProduct} className="btn-primary">
                        <Plus className="w-4 h-4 inline mr-2" />
                        Add Product
                    </button>
                </div>
            </div>

            {products.length === 0 ? (
                <div className="card text-center py-12">
                    <p className="text-gray-600">No products yet. Add your first product!</p>
                </div>
            ) : (
                <div className="card overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-gray-200">
                                <th className="text-left py-3 px-4 font-semibold text-gray-700">Name</th>
                                <th className="text-left py-3 px-4 font-semibold text-gray-700">Price</th>
                                <th className="text-left py-3 px-4 font-semibold text-gray-700">Stock</th>
                                <th className="text-left py-3 px-4 font-semibold text-gray-700">Category</th>
                                <th className="text-right py-3 px-4 font-semibold text-gray-700">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {products.map((product) => (
                                <tr key={product.id} className="border-b border-gray-100 hover:bg-gray-50">
                                    <td className="py-3 px-4">{product.name}</td>
                                    <td className="py-3 px-4">₹{product.price}</td>
                                    <td className="py-3 px-4">{product.stock}</td>
                                    <td className="py-3 px-4">{product.category}</td>
                                    <td className="py-3 px-4 text-right">
                                        <button
                                            onClick={() => handleEditProduct(product)}
                                            className="text-blue-600 hover:text-blue-700 mr-3"
                                        >
                                            <Edit2 className="w-4 h-4 inline" />
                                        </button>
                                        <button
                                            onClick={() => handleDeleteProduct(product.id)}
                                            className="text-red-600 hover:text-red-700"
                                        >
                                            <Trash2 className="w-4 h-4 inline" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b border-gray-200">
                            <h2 className="text-2xl font-bold text-gray-900">
                                {editingProduct ? 'Edit Product' : 'Add Product'}
                            </h2>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {fields.map((field) => (
                                    <div key={field}>
                                        <label className="label capitalize">{field.replace(/([A-Z])/g, ' $1')}</label>
                                        <input
                                            type={field === 'price' || field === 'stock' ? 'number' : field === 'expiryDate' ? 'date' : 'text'}
                                            value={formData[field] || ''}
                                            onChange={(e) => setFormData({ ...formData, [field]: e.target.value })}
                                            className="input-field"
                                            required={['name', 'price', 'stock'].includes(field)}
                                        />
                                    </div>
                                ))}
                            </div>
                            <div className="flex gap-3 mt-6">
                                <button type="submit" className="btn-primary flex-1">
                                    {editingProduct ? 'Update' : 'Add'} Product
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="btn-secondary flex-1"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}

export default Products
