const express = require('express');
const session = require('express-session');
const mysql = require('mysql2');
const bcrypt = require('bcrypt');
const cors = require('cors');

const app = express();
const PORT = 5000;

// ==========================================
// 1. MIDDLEWARE & DATABASE SETUP
// ==========================================
app.use(express.json());
app.use(cors({
    origin: 'http://localhost:5173', // Update to match your frontend port
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true 
}));

app.use(session({
    secret: 'super_secret_session_key_change_me',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false, httpOnly: true, maxAge: 1000 * 60 * 60 * 2 }
}));

const db = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'scms',
    waitForConnections: true,
    connectionLimit: 10
}).promise();

// Middleware to protect routes
const requireAuth = (req, res, next) => {
    if (!req.session.user) {
        return res.status(401).json({ error: "Unauthorized. Please log in first." });
    }
    next();
};

// ==========================================
// 2. AUTHENTICATION ROUTES (Brief)
// ==========================================
app.post('/api/register', async (req, res) => {
    const { userID, username, password } = req.body;
    try {
        const passwordHash = await bcrypt.hash(password, 10);
        await db.execute('INSERT INTO Users (userID, username, passwordHash) VALUES (?, ?, ?)', [userID, username, passwordHash]);
        res.status(201).json({ message: "Registered successfully" });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;
    try {
        const [rows] = await db.execute('SELECT * FROM Users WHERE username = ?', [username]);
        if (rows.length === 0 || !(await bcrypt.compare(password, rows[0].passwordHash))) {
            return res.status(401).json({ error: "Invalid credentials" });
        }
        req.session.user = { id: rows[0].userID, username: rows[0].username };
        res.status(200).json({ message: "Logged in", user: req.session.user });
    } catch (err) { res.status(500).json({ error: err.message }); }
});
// --- USER LOGOUT ---
app.post('/api/logout', (req, res) => {
    // 1. Destroy the session in the database/memory store
    req.session.destroy((err) => {
        if (err) {
            console.error("Session destruction error:", err);
            return res.status(500).json({ error: "Failed to cleanly log out of session store." });
        }
        
        // 2. Clear the cookie from the browser client
        // 'connect.sid' is the default cookie name used by express-session
        res.clearCookie('connect.sid', {
            path: '/',
            httpOnly: true,
            secure: false, // Set to true if you deploy using production HTTPS
            sameSite: 'lax'
        });

        // 3. Send successful status code back to your React app
        res.status(200).json({ message: "Logged out successfully from SupplyNet Ltd." });
    });
});
// ==========================================
// 3. CRUD OPERATIONS: SUPPLIER
// ==========================================

// CREATE Supplier
app.post('/api/suppliers', requireAuth, async (req, res) => {
    const { supplierCode, supplierName, telephone, address, email } = req.body;
    try {
        const query = 'INSERT INTO Supplier (supplierCode, supplierName, telephone, address, email) VALUES (?, ?, ?, ?, ?)';
        await db.execute(query, [supplierCode, supplierName, telephone, address, email]);
        res.status(201).json({ message: "Supplier created successfully" });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// READ All Suppliers
app.get('/api/suppliers', requireAuth, async (req, res) => {
    try {
        const [rows] = await db.execute('SELECT * FROM Supplier');
        res.status(200).json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// READ Single Supplier
app.get('/api/suppliers/:id', requireAuth, async (req, res) => {
    try {
        const [rows] = await db.execute('SELECT * FROM Supplier WHERE supplierCode = ?', [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ error: "Supplier not found" });
        res.status(200).json(rows[0]);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// UPDATE Supplier
app.put('/api/suppliers/:id', requireAuth, async (req, res) => {
    const { supplierName, telephone, address, email } = req.body;
    try {
        const query = 'UPDATE Supplier SET supplierName = ?, telephone = ?, address = ?, email = ? WHERE supplierCode = ?';
        await db.execute(query, [supplierName, telephone, address, email, req.params.id]);
        res.status(200).json({ message: "Supplier updated successfully" });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// DELETE Supplier
app.delete('/api/suppliers/:id', requireAuth, async (req, res) => {
    try {
        await db.execute('DELETE FROM Supplier WHERE supplierCode = ?', [req.params.id]);
        res.status(200).json({ message: "Supplier deleted successfully" });
    } catch (err) { res.status(500).json({ error: err.message }); }
});


// ==========================================
// 4. CRUD OPERATIONS: SHIPMENT
// ==========================================

// CREATE Shipment (Tracked to logged-in user)
app.post('/api/shipments', requireAuth, async (req, res) => {
    const { shipmentNumber, shipmentDate, shipmentStatus, destination, supplierCode } = req.body;
    const managedBy = req.session.user.id; 
    try {
        const query = 'INSERT INTO Shipment (shipmentNumber, shipmentDate, shipmentStatus, destination, supplierCode, managedBy) VALUES (?, ?, ?, ?, ?, ?)';
        await db.execute(query, [shipmentNumber, shipmentDate, shipmentStatus, destination, supplierCode, managedBy]);
        res.status(201).json({ message: "Shipment created successfully" });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// READ All Shipments
app.get('/api/shipments', requireAuth, async (req, res) => {
    try {
        const [rows] = await db.execute('SELECT * FROM Shipment');
        res.status(200).json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// READ Single Shipment
app.get('/api/shipments/:id', requireAuth, async (req, res) => {
    try {
        const [rows] = await db.execute('SELECT * FROM Shipment WHERE shipmentNumber = ?', [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ error: "Shipment not found" });
        res.status(200).json(rows[0]);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// UPDATE Shipment
app.put('/api/shipments/:id', requireAuth, async (req, res) => {
    const { shipmentDate, shipmentStatus, destination, supplierCode } = req.body;
    try {
        const query = 'UPDATE Shipment SET shipmentDate = ?, shipmentStatus = ?, destination = ?, supplierCode = ? WHERE shipmentNumber = ?';
        await db.execute(query, [shipmentDate, shipmentStatus, destination, supplierCode, req.params.id]);
        res.status(200).json({ message: "Shipment updated successfully" });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// DELETE Shipment
app.delete('/api/shipments/:id', requireAuth, async (req, res) => {
    try {
        await db.execute('DELETE FROM Shipment WHERE shipmentNumber = ?', [req.params.id]);
        res.status(200).json({ message: "Shipment deleted successfully" });
    } catch (err) { res.status(500).json({ error: err.message }); }
});


// ==========================================
// 5. CRUD OPERATIONS: DELIVERY
// ==========================================

// CREATE Delivery
app.post('/api/deliveries', requireAuth, async (req, res) => {
    const { deliveryCode, deliveryDate, quantityDelivered, deliveryStatus, shipmentNumber } = req.body;
    try {
        const query = 'INSERT INTO Delivery (deliveryCode, deliveryDate, quantityDelivered, deliveryStatus, shipmentNumber) VALUES (?, ?, ?, ?, ?)';
        await db.execute(query, [deliveryCode, deliveryDate, quantityDelivered, deliveryStatus, shipmentNumber]);
        res.status(201).json({ message: "Delivery recorded successfully" });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// READ All Deliveries
app.get('/api/deliveries', requireAuth, async (req, res) => {
    try {
        const [rows] = await db.execute('SELECT * FROM Delivery');
        res.status(200).json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// READ Single Delivery
app.get('/api/deliveries/:id', requireAuth, async (req, res) => {
    try {
        const [rows] = await db.execute('SELECT * FROM Delivery WHERE deliveryCode = ?', [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ error: "Delivery record not found" });
        res.status(200).json(rows[0]);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// UPDATE Delivery
app.put('/api/deliveries/:id', requireAuth, async (req, res) => {
    const { deliveryDate, quantityDelivered, deliveryStatus, shipmentNumber } = req.body;
    try {
        const query = 'UPDATE Delivery SET deliveryDate = ?, quantityDelivered = ?, deliveryStatus = ?, shipmentNumber = ? WHERE deliveryCode = ?';
        await db.execute(query, [deliveryDate, quantityDelivered, deliveryStatus, shipmentNumber, req.params.id]);
        res.status(200).json({ message: "Delivery record updated successfully" });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// DELETE Delivery
app.delete('/api/deliveries/:id', requireAuth, async (req, res) => {
    try {
        await db.execute('DELETE FROM Delivery WHERE deliveryCode = ?', [req.params.id]);
        res.status(200).json({ message: "Delivery record deleted successfully" });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// ==========================================
// 6. ANALYTICS & REPORTING ENDPOINTS
// ==========================================

// --- SHIPMENT REPORTS ---
// Endpoint: GET /api/reports/shipments?type=daily (or weekly, monthly)
app.get('/api/reports/shipments', requireAuth, async (req, res) => {
    const reportType = req.query.type || 'daily';
    let dateFilter = '';
    let groupBy = '';

    // Dynamically adjust SQL based on the requested time bucket
    if (reportType === 'daily') {
        dateFilter = 'DATE_SUB(CURDATE(), INTERVAL 7 DAY)'; // Look back 7 days
        groupBy = 'DATE(shipmentDate)';
    } else if (reportType === 'weekly') {
        dateFilter = 'DATE_SUB(CURDATE(), INTERVAL 8 WEEK)'; // Look back 8 weeks
        groupBy = 'CONCAT(YEAR(shipmentDate), "-W", WEEK(shipmentDate))';
    } else if (reportType === 'monthly') {
        dateFilter = 'DATE_SUB(CURDATE(), INTERVAL 6 MONTH)'; // Look back 6 months
        groupBy = 'DATE_FORMAT(shipmentDate, "%Y-%m")';
    } else {
        return res.status(400).json({ error: "Invalid report type. Use 'daily', 'weekly', or 'monthly'." });
    }

    try {
        const query = `
            SELECT 
                ${groupBy} AS timePeriod,
                shipmentStatus,
                COUNT(shipmentNumber) AS totalShipments,
                COUNT(DISTINCT supplierCode) AS uniqueSuppliersInvolved
            FROM Shipment
            WHERE shipmentDate >= ${dateFilter}
            GROUP BY ${groupBy}, shipmentStatus
            ORDER BY timePeriod DESC, totalShipments DESC
        `;
        
        const [reportData] = await db.execute(query);
        res.status(200).json({ reportType, data: reportData });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to generate shipment report." });
    }
});


// --- DELIVERY PERFORMANCE REPORTS ---
// Endpoint: GET /api/reports/deliveries?type=weekly
app.get('/api/reports/deliveries', requireAuth, async (req, res) => {
    const reportType = req.query.type || 'daily';
    let dateFilter = '';
    let groupBy = '';

    if (reportType === 'daily') {
        dateFilter = 'DATE_SUB(CURDATE(), INTERVAL 7 DAY)';
        groupBy = 'DATE(deliveryDate)';
    } else if (reportType === 'weekly') {
        dateFilter = 'DATE_SUB(CURDATE(), INTERVAL 8 WEEK)';
        groupBy = 'CONCAT(YEAR(deliveryDate), "-W", WEEK(deliveryDate))';
    } else if (reportType === 'monthly') {
        dateFilter = 'DATE_SUB(CURDATE(), INTERVAL 12 MONTH)'; // 1 Year lookback
        groupBy = 'DATE_FORMAT(deliveryDate, "%Y-%m")';
    }

    try {
        const query = `
            SELECT 
                ${groupBy} AS timePeriod,
                deliveryStatus,
                COUNT(deliveryCode) AS totalDeliveries,
                SUM(quantityDelivered) AS totalUnitsDelivered
            FROM Delivery
            WHERE deliveryDate >= ${dateFilter}
            GROUP BY ${groupBy}, deliveryStatus
            ORDER BY timePeriod DESC
        `;
        
        const [reportData] = await db.execute(query);
        res.status(200).json({ reportType, data: reportData });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to generate delivery report." });
    }
});


// --- MASTER SUPPLIER ACTIVITY REPORT ---
// Endpoint: GET /api/reports/suppliers
app.get('/api/reports/suppliers', requireAuth, async (req, res) => {
    try {
        // This provides an overall summary of how active each supplier is
        const query = `
            SELECT 
                s.supplierCode,
                s.supplierName,
                COUNT(DISTINCT sh.shipmentNumber) AS totalShipmentsSent,
                COUNT(DISTINCT d.deliveryCode) AS totalSuccessfulDeliveries
            FROM Supplier s
            LEFT JOIN Shipment sh ON s.supplierCode = sh.supplierCode
            LEFT JOIN Delivery d ON sh.shipmentNumber = d.shipmentNumber AND d.deliveryStatus = 'Delivered'
            GROUP BY s.supplierCode, s.supplierName
            ORDER BY totalShipmentsSent DESC
        `;
        const [supplierReport] = await db.execute(query);
        res.status(200).json(supplierReport);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to generate supplier activity report." });
    }
});

app.listen(PORT, () => console.log(`Full CRUD Server live on port ${PORT}`));