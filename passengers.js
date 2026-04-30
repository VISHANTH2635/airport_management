const Flight = require('../models/flightModel');

exports.getAll = async (req, res) => {
  try {
    const [rows] = await Flight.getAll();
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const [rows] = await Flight.getById(req.params.id);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Flight not found' });
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { Flight_Number, Source, Destination, Departure_Time } = req.body;
    if (!Flight_Number || !Source || !Destination || !Departure_Time)
      return res.status(400).json({ success: false, message: 'All fields are required' });
    const [result] = await Flight.create({ Flight_Number, Source, Destination, Departure_Time });
    res.status(201).json({ success: true, message: 'Flight created', id: result.insertId });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const [result] = await Flight.update(req.params.id, req.body);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Flight not found' });
    res.json({ success: true, message: 'Flight updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.delete = async (req, res) => {
  try {
    const [result] = await Flight.delete(req.params.id);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Flight not found' });
    res.json({ success: true, message: 'Flight deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
