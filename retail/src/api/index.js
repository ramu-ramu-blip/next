const API_URL = 'http://localhost:5000/api';

const getHeaders = () => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    return {
        'Content-Type': 'application/json',
        'Authorization': user.token ? `Bearer ${user.token}` : ''
    };
};

export const api = {
    // Auth
    login: async (credentials) => {
        const res = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(credentials)
        });
        return res.json();
    },
    register: async (userData) => {
        const res = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData)
        });
        return res.json();
    },

    // Products
    getProducts: async () => {
        const res = await fetch(`${API_URL}/products`, {
            headers: getHeaders()
        });
        return res.json();
    },
    createProduct: async (productData) => {
        const res = await fetch(`${API_URL}/products`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify(productData)
        });
        return res.json();
    },
    updateProduct: async (id, productData) => {
        const res = await fetch(`${API_URL}/products/${id}`, {
            method: 'PUT',
            headers: getHeaders(),
            body: JSON.stringify(productData)
        });
        return res.json();
    },
    deleteProduct: async (id) => {
        const res = await fetch(`${API_URL}/products/${id}`, {
            method: 'DELETE',
            headers: getHeaders()
        });
        return res.json();
    },

    // Invoices
    getInvoices: async () => {
        const res = await fetch(`${API_URL}/invoices`, {
            headers: getHeaders()
        });
        return res.json();
    },
    createInvoice: async (invoiceData) => {
        const res = await fetch(`${API_URL}/invoices`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify(invoiceData)
        });
        return res.json();
    }
};
