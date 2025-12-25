import { useState, useEffect } from 'react'
import { TrendingUp, Package, Receipt, DollarSign, FileText } from 'lucide-react'
import { api } from '../api'

function Dashboard() {
    const [stats, setStats] = useState({
        todaySales: 0,
        monthlySales: 0,
        totalProducts: 0,
        totalBills: 0
    })

    useEffect(() => {
        fetchStats()
    }, [])

    const fetchStats = async () => {
        try {
            const [invoices, products] = await Promise.all([
                api.getInvoices(),
                api.getProducts()
            ])

            const today = new Date().toDateString()
            const currentMonth = new Date().getMonth()
            const currentYear = new Date().getFullYear()

            const todaySales = invoices
                .filter(inv => new Date(inv.date).toDateString() === today)
                .reduce((sum, inv) => sum + inv.grandTotal, 0)

            const monthlySales = invoices
                .filter(inv => {
                    const invDate = new Date(inv.date)
                    return invDate.getMonth() === currentMonth && invDate.getFullYear() === currentYear
                })
                .reduce((sum, inv) => sum + inv.grandTotal, 0)

            setStats({
                todaySales,
                monthlySales,
                totalProducts: products.length,
                totalBills: invoices.length
            })
        } catch (error) {
            console.error('Failed to fetch dashboard stats', error)
        }
    }

    const statCards = [
        {
            title: "Today's Sales",
            value: `₹${stats.todaySales.toFixed(2)}`,
            icon: DollarSign,
            color: 'bg-green-500'
        },
        {
            title: 'Monthly Sales',
            value: `₹${stats.monthlySales.toFixed(2)}`,
            icon: TrendingUp,
            color: 'bg-blue-500'
        },
        {
            title: 'Total Products',
            value: stats.totalProducts,
            icon: Package,
            color: 'bg-purple-500'
        },
        {
            title: 'Total Bills',
            value: stats.totalBills,
            icon: Receipt,
            color: 'bg-orange-500'
        }
    ]

    return (
        <div>
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
                <p className="text-gray-600 mt-2">Welcome back! Here's your business overview.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {statCards.map((stat, index) => (
                    <div key={index} className="card hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600 font-medium">{stat.title}</p>
                                <p className="text-2xl font-bold text-gray-900 mt-2">{stat.value}</p>
                            </div>
                            <div className={`${stat.color} p-3 rounded-xl`}>
                                <stat.icon className="w-6 h-6 text-white" />
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-8 card">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <a href="/products" className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-all text-center">
                        <Package className="w-8 h-8 mx-auto text-gray-400 mb-2" />
                        <p className="font-medium text-gray-700">Manage Products</p>
                    </a>
                    <a href="/billing" className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-all text-center">
                        <Receipt className="w-8 h-8 mx-auto text-gray-400 mb-2" />
                        <p className="font-medium text-gray-700">Create Bill</p>
                    </a>
                    <a href="/invoices" className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-all text-center">
                        <FileText className="w-8 h-8 mx-auto text-gray-400 mb-2" />
                        <p className="font-medium text-gray-700">View Invoices</p>
                    </a>
                </div>
            </div>
        </div>
    )
}

export default Dashboard
