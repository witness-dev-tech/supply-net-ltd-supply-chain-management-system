import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Truck, Lock, User } from 'lucide-react';
import api from '../apiAxios/apiAxios';
import toast from 'react-hot-toast';

export default function Login() {
    const [form, setForm] = useState({ username: '', password: '' });
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await api.post('/login', form);
            sessionStorage.setItem('user', JSON.stringify(res.data.user));
            toast.success(`Welcome back, ${res.data.user.username}`);
            navigate('/dashboard');
        } catch (err) {
            toast.error(err.response?.data?.error || 'Authentication failed');
        }
    };

    return (
        <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-center py-12 sm:px-6 lg:px-8">
            <div className="sm:mx-auto w-full max-w-md">
                <div className="flex justify-center">
                    <Truck className="h-12 w-12 text-[#1E40AF]" />
                </div>
                <h2 className="mt-6 text-center text-3xl font-extrabold text-[#1F2937]">SupplyNet Ltd</h2>
                <p className="mt-2 text-center text-sm text-gray-600">Musanze District SCM Portal</p>
            </div>
            <div className="mt-8 sm:mx-auto w-full max-w-md">
                <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10 border border-gray-100">
                    <form className="space-y-6" onSubmit={handleSubmit}>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Username</label>
                            <div className="mt-1 relative rounded-md shadow-sm">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <User className="h-5 w-5 text-gray-400" />
                                </div>
                                <input
                                    type="text" required
                                    className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-[#1E40AF] focus:border-[#1E40AF]"
                                    onChange={e => setForm({...form, username: e.target.value})}
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Password</label>
                            <div className="mt-1 relative rounded-md shadow-sm">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Lock className="h-5 w-5 text-gray-400" />
                                </div>
                                <input
                                    type="password" required
                                    className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-[#1E40AF] focus:border-[#1E40AF]"
                                    onChange={e => setForm({...form, password: e.target.value})}
                                />
                            </div>
                        </div>
                        <button type="submit" className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-[#1E40AF] hover:bg-blue-800 focus:outline-none">
                            Sign In
                        </button>
                    </form>
                    <div className="mt-6 text-center">
                        <Link to="/register" className="text-sm font-medium text-[#10B981] hover:text-emerald-700">Create a procurement officer account</Link>
                    </div>
                </div>
            </div>
        </div>
    );
}