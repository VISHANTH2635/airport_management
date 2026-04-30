const Booking = require('../models/bookingModel');

exports.getAll = async (req, res) => {
  try {
    const [rows] = await Booking.getAll();
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const [rows] = await Booking.getById(req.params.id);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Booking not found' });
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { Booking_Date, Travel_Class, Passenger_ID, Flight_ID } = req.body;
    if (!Booking_Date || !Travel_Class || !Passenger_ID || !Flight_ID)
      return res.status(400).json({ success: false, message: 'All fields are required' });
    const [result] = await Booking.create({ Booking_Date, Travel_Class, Passenger_ID, Flight_ID });
    res.status(201).json({ success: true, message: 'Booking created', id: result.insertId });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY')
      return res.status(409).json({ success: false, message: 'Passenger already booked on this flight' });
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const [result] = await Booking.update(req.params.id, req.body);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Booking not found' });
    res.json({ success: true, message: 'Booking updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.delete = async (req, res) => {
  try {
    const [result] = await Booking.delete(req.params.id);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Booking not found' });
    res.json({ success: true, message: 'Booking deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
