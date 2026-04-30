const CheckIn = require('../models/checkInModel');

exports.getAll = async (req, res) => {
  try {
    const [rows] = await CheckIn.getAll();
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const [rows] = await CheckIn.getById(req.params.id);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Check-in not found' });
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { CheckIn_Time, Booking_ID, Counter_ID, Staff_ID } = req.body;
    if (!Booking_ID || !Counter_ID || !Staff_ID)
      return res.status(400).json({ success: false, message: 'Booking_ID, Counter_ID, Staff_ID are required' });
    const [result] = await CheckIn.create({ CheckIn_Time, Booking_ID, Counter_ID, Staff_ID });
    res.status(201).json({ success: true, message: 'Check-in created', id: result.insertId });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY')
      return res.status(409).json({ success: false, message: 'Booking already checked in' });
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const [result] = await CheckIn.update(req.params.id, req.body);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Check-in not found' });
    res.json({ success: true, message: 'Check-in updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.delete = async (req, res) => {
  try {
    const [result] = await CheckIn.delete(req.params.id);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Check-in not found' });
    res.json({ success: true, message: 'Check-in deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
