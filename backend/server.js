require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const { sequelize, User, Parcel, TrackingEvent } = require('./models');
const { v4: uuidv4 } = require('uuid');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Utility: estimate days remaining based on route length and current index
function estimateDaysRemaining(route, currentCity) {
  if (!route || route.length===0) return 5; // default
  const idx = route.findIndex(r => r.city === currentCity);
  const currentIndex = idx >= 0 ? idx : 0;
  const remaining = Math.max(0, route.length - 1 - currentIndex);
  // assume 1 day per hop by default
  return remaining;
}

// Create user
app.post('/api/users', async (req, res) => {
  try {
    const { name, email, phone } = req.body;
    const user = await User.create({ name, email, phone });
    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Book parcel (create) - accepts optional planned route array [{city, etaDaysFromNow}, ...]
app.post('/api/parcels', async (req, res) => {
  try {
    const { userId, sender_address, receiver_name, receiver_address, weight, route } = req.body;
    if (!sender_address || !receiver_name || !receiver_address) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    const tracking_code = 'ISIC-' + uuidv4().split('-')[0].toUpperCase();
    const initialCity = route && route.length ? route[0].city : sender_address.split(',')[0];
    const daysRemaining = estimateDaysRemaining(route || [], initialCity);
    const expectedDelivery = new Date(Date.now() + daysRemaining*24*60*60*1000);

    const parcel = await Parcel.create({
      tracking_code,
      userId: userId || null,
      sender_address,
      receiver_name,
      receiver_address,
      weight: weight || null,
      status: 'booked',
      current_city: initialCity,
      route: JSON.stringify(route || []),
      expected_delivery: expectedDelivery
    });
    await TrackingEvent.create({
      parcelId: parcel.id,
      status: 'booked',
      description: 'Parcel booked in system',
      city: initialCity
    });
    res.json(parcel);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get parcel by tracking code with events and ETA
app.get('/api/parcels/:code', async (req, res) => {
  try {
    const code = req.params.code;
    const parcel = await Parcel.findOne({ where: { tracking_code: code } });
    if (!parcel) return res.status(404).json({ error: 'Not found' });
    const events = await TrackingEvent.findAll({ where: { parcelId: parcel.id }, order: [['event_time', 'DESC']] });
    // compute ETA simple logic
    const route = parcel.route ? JSON.parse(parcel.route) : [];
    const daysRemaining = estimateDaysRemaining(route, parcel.current_city);
    const eta = new Date(Date.now() + daysRemaining*24*60*60*1000);
    res.json({ parcel, events, eta });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Add event (admin/system) - also can update current_city and recalc ETA
app.post('/api/parcels/:code/events', async (req, res) => {
  try {
    const code = req.params.code;
    const { status, description, city } = req.body;
    const parcel = await Parcel.findOne({ where: { tracking_code: code } });
    if (!parcel) return res.status(404).json({ error: 'Parcel not found' });
    const ev = await TrackingEvent.create({ parcelId: parcel.id, status, description, city });
    // update parcel status and city and ETA
    if (status) parcel.status = status;
    if (city) parcel.current_city = city;
    const route = parcel.route ? JSON.parse(parcel.route) : [];
    const daysRemaining = estimateDaysRemaining(route, parcel.current_city);
    parcel.expected_delivery = new Date(Date.now() + daysRemaining*24*60*60*1000);
    await parcel.save();
    res.json({ event: ev, parcel });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, async () => {
  console.log('Server running on', PORT);
  try {
    await sequelize.sync();
    console.log('Database synced');
  } catch (err) {
    console.error('DB sync error', err);
  }
});
