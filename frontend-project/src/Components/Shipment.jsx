import React, { useState, useEffect } from 'react';
import api from '../apiAxios/apiAxios';
import toast from 'react-hot-toast';
import { Plus, Trash2, Edit2, Check, X } from 'lucide-react'; // Added interaction icons

export default function Shipment() {
    const [shipments, setShipments] = useState([]);
    const [suppliers, setSuppliers] = useState([]);
    const [form, setForm] = useState({ shipmentNumber: '', shipmentDate: '', shipmentStatus: 'Pending', destination: '', supplierCode: '' });
    const [editingId, setEditingId] = useState(null); // State pointer tracking the record currently being modified

    const loadData = async () => {
        try {
            const [shipRes, suppRes] = await Promise.all([api.get('/shipments'), api.get('/suppliers')]);
            setShipments(shipRes.data);
            setSuppliers(suppRes.data);
        } catch (err) { 
            toast.error('Failed to sync master datasets'); 
        }
    };

    useEffect(() => { loadData(); }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingId) {
                // PUT Update Handler
                await api.put(`/shipments/${editingId}`, form);
                toast.success('Digital shipment track record updated!');
                setEditingId(null);
            } else {
                // POST Insert Handler
                await api.post('/shipments', form);
                toast.success('Digital dispatch shipment created!');
            }
            resetForm();
            loadData();
        } catch (err) { 
            toast.error(err.response?.data?.error || 'Failed production dispatch processing'); 
        }
    };

    const handleEdit = (sh) => {
        setEditingId(sh.shipmentNumber);
        
        // Strip the time syntax off the ISO timestamp so it binds cleanly to type="date"
        const formattedDate = sh.shipmentDate ? sh.shipmentDate.split('T')[0] : '';
        
        setForm({
            shipmentNumber: sh.shipmentNumber,
            shipmentDate: formattedDate,
            shipmentStatus: sh.shipmentStatus,
            destination: sh.destination,
            supplierCode: sh.supplierCode
        });
    };

    const handleDelete = async (id) => {
        if (!window.confirm(`Delete shipment tracking file: ${id}?`)) return;
        try {
            await api.delete(`/shipments/${id}`);
            toast.success('Shipment profile completely removed');
            if (editingId === id) resetForm(); // Clear inputs if user drops the row under current focus
            loadData();
        } catch (err) {
            toast.error('Failed to purge selected shipment record');
        }
    };

    const resetForm = () => {
        setEditingId(null);
        setForm({ shipmentNumber: '', shipmentDate: '', shipmentStatus: 'Pending', destination: '', supplierCode: '' });
    };

    return (
        <div className="space-y-6">
            {/* RECORD MANAGEMENT INPUT BLOCK */}
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold text-[#1E40AF]">
                        {editingId ? `Update Shipment Context (${editingId})` : 'Record Digital Shipment'}
                    </h2>
                    {editingId && (
                        <button onClick={resetForm} className="text-gray-400 hover:text-gray-600 flex items-center space-x-1 text-sm">
                            <X className="w-4 h-4"/>
                            <span>Cancel Edit</span>
                        </button>
                    )}
                </div>
                
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-5 gap-4">
                    <input 
                        type="text" 
                        placeholder="Shipment No." 
                        required 
                        disabled={!!editingId} // Key locking constraint
                        className="p-2 border rounded-md disabled:bg-gray-100 disabled:text-gray-500 font-mono" 
                        value={form.shipmentNumber} 
                        onChange={e => setForm({...form, shipmentNumber: e.target.value})} 
                    />
                    <input 
                        type="date" 
                        required 
                        className="p-2 border rounded-md" 
                        value={form.shipmentDate} 
                        onChange={e => setForm({...form, shipmentDate: e.target.value})} 
                    />
                    <select className="p-2 border rounded-md" value={form.shipmentStatus} onChange={e => setForm({...form, shipmentStatus: e.target.value})}>
                        <option value="Pending">Pending</option>
                        <option value="In Transit">In Transit</option>
                        <option value="Delivered">Delivered</option>
                    </select>
                    <input 
                        type="text" 
                        placeholder="Destination" 
                        required 
                        className="p-2 border rounded-md" 
                        value={form.destination} 
                        onChange={e => setForm({...form, destination: e.target.value})} 
                    />
                    <select required className="p-2 border rounded-md" value={form.supplierCode} onChange={e => setForm({...form, supplierCode: e.target.value})}>
                        <option value="">Assign Supplier...</option>
                        {suppliers.map(s => <option key={s.supplierCode} value={s.supplierCode}>{s.supplierName}</option>)}
                    </select>
                    
                    <button 
                        type="submit" 
                        className={`md:col-span-5 text-white p-2 rounded-md font-medium flex items-center justify-center space-x-2 transition-colors ${
                            editingId ? 'bg-[#10B981] hover:bg-emerald-600' : 'bg-[#1E40AF] hover:bg-blue-800'
                        }`}
                    >
                        {editingId ? <Check className="w-4 h-4"/> : <Plus className="w-4 h-4"/>}
                        <span>{editingId ? 'Save System Changes' : 'Log Dispatch Track'}</span>
                    </button>
                </form>
            </div>

            {/* MASTER DISPATCH LEDGER DATA LAYOUT */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Number</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Destination</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Supplier</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {shipments.map(sh => (
                            <tr key={sh.shipmentNumber} className={editingId === sh.shipmentNumber ? 'bg-emerald-50/50' : ''}>
                                <td className="px-6 py-4 font-mono text-sm">{sh.shipmentNumber}</td>
                                <td className="px-6 py-4 text-sm">{new Date(sh.shipmentDate).toLocaleDateString()}</td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                                        sh.shipmentStatus === 'Delivered' ? 'bg-blue-100 text-[#3B82F6]' : sh.shipmentStatus === 'In Transit' ? 'bg-yellow-100 text-[#EAB308]' : 'bg-gray-100 text-gray-800'
                                    }`}>{sh.shipmentStatus}</span>
                                </td>
                                <td className="px-6 py-4 text-sm">{sh.destination}</td>
                                <td className="px-6 py-4 text-sm font-medium">{sh.supplierCode}</td>
                                <td className="px-6 py-4 text-right space-x-3 whitespace-nowrap text-sm">
                                    <button 
                                        onClick={() => handleEdit(sh)} 
                                        className="text-blue-600 hover:text-blue-900 transition-colors"
                                        title="Edit Shipment Parameters"
                                    >
                                        <Edit2 className="w-4 h-4 inline" />
                                    </button>
                                    <button 
                                        onClick={() => handleDelete(sh.shipmentNumber)} 
                                        className="text-red-600 hover:text-red-900 transition-colors"
                                        title="Purge Shipment Record"
                                    >
                                        <Trash2 className="w-4 h-4 inline" />
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {shipments.length === 0 && (
                            <tr>
                                <td colSpan="6" className="text-center py-8 text-gray-400 text-sm">
                                    No active shipments found in database.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}