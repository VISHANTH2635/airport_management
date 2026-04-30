const Passenger = require('../models/passengerModel');

exports.getAll = async (req, res) => {
  try {
    const [rows] = await Passenger.getAll();
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const [rows] = await Passenger.getById(req.params.id);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Passenger not found' });
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { First_Name, Last_Name, Phone_Number, Date_of_Birth } = req.body;
    if (!First_Name || !Last_Name || !Phone_Number || !Date_of_Birth)
      return res.status(400).json({ success: false, message: 'All fields are required' });
    const [result] = await Passenger.create({ First_Name, Last_Name, Phone_Number, Date_of_Birth });
    res.status(201).json({ success: true, message: 'Passenger created', id: result.insertId });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const [result] = await Passenger.update(req.params.id, req.body);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Passenger not found' });
    res.json({ success: true, message: 'Passenger updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.delete = async (req, res) => {
  try {
    const [result] = await Passenger.delete(req.params.id);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Passenger not found' });
    res.json({ success: true, message: 'Passenger deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
