import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2, Check } from 'lucide-react';
import api from '../apiAxios/apiAxios';
import toast from 'react-hot-toast';

export default function Supplier() {
    const [suppliers, setSuppliers] = useState([]);
    const [form, setForm] = useState({ supplierCode: '', supplierName: '', telephone: '', address: '', email: '' });
    const [editingId, setEditingId] = useState(null);

    const fetchSuppliers = async () => {
        try {
            const res = await api.get('/suppliers');
            setSuppliers(res.data);
        } catch (err) { toast.error('Error fetching suppliers'); }
    };

    useEffect(() => { fetchSuppliers(); }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingId) {
                await api.put(`/suppliers/${editingId}`, form);
                toast.success('Supplier updated successfully');
                setEditingId(null);
            } else {
                await api.post('/suppliers', form);
                toast.success('Supplier added to system');
            }
            setForm({ supplierCode: '', supplierName: '', telephone: '', address: '', email: '' });
            fetchSuppliers();
        } catch (err) { toast.error(err.response?.data?.error || 'Operation failed'); }
    };

    const handleEdit = (supp) => {
        setEditingId(supp.supplierCode);
        setForm(supp);
    };

    const handleDelete = async (code) => {
        if (!window.confirm('Are you sure you want to delete this supplier?')) return;
        try {
            await api.delete(`/suppliers/${code}`);
            toast.success('Supplier removed');
            fetchSuppliers();
        } catch (err) { toast.error('Failed to delete'); }
    };

    return (
        <div className="space-y-8">
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                <h2 className="text-xl font-bold mb-4 text-[#1E40AF]">{editingId ? 'Edit Supplier' : 'Register New Supplier'}</h2>
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-5 gap-4">
                    <input type="text" placeholder="Code" disabled={!!editingId} required className="p-2 border rounded-md disabled:bg-gray-100" value={form.supplierCode} onChange={e => setForm({...form, supplierCode: e.target.value})} />
                    <input type="text" placeholder="Name" required className="p-2 border rounded-md" value={form.supplierName} onChange={e => setForm({...form, supplierName: e.target.value})} />
                    <input type="text" placeholder="Telephone" className="p-2 border rounded-md" value={form.telephone} onChange={e => setForm({...form, telephone: e.target.value})} />
                    <input type="text" placeholder="Address" className="p-2 border rounded-md" value={form.address} onChange={e => setForm({...form, address: e.target.value})} />
                    <input type="email" placeholder="Email" className="p-2 border rounded-md" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
                    <button type="submit" className="md:col-span-5 bg-[#10B981] hover:bg-emerald-600 text-white p-2 rounded-md font-medium flex items-center justify-center space-x-2">
                        {editingId ? <Check className="w-4 h-4"/> : <Plus className="w-4 h-4"/>}
                        <span>{editingId ? 'Update Information' : 'Save Supplier'}</span>
                    </button>
                </form>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Code</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Telephone</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Address</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {suppliers.map(s => (
                            <tr key={s.supplierCode}>
                                <td className="px-6 py-4 font-mono text-sm">{s.supplierCode}</td>
                                <td className="px-6 py-4 font-medium">{s.supplierName}</td>
                                <td className="px-6 py-4 text-sm">{s.telephone || '—'}</td>
                                <td className="px-6 py-4 text-sm">{s.address || '—'}</td>
                                <td className="px-6 py-4 text-sm">{s.email || '—'}</td>
                                <td className="px-6 py-4 text-right space-x-2">
                                    <button onClick={() => handleEdit(s)} className="text-blue-600 hover:text-blue-900"><Edit2 className="w-4 h-4 inline"/></button>
                                    <button onClick={() => handleDelete(s.supplierCode)} className="text-red-600 hover:text-red-900"><Trash2 className="w-4 h-4 inline"/></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}