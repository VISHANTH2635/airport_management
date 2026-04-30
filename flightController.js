const db = require('../config/db');

const Flight = {
  getAll: () => db.query('SELECT * FROM flight ORDER BY Departure_Time'),

  getById: (id) => db.query('SELECT * FROM flight WHERE Flight_ID = ?', [id]),

  create: ({ Flight_Number, Source, Destination, Departure_Time }) =>
    db.query(
      'INSERT INTO flight (Flight_Number, Source, Destination, Departure_Time) VALUES (?,?,?,?)',
      [Flight_Number, Source, Destination, Departure_Time]
    ),

  update: (id, { Flight_Number, Source, Destination, Departure_Time }) =>
    db.query(
      'UPDATE flight SET Flight_Number=?, Source=?, Destination=?, Departure_Time=? WHERE Flight_ID=?',
      [Flight_Number, Source, Destination, Departure_Time, id]
    ),

  delete: (id) => db.query('DELETE FROM flight WHERE Flight_ID = ?', [id]),
};

module.exports = Flight;
