const express = require('express');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const app = express();
app.use(express.json());
app.use(cors());

// Supabase setup
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

const ADMIN_USERNAME = process.env.ADMIN_USERNAME;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
const JWT_SECRET = process.env.JWT_SECRET || 'secret';

console.log('Backend started');
console.log('Supabase connected:', supabaseUrl ? 'YES' : 'NO');

// Admin login
app.post('/api/admin-login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ success: false, error: 'Missing credentials' });
  }

  if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
    const token = jwt.sign({ username }, JWT_SECRET, { expiresIn: '24h' });
    
    return res.json({ 
      success: true, 
      token: token,
      message: 'Logged in' 
    });
  }

  res.status(401).json({ success: false, error: 'Invalid username or password' });
});

// Verify token
app.post('/api/admin-verify', (req, res) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ valid: false });
  }

  const token = authHeader.substring(7);

  try {
    jwt.verify(token, JWT_SECRET);
    return res.json({ valid: true });
  } catch (err) {
    return res.status(401).json({ valid: false });
  }
});

// Save order to Supabase
app.post('/api/orders', async (req, res) => {
  try {
    const order = req.body;

    const { data, error } = await supabase
      .from('orders')
      .insert([{
        tracking_id: order.trackingId,
        status: order.status,
        customer_name: order.customer.fullName,
        customer_phone: order.customer.phone,
        address: order.customer.address1,
        state: order.customer.state,
        pincode: order.customer.pincode,
        total: order.total,
        items: JSON.stringify(order.items),
        payment_method: order.paymentMethod,
        status_history: JSON.stringify(order.statusHistory)
      }]);

    if (error) {
      console.error('Supabase error:', error);
      return res.status(500).json({ success: false, error: error.message });
    }

    res.json({ success: true, data: data });
  } catch (err) {
    console.error('Error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get all orders
app.get('/api/orders', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      return res.status(500).json({ success: false, error: error.message });
    }

    res.json({ success: true, orders: data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Update order status
app.put('/api/orders/:trackingId', async (req, res) => {
  try {
    const { trackingId } = req.params;
    const { status, statusHistory } = req.body;

    const { data, error } = await supabase
      .from('orders')
      .update({ 
        status: status,
        status_history: JSON.stringify(statusHistory)
      })
      .eq('tracking_id', trackingId);

    if (error) {
      return res.status(500).json({ success: false, error: error.message });
    }

    res.json({ success: true, data: data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/admin-logout', (req, res) => {
  res.json({ success: true });
});

app.get('/health', (req, res) => {
  res.json({ status: 'OK', backend: 'working' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server on port ${PORT}`);
});
