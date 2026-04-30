const db = require('../config/db');

const Booking = {
  getAll: () =>
    db.query(`
      SELECT b.Booking_ID, b.Booking_Date, b.Travel_Class,
             CONCAT(p.First_Name,' ',p.Last_Name) AS Passenger_Name,
             f.Flight_Number, f.Source, f.Destination, f.Departure_Time,
             b.Passenger_ID, b.Flight_ID
      FROM booking b
      JOIN passenger p ON b.Passenger_ID = p.Passenger_ID
      JOIN flight    f ON b.Flight_ID    = f.Flight_ID
      ORDER BY b.Booking_Date DESC
    `),

  getById: (id) =>
    db.query(`
      SELECT b.*, CONCAT(p.First_Name,' ',p.Last_Name) AS Passenger_Name,
             f.Flight_Number, f.Source, f.Destination
      FROM booking b
      JOIN passenger p ON b.Passenger_ID = p.Passenger_ID
      JOIN flight    f ON b.Flight_ID    = f.Flight_ID
      WHERE b.Booking_ID = ?
    `, [id]),

  create: ({ Booking_Date, Travel_Class, Passenger_ID, Flight_ID }) =>
    db.query(
      'INSERT INTO booking (Booking_Date, Travel_Class, Passenger_ID, Flight_ID) VALUES (?,?,?,?)',
      [Booking_Date, Travel_Class, Passenger_ID, Flight_ID]
    ),

  update: (id, { Booking_Date, Travel_Class, Passenger_ID, Flight_ID }) =>
    db.query(
      'UPDATE booking SET Booking_Date=?, Travel_Class=?, Passenger_ID=?, Flight_ID=? WHERE Booking_ID=?',
      [Booking_Date, Travel_Class, Passenger_ID, Flight_ID, id]
    ),

  delete: (id) => db.query('DELETE FROM booking WHERE Booking_ID = ?', [id]),
};

module.exports = Booking;
