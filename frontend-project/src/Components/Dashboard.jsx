import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, Truck, Package, FileBarChart } from 'lucide-react';
import api from '../apiAxios/apiAxios';

export default function Dashboard() {
    const [stats, setStats] = useState({ suppliers: 0, shipments: 0, deliveries: 0 });

    useEffect(() => {
        const fetchCounts = async () => {
            try {
                const [supp, ship, del] = await Promise.all([
                    api.get('/suppliers'),
                    api.get('/shipments'),
                    api.get('/deliveries')
                ]);
                setStats({
                    suppliers: supp.data.length,
                    shipments: ship.data.length,
                    deliveries: del.data.length
                });
            } catch (err) {}
        };
        fetchCounts();
    }, []);

    const cards = [
        { title: 'Active Suppliers', count: stats.suppliers, icon: Users, color: 'bg-blue-500', link: '/suppliers' },
        { title: 'Total Shipments', count: stats.shipments, icon: Truck, color: 'bg-amber-500', link: '/shipments' },
        { title: 'Logged Deliveries', count: stats.deliveries, icon: Package, color: 'bg-emerald-500', link: '/deliveries' },
    ];

    return (
        <div className="space-y-8">
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                <h1 className="text-2xl font-bold text-gray-900">Welcome to SupplyNet Operations Control</h1>
                <p className="text-gray-500 text-sm mt-1">Operational Workspace: Musanze District, Northern Province</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {cards.map((card, i) => {
                    const Icon = card.icon;
                    return (
                        <Link key={i} to={card.link} className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 flex items-center justify-between hover:shadow-md transition-shadow">
                            <div>
                                <p className="text-sm font-medium text-gray-400 uppercase tracking-wider">{card.title}</p>
                                <p className="text-3xl font-extrabold text-gray-900 mt-2">{card.count}</p>
                            </div>
                            <div className={`${card.color} p-4 rounded-lg text-white`}>
                                <Icon className="w-6 h-6" />
                            </div>
                        </Link>
                    );
                })}
            </div>
        </div>
    );
}