const db = require('../config/db');

const Boarding = {
  getSummary: () => db.query('SELECT * FROM vw_boarding_summary'),

  getAll: () =>
    db.query(`
      SELECT bd.Boarding_ID, bd.Boarding_Time, bd.Boarding_Status,
             bp.Boarding_Group, bp.Issue_Time,
             CONCAT(p.First_Name,' ',p.Last_Name) AS Passenger_Name,
             f.Flight_Number,
             bd.BoardingPass_ID
      FROM boarding bd
      JOIN boarding_pass bp ON bd.BoardingPass_ID = bp.BoardingPass_ID
      JOIN check_in      ci ON bp.CheckIn_ID      = ci.CheckIn_ID
      JOIN booking       b  ON ci.Booking_ID       = b.Booking_ID
      JOIN passenger     p  ON b.Passenger_ID      = p.Passenger_ID
      JOIN flight        f  ON b.Flight_ID         = f.Flight_ID
      ORDER BY bd.Boarding_Time DESC
    `),

  getById: (id) =>
    db.query('SELECT * FROM boarding WHERE Boarding_ID = ?', [id]),

  create: ({ Boarding_Time, Boarding_Status, BoardingPass_ID }) =>
    db.query(
      'INSERT INTO boarding (Boarding_Time, Boarding_Status, BoardingPass_ID) VALUES (?,?,?)',
      [Boarding_Time || new Date(), Boarding_Status || 'Waiting', BoardingPass_ID]
    ),

  update: (id, { Boarding_Time, Boarding_Status, BoardingPass_ID }) =>
    db.query(
      'UPDATE boarding SET Boarding_Time=?, Boarding_Status=?, BoardingPass_ID=? WHERE Boarding_ID=?',
      [Boarding_Time, Boarding_Status, BoardingPass_ID, id]
    ),

  delete: (id) => db.query('DELETE FROM boarding WHERE Boarding_ID = ?', [id]),

  getAudit: () =>
    db.query('SELECT * FROM boarding_audit ORDER BY Changed_At DESC'),

  getStats: () =>
    db.query(`
      SELECT
        COUNT(*) AS total_boardings,
        SUM(Boarding_Status = 'Boarded') AS boarded,
        SUM(Boarding_Status = 'Missed')  AS missed,
        SUM(Boarding_Status = 'Waiting') AS waiting
      FROM boarding
    `),
};

module.exports = Boarding;
