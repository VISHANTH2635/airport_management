const db = require('../config/db');

const Passenger = {
  getAll: () => db.query('SELECT * FROM passenger ORDER BY Passenger_ID'),

  getById: (id) => db.query('SELECT * FROM passenger WHERE Passenger_ID = ?', [id]),

  create: ({ First_Name, Last_Name, Phone_Number, Date_of_Birth }) =>
    db.query(
      'INSERT INTO passenger (First_Name, Last_Name, Phone_Number, Date_of_Birth) VALUES (?,?,?,?)',
      [First_Name, Last_Name, Phone_Number, Date_of_Birth]
    ),

  update: (id, { First_Name, Last_Name, Phone_Number, Date_of_Birth }) =>
    db.query(
      'UPDATE passenger SET First_Name=?, Last_Name=?, Phone_Number=?, Date_of_Birth=? WHERE Passenger_ID=?',
      [First_Name, Last_Name, Phone_Number, Date_of_Birth, id]
    ),

  delete: (id) => db.query('DELETE FROM passenger WHERE Passenger_ID = ?', [id]),
};

module.exports = Passenger;
