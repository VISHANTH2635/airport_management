const Boarding = require('../models/boardingModel');

exports.getSummary = async (req, res) => {
  try {
    const [rows] = await Boarding.getSummary();
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getAll = async (req, res) => {
  try {
    const [rows] = await Boarding.getAll();
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const [rows] = await Boarding.getById(req.params.id);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Boarding record not found' });
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { Boarding_Time, Boarding_Status, BoardingPass_ID } = req.body;
    if (!BoardingPass_ID)
      return res.status(400).json({ success: false, message: 'BoardingPass_ID is required' });
    const [result] = await Boarding.create({ Boarding_Time, Boarding_Status, BoardingPass_ID });
    res.status(201).json({ success: true, message: 'Boarding record created', id: result.insertId });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const [result] = await Boarding.update(req.params.id, req.body);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Boarding record not found' });
    res.json({ success: true, message: 'Boarding status updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.delete = async (req, res) => {
  try {
    const [result] = await Boarding.delete(req.params.id);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Boarding record not found' });
    res.json({ success: true, message: 'Boarding record deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getAudit = async (req, res) => {
  try {
    const [rows] = await Boarding.getAudit();
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getStats = async (req, res) => {
  try {
    const [rows] = await Boarding.getStats();
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
