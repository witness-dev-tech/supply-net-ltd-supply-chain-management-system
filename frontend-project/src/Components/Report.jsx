import React, { useState, useEffect } from 'react';
import api from '../apiAxios/apiAxios';
import { BarChart3, Calendar, ShieldCheck, Milestone } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Report() {
    const [interval, setInterval] = useState('daily');
    const [shipmentData, setShipmentData] = useState([]);
    const [deliveryData, setDeliveryData] = useState([]);
    const [supplierActivity, setSupplierActivity] = useState([]);

    const fetchReports = async () => {
        try {
            const [shipRes, delRes, suppRes] = await Promise.all([
                api.get(`/reports/shipments?type=${interval}`),
                api.get(`/reports/deliveries?type=${interval}`),
                api.get('/reports/suppliers')
            ]);
            setShipmentData(shipRes.data.data);
            setDeliveryData(delRes.data.data);
            setSupplierActivity(suppRes.data);
        } catch (err) {
            toast.error('Could not compile algorithmic logic data panels');
        }
    };

    useEffect(() => { fetchReports(); }, [interval]);

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-4 rounded-lg shadow-sm border border-gray-100 gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-[#1E40AF]">SupplyNet Analytics Engine</h1>
                    <p className="text-sm text-gray-500">Automated tracking summaries for Musanze office</p>
                </div>
                <div className="flex items-center space-x-2 bg-gray-100 p-1 rounded-md">
                    {['daily', 'weekly', 'monthly'].map(t => (
                        <button
                            key={t} onClick={() => setInterval(t)}
                            className={`px-4 py-1.5 rounded text-xs font-semibold capitalize transition-all ${
                                interval === t ? 'bg-[#1E40AF] text-white shadow-sm' : 'text-gray-600 hover:text-gray-900'
                            }`}
                        >
                            {t}
                        </button>
                    ))}
                </div>
            </div>

            {/* Aggregated Analytical Grid Layout Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Panel 1: Shipment Volume Tracking */}
                <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                    <div className="flex items-center space-x-2 mb-4 text-[#1E40AF]">
                        <Milestone className="w-5 h-5"/>
                        <h3 className="font-bold text-lg">Shipment Processing Load</h3>
                    </div>
                    <div className="space-y-4 max-h-80 overflow-y-auto">
                        {shipmentData.map((row, idx) => (
                            <div key={idx} className="flex items-center justify-between border-b pb-2">
                                <div>
                                    <p className="text-sm font-semibold text-gray-800">{row.timePeriod}</p>
                                    <p className="text-xs text-gray-400">Status Layer: {row.shipmentStatus}</p>
                                </div>
                                <div className="text-right">
                                    <span className="text-lg font-bold text-[#1E40AF]">{row.totalShipments}</span>
                                    <p className="text-[10px] text-gray-500">{row.uniqueSuppliersInvolved} active vendors</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Panel 2: Delivery Quantities & Metrics */}
                <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                    <div className="flex items-center space-x-2 mb-4 text-[#F59E0B]">
                        <BarChart3 className="w-5 h-5"/>
                        <h3 className="font-bold text-lg">Delivery Status Fulfillment</h3>
                    </div>
                    <div className="space-y-4 max-h-80 overflow-y-auto">
                        {deliveryData.map((row, idx) => (
                            <div key={idx} className="flex items-center justify-between border-b pb-2">
                                <div>
                                    <p className="text-sm font-semibold text-gray-800">{row.timePeriod}</p>
                                    <span className="text-xs bg-gray-100 px-2 py-0.5 rounded text-gray-600 font-mono">{row.deliveryStatus}</span>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm font-bold text-gray-900">{row.totalDeliveries} Drops</p>
                                    <p className="text-xs text-emerald-600 font-medium">Vol: {row.totalUnitsDelivered || 0} Units</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Master Supplier Vendor Leaderboard */}
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                <div className="flex items-center space-x-2 mb-4 text-[#10B981]">
                    <ShieldCheck className="w-5 h-5"/>
                    <h3 className="font-bold text-lg">Supplier Performance Leaderboard</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Code</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Vendor Name</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Total Dispatches</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Successful Deliveries</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {supplierActivity.map(s => (
                                <tr key={s.supplierCode}>
                                    <td className="px-6 py-4 text-sm font-mono">{s.supplierCode}</td>
                                    <td className="px-6 py-4 text-sm font-medium">{s.supplierName}</td>
                                    <td className="px-6 py-4 text-center text-sm font-semibold text-[#1E40AF]">{s.totalShipmentsSent}</td>
                                    <td className="px-6 py-4 text-center text-sm font-semibold text-[#10B981]">{s.totalSuccessfulDeliveries}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}