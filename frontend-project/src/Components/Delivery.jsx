import React, { useState, useEffect } from 'react';
import api from '../apiAxios/apiAxios';
import toast from 'react-hot-toast';
import { Package, Trash2, Edit2, Check, X } from 'lucide-react'; // Added core interaction icons

export default function Delivery() {
    const [deliveries, setDeliveries] = useState([]);
    const [shipments, setShipments] = useState([]);
    const [form, setForm] = useState({ deliveryCode: '', deliveryDate: '', quantityDelivered: '', deliveryStatus: 'Delivered', shipmentNumber: '' });
    const [editingId, setEditingId] = useState(null); // Tracks the code of the delivery record being updated

    const loadData = async () => {
        try {
            const [delRes, shipRes] = await Promise.all([api.get('/deliveries'), api.get('/shipments')]);
            setDeliveries(delRes.data);
            setShipments(shipRes.data);
        } catch (err) { 
            toast.error('Failed to load performance arrays'); 
        }
    };

    useEffect(() => { loadData(); }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingId) {
                // UPDATE Mode
                await api.put(`/deliveries/${editingId}`, form);
                toast.success('Delivery log updated safely');
                setEditingId(null);
            } else {
                // CREATE Mode
                await api.post('/deliveries', form);
                toast.success('Delivery log filed safely');
            }
            // Clear out form inputs and refresh layout metrics
            resetForm();
            loadData();
        } catch (err) { 
            toast.error(err.response?.data?.error || 'Operation execution failed'); 
        }
    };

    const handleEdit = (delivery) => {
        setEditingId(delivery.deliveryCode);
        
        // Convert ISO date format (YYYY-MM-DDTHH:MM:SS.MMMZ) to standard HTML date picker input format (YYYY-MM-DD)
        const formattedDate = delivery.deliveryDate ? delivery.deliveryDate.split('T')[0] : '';
        
        setForm({
            deliveryCode: delivery.deliveryCode,
            deliveryDate: formattedDate,
            quantityDelivered: delivery.quantityDelivered,
            deliveryStatus: delivery.deliveryStatus,
            shipmentNumber: delivery.shipmentNumber
        });
    };

    const handleDelete = async (code) => {
        if (!window.confirm(`Are you sure you want to permanently delete delivery record ${code}?`)) return;
        try {
            await api.delete(`/deliveries/${code}`);
            toast.success('Delivery record deleted successfully');
            if (editingId === code) resetForm(); // Clear current inputs if user drops the row they are editing
            loadData();
        } catch (err) { 
            toast.error('Failed to delete delivery metric line'); 
        }
    };

    const resetForm = () => {
        setEditingId(null);
        setForm({ deliveryCode: '', deliveryDate: '', quantityDelivered: '', deliveryStatus: 'Delivered', shipmentNumber: '' });
    };

    return (
        <div className="space-y-6">
            {/* INPUT FORM BLOCK */}
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold text-[#1E40AF]">
                        {editingId ? `Modify Delivery Context (${editingId})` : 'Log Physical Product Delivery'}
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
                        placeholder="Delivery Code" 
                        required 
                        disabled={!!editingId} // Locks primary key input channel during edits
                        className="p-2 border rounded-md disabled:bg-gray-100 disabled:text-gray-500 font-mono" 
                        value={form.deliveryCode} 
                        onChange={e => setForm({...form, deliveryCode: e.target.value})} 
                    />
                    <input 
                        type="date" 
                        required 
                        className="p-2 border rounded-md" 
                        value={form.deliveryDate} 
                        onChange={e => setForm({...form, deliveryDate: e.target.value})} 
                    />
                    <input 
                        type="number" 
                        placeholder="Qty Delivered" 
                        required 
                        className="p-2 border rounded-md" 
                        value={form.quantityDelivered} 
                        onChange={e => setForm({...form, quantityDelivered: e.target.value})} 
                    />
                    <select className="p-2 border rounded-md" value={form.deliveryStatus} onChange={e => setForm({...form, deliveryStatus: e.target.value})}>
                        <option value="Delivered">Delivered</option>
                        <option value="Partial">Partial</option>
                        <option value="Failed">Failed</option>
                    </select>
                    <select required className="p-2 border rounded-md" value={form.shipmentNumber} onChange={e => setForm({...form, shipmentNumber: e.target.value})}>
                        <option value="">Link to Parent Shipment...</option>
                        {shipments.map(sh => <option key={sh.shipmentNumber} value={sh.shipmentNumber}>{sh.shipmentNumber} ({sh.destination})</option>)}
                    </select>
                    
                    <button 
                        type="submit" 
                        className={`md:col-span-5 text-white p-2 rounded-md font-medium flex items-center justify-center space-x-2 transition-colors ${
                            editingId ? 'bg-[#10B981] hover:bg-emerald-600' : 'bg-[#F59E0B] hover:bg-amber-600'
                        }`}
                    >
                        {editingId ? <Check className="w-4 h-4"/> : <Package className="w-4 h-4"/>}
                        <span>{editingId ? 'Commit Modifications' : 'File Delivery Receipt'}</span>
                    </button>
                </form>
            </div>

            {/* DATA VIEWER TABLE */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Delivery Code</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quantity</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Parent Shipment</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {deliveries.map(d => (
                            <tr key={d.deliveryCode} className={editingId === d.deliveryCode ? 'bg-emerald-50/50' : ''}>
                                <td className="px-6 py-4 font-mono text-sm">{d.deliveryCode}</td>
                                <td className="px-6 py-4 text-sm">{new Date(d.deliveryDate).toLocaleDateString()}</td>
                                <td className="px-6 py-4 text-sm font-semibold text-gray-900">{d.quantityDelivered} items</td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                                        d.deliveryStatus === 'Delivered' ? 'bg-green-100 text-[#22C55E]' : d.deliveryStatus === 'Partial' ? 'bg-amber-100 text-[#EAB308]' : 'bg-red-100 text-[#EF4444]'
                                    }`}>{d.deliveryStatus}</span>
                                </td>
                                <td className="px-6 py-4 text-sm font-mono">{d.shipmentNumber}</td>
                                <td className="px-6 py-4 text-right space-x-3 whitespace-nowrap text-sm">
                                    <button 
                                        onClick={() => handleEdit(d)} 
                                        className="text-blue-600 hover:text-blue-900 transition-colors"
                                        title="Edit Entry"
                                    >
                                        <Edit2 className="w-4 h-4 inline"/>
                                    </button>
                                    <button 
                                        onClick={() => handleDelete(d.deliveryCode)} 
                                        className="text-red-600 hover:text-red-900 transition-colors"
                                        title="Delete Entry"
                                    >
                                        <Trash2 className="w-4 h-4 inline"/>
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {deliveries.length === 0 && (
                            <tr>
                                <td colSpan="6" className="text-center py-8 text-gray-400 text-sm">
                                    No delivery logs found in database.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}