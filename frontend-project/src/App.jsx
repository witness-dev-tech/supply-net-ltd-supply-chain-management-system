import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Login from './Components/Login';
import CreateAccount from './Components/CreateAccount';
import ProtectedRoute from './Components/ProtectedRoute';
import Dashboard from './Components/Dashboard';
import Supplier from './Components/Supplier';
import Shipment from './Components/Shipment';
import Delivery from './Components/Delivery';
import Report from './Components/Report';
import NavBar from './Components/NavBar';

function App() {
    return (
        <Router>
            <Toaster position="top-right" reverseOrder={false} />
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<CreateAccount />} />
                
                {/* Protected Layout Routes */}
                <Route path="/" element={<ProtectedRoute><NavBar /></ProtectedRoute>}>
                    <Route index element={<Navigate to="/dashboard" replace />} />
                    <Route path="dashboard" element={<Dashboard />} />
                    <Route path="suppliers" element={<Supplier />} />
                    <Route path="shipments" element={<Shipment />} />
                    <Route path="deliveries" element={<Delivery />} />
                    <Route path="reports" element={<Report />} />
                </Route>
            </Routes>
        </Router>
    );
}

export default App;