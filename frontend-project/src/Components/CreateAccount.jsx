import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { KeyRound, User, IdCard } from 'lucide-react'; // Swapped IdentificationIcon out for IdCard
import api from '../apiAxios/apiAxios';
import toast from 'react-hot-toast';

export default function CreateAccount() {
    const [form, setForm] = useState({ userID: '', username: '', password: '' });
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/register', form);
            toast.success('Officer Registration Successful!');
            navigate('/login');
        } catch (err) {
            toast.error(err.response?.data?.error || 'Registration failed');
        }
    };

    return (
        <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-center py-12 sm:px-6 lg:px-8">
            <div className="sm:mx-auto w-full max-w-md">
                <h2 className="text-center text-3xl font-extrabold text-[#1F2937]">Register Officer</h2>
                <p className="mt-2 text-center text-sm text-gray-600">SupplyNet Ltd — Musanze District</p>
            </div>
            <div className="mt-8 sm:mx-auto w-full max-w-md">
                <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10 border border-gray-100">
                    <form className="space-y-5" onSubmit={handleSubmit}>
                        
                        {/* Officer ID Field */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Officer ID (Code)</label>
                            <div className="mt-1 relative rounded-md shadow-sm">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <IdCard className="h-5 w-5 text-gray-400" />
                                </div>
                                <input
                                    type="text" 
                                    required 
                                    placeholder="e.g., OFF-01"
                                    className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-[#1E40AF] focus:border-[#1E40AF]"
                                    onChange={e => setForm({...form, userID: e.target.value})}
                                />
                            </div>
                        </div>

                        {/* Username Field */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Username</label>
                            <div className="mt-1 relative rounded-md shadow-sm">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <User className="h-5 w-5 text-gray-400" />
                                </div>
                                <input
                                    type="text" 
                                    required
                                    placeholder="Username"
                                    className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-[#1E40AF] focus:border-[#1E40AF]"
                                    onChange={e => setForm({...form, username: e.target.value})}
                                />
                            </div>
                        </div>

                        {/* Password Field */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Password</label>
                            <div className="mt-1 relative rounded-md shadow-sm">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <KeyRound className="h-5 w-5 text-gray-400" />
                                </div>
                                <input
                                    type="password" 
                                    required
                                    placeholder="••••••••"
                                    className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-[#1E40AF] focus:border-[#1E40AF]"
                                    onChange={e => setForm({...form, password: e.target.value})}
                                />
                            </div>
                        </div>

                        {/* Submit Button */}
                        <button 
                            type="submit" 
                            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-[#10B981] hover:bg-emerald-600 focus:outline-none transition-colors"
                        >
                            Register Account
                        </button>
                    </form>

                    <div className="mt-4 text-center">
                        <Link to="/login" className="text-sm font-medium text-[#1E40AF] hover:text-blue-800">
                            Already have an account? Login
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}