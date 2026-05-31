import React, { useState } from 'react';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Truck, Users, Package, BarChart3, LogOut, LayoutDashboard, Menu, X } from 'lucide-react';
import api from '../apiAxios/apiAxios';
import toast from 'react-hot-toast';

export default function NavBar() {
    const navigate = useNavigate();
    const location = useLocation();
    const [isOpen, setIsOpen] = useState(false); // State to track mobile menu visibility

    const handleLogout = async () => {
        try {
            await api.post('/logout');
            sessionStorage.removeItem('user');
            toast.success('Logged out from SupplyNet');
            navigate('/login');
        } catch (err) {
            toast.error('Logout failed');
        }
    };

    const navItems = [
        { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { path: '/suppliers', label: 'Suppliers', icon: Users },
        { path: '/shipments', label: 'Shipments', icon: Truck },
        { path: '/deliveries', label: 'Deliveries', icon: Package },
        { path: '/reports', label: 'Reports', icon: BarChart3 },
    ];

    return (
        <div className="min-h-screen bg-[#F8FAFC] text-[#1F2937]">
            <nav className="bg-[#1E40AF] text-white shadow-md sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        {/* Logo and Brand Section */}
                        <div className="flex items-center space-x-2">
                            <Truck className="h-8 w-8 text-[#F59E0B]" />
                            <span className="font-bold text-xl tracking-tight">SupplyNet Ltd</span>
                            <span className="text-xs bg-[#10B981] px-2 py-0.5 rounded text-white ml-2">Musanze SCMS</span>
                        </div>

                        {/* Desktop Navigation Links */}
                        <div className="hidden md:flex space-x-4 items-center">
                            {navItems.map((item) => {
                                const Icon = item.icon;
                                const isActive = location.pathname === item.path;
                                return (
                                    <Link
                                        key={item.path}
                                        to={item.path}
                                        className={`flex items-center space-x-1 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                                            isActive ? 'bg-[#10B981] text-white' : 'hover:bg-blue-700 text-blue-100'
                                        }`}
                                    >
                                        <Icon className="w-4 h-4" />
                                        <span>{item.label}</span>
                                    </Link>
                                );
                            })}
                            <button 
                                onClick={handleLogout}
                                className="flex items-center space-x-1 bg-red-600 hover:bg-red-700 px-3 py-2 rounded-md text-sm font-medium transition-colors"
                            >
                                <LogOut className="w-4 h-4" />
                                <span>Logout</span>
                            </button>
                        </div>

                        {/* Hamburger Menu Button (Visible only on mobile/tablet) */}
                        <div className="md:hidden flex items-center">
                            <button
                                onClick={() => setIsOpen(!isOpen)}
                                type="button"
                                className="inline-flex items-center justify-center p-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-white transition-colors"
                                aria-controls="mobile-menu"
                                aria-expanded={isOpen}
                            >
                                <span className="sr-only">Open main menu</span>
                                {isOpen ? <X className="block h-6 w-6" /> : <Menu className="block h-6 w-6" />}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Mobile Menu Dropdown Panel */}
                <div className={`${isOpen ? 'block' : 'hidden'} md:hidden bg-blue-900 border-t border-blue-800`} id="mobile-menu">
                    <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
                        {navItems.map((item) => {
                            const Icon = item.icon;
                            const isActive = location.pathname === item.path;
                            return (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    onClick={() => setIsOpen(false)} // Close menu when item is tapped
                                    className={`flex items-center space-x-2 px-3 py-2 rounded-md text-base font-medium transition-colors ${
                                        isActive ? 'bg-[#10B981] text-white' : 'hover:bg-blue-700 text-blue-100'
                                    }`}
                                >
                                    <Icon className="w-5 h-5" />
                                    <span>{item.label}</span>
                                </Link>
                            );
                        })}
                        <button
                            onClick={() => {
                                setIsOpen(false);
                                handleLogout();
                            }}
                            className="w-full flex items-center space-x-2 text-left bg-red-600 hover:bg-red-700 px-3 py-2 rounded-md text-base font-medium transition-colors mt-4"
                        >
                            <LogOut className="w-5 h-5" />
                            <span>Logout</span>
                        </button>
                    </div>
                </div>
            </nav>

            {/* Page Dynamic Injection Slot */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <Outlet />
            </main>
        </div>
    );
}