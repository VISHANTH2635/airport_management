-- ============================================================
-- AIRPORT MANAGEMENT SYSTEM - Normalized Schema (3NF)
-- ============================================================

CREATE DATABASE IF NOT EXISTS airport_management_new;
USE airport_management_new;

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS boarding_audit;
DROP TABLE IF EXISTS boarding;
DROP TABLE IF EXISTS boarding_pass;
DROP TABLE IF EXISTS check_in;
DROP TABLE IF EXISTS booking;
DROP TABLE IF EXISTS flight;
DROP TABLE IF EXISTS passenger;
DROP TABLE IF EXISTS staff;
DROP TABLE IF EXISTS check_in_counter;

-- Drop old normalization demo tables (kept separately, not in main flow)
DROP TABLE IF EXISTS airport_checkin_unf;
DROP TABLE IF EXISTS airport_checkin_1nf;
DROP TABLE IF EXISTS booking_2nf;
DROP TABLE IF EXISTS flight_2nf;
DROP TABLE IF EXISTS passenger_2nf;
DROP TABLE IF EXISTS checkin_3nf;
DROP TABLE IF EXISTS counter_3nf;
DROP TABLE IF EXISTS staff_3nf;

SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================
-- TABLE: passenger (3NF - atomic, no transitive deps)
-- ============================================================
CREATE TABLE passenger (
  Passenger_ID   INT          NOT NULL AUTO_INCREMENT,
  First_Name     VARCHAR(50)  NOT NULL,
  Last_Name      VARCHAR(50)  NOT NULL,
  Phone_Number   VARCHAR(15)  NOT NULL,
  Date_of_Birth  DATE         NOT NULL,
  PRIMARY KEY (Passenger_ID),
  UNIQUE KEY uq_phone (Phone_Number),
  CONSTRAINT chk_phone CHECK (Phone_Number REGEXP '^[0-9]{10}$')
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- TABLE: staff
-- ============================================================
CREATE TABLE staff (
  Staff_ID    INT         NOT NULL AUTO_INCREMENT,
  Staff_Name  VARCHAR(50) NOT NULL,
  Role        VARCHAR(30) NOT NULL,
  PRIMARY KEY (Staff_ID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- TABLE: check_in_counter
-- ============================================================
CREATE TABLE check_in_counter (
  Counter_ID     INT         NOT NULL AUTO_INCREMENT,
  Counter_Number VARCHAR(10) NOT NULL,
  Counter_Type   VARCHAR(20) NOT NULL,
  PRIMARY KEY (Counter_ID),
  UNIQUE KEY uq_counter_number (Counter_Number)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- TABLE: flight
-- ============================================================
CREATE TABLE flight (
  Flight_ID      INT         NOT NULL AUTO_INCREMENT,
  Flight_Number  VARCHAR(10) NOT NULL,
  Source         VARCHAR(50) NOT NULL,
  Destination    VARCHAR(50) NOT NULL,
  Departure_Time DATETIME    NOT NULL,
  PRIMARY KEY (Flight_ID),
  UNIQUE KEY uq_flight_number (Flight_Number),
  CONSTRAINT chk_src_dest CHECK (Source <> Destination)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- TABLE: booking
-- ============================================================
CREATE TABLE booking (
  Booking_ID    INT         NOT NULL AUTO_INCREMENT,
  Booking_Date  DATE        NOT NULL,
  Travel_Class  VARCHAR(20) NOT NULL,
  Passenger_ID  INT         NOT NULL,
  Flight_ID     INT         NOT NULL,
  PRIMARY KEY (Booking_ID),
  UNIQUE KEY uq_passenger_flight (Passenger_ID, Flight_ID),
  CONSTRAINT fk_booking_passenger FOREIGN KEY (Passenger_ID) REFERENCES passenger (Passenger_ID) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_booking_flight    FOREIGN KEY (Flight_ID)    REFERENCES flight    (Flight_ID)    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT chk_travel_class CHECK (Travel_Class IN ('Economy', 'Business', 'First'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- TABLE: check_in
-- ============================================================
CREATE TABLE check_in (
  CheckIn_ID   INT      NOT NULL AUTO_INCREMENT,
  CheckIn_Time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  Booking_ID   INT      NOT NULL,
  Counter_ID   INT      NOT NULL,
  Staff_ID     INT      NOT NULL,
  PRIMARY KEY (CheckIn_ID),
  UNIQUE KEY uq_booking_checkin (Booking_ID),
  CONSTRAINT fk_checkin_booking FOREIGN KEY (Booking_ID)  REFERENCES booking         (Booking_ID)  ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_checkin_counter FOREIGN KEY (Counter_ID)  REFERENCES check_in_counter (Counter_ID) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_checkin_staff   FOREIGN KEY (Staff_ID)    REFERENCES staff            (Staff_ID)   ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- TABLE: boarding_pass
-- ============================================================
CREATE TABLE boarding_pass (
  BoardingPass_ID INT         NOT NULL AUTO_INCREMENT,
  Boarding_Group  VARCHAR(10) NOT NULL,
  Issue_Time      DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CheckIn_ID      INT         NOT NULL,
  PRIMARY KEY (BoardingPass_ID),
  UNIQUE KEY uq_checkin_pass (CheckIn_ID),
  CONSTRAINT fk_pass_checkin FOREIGN KEY (CheckIn_ID) REFERENCES check_in (CheckIn_ID) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- TABLE: boarding
-- ============================================================
CREATE TABLE boarding (
  Boarding_ID     INT         NOT NULL AUTO_INCREMENT,
  Boarding_Time   DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  Boarding_Status VARCHAR(20) NOT NULL DEFAULT 'Waiting',
  BoardingPass_ID INT         NOT NULL,
  PRIMARY KEY (Boarding_ID),
  UNIQUE KEY uq_pass_boarding (BoardingPass_ID),
  CONSTRAINT fk_boarding_pass   FOREIGN KEY (BoardingPass_ID) REFERENCES boarding_pass (BoardingPass_ID) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT chk_boarding_status CHECK (Boarding_Status IN ('Boarded', 'Missed', 'Waiting'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- TABLE: boarding_audit (trigger-populated)
-- ============================================================
CREATE TABLE boarding_audit (
  Audit_ID        INT         NOT NULL AUTO_INCREMENT,
  BoardingPass_ID INT         NOT NULL,
  Old_Status      VARCHAR(20) DEFAULT NULL,
  New_Status      VARCHAR(20) NOT NULL,
  Changed_At      DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  Changed_By      VARCHAR(50) DEFAULT 'system',
  PRIMARY KEY (Audit_ID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- VIEW: vw_boarding_summary
-- ============================================================
CREATE OR REPLACE VIEW vw_boarding_summary AS
SELECT
  CONCAT(p.First_Name, ' ', p.Last_Name) AS Passenger_Name,
  f.Flight_Number,
  f.Source,
  f.Destination,
  f.Departure_Time,
  b.Travel_Class,
  bp.Boarding_Group,
  bd.Boarding_Status,
  c.CheckIn_Time,
  s.Staff_Name AS CheckIn_Staff
FROM passenger       p
JOIN booking         b  ON p.Passenger_ID  = b.Passenger_ID
JOIN flight          f  ON b.Flight_ID     = f.Flight_ID
JOIN check_in        c  ON b.Booking_ID    = c.Booking_ID
JOIN staff           s  ON c.Staff_ID      = s.Staff_ID
JOIN boarding_pass   bp ON c.CheckIn_ID    = bp.CheckIn_ID
JOIN boarding        bd ON bp.BoardingPass_ID = bd.BoardingPass_ID;

-- ============================================================
-- TRIGGER: auto-audit boarding status changes
-- ============================================================
DROP TRIGGER IF EXISTS trg_boarding_status_audit;
DELIMITER $$
CREATE TRIGGER trg_boarding_status_audit
AFTER UPDATE ON boarding
FOR EACH ROW
BEGIN
  IF OLD.Boarding_Status <> NEW.Boarding_Status THEN
    INSERT INTO boarding_audit (BoardingPass_ID, Old_Status, New_Status, Changed_At)
    VALUES (NEW.BoardingPass_ID, OLD.Boarding_Status, NEW.Boarding_Status, NOW());
  END IF;
END$$
DELIMITER ;

-- ============================================================
-- SEED DATA
-- ============================================================

INSERT INTO passenger (Passenger_ID, First_Name, Last_Name, Phone_Number, Date_of_Birth) VALUES
(1, 'Rahul',   'Sharma', '9876543210', '2002-05-12'),
(2, 'Ananya',  'Iyer',   '9123456789', '2001-11-20'),
(3, 'Arjun',   'Menon',  '9988776655', '2000-03-15'),
(4, 'Sneha',   'Reddy',  '9871234567', '2002-07-22'),
(5, 'Karthik', 'Nair',   '9123987654', '2001-12-05');

INSERT INTO staff (Staff_ID, Staff_Name, Role) VALUES
(1, 'Kumar',  'Check-In Officer'),
(2, 'Priya',  'Check-In Supervisor'),
(3, 'Ravi',   'Check-In Officer'),
(4, 'Meena',  'Boarding Officer'),
(5, 'Arvind', 'Supervisor');

INSERT INTO check_in_counter (Counter_ID, Counter_Number, Counter_Type) VALUES
(1, 'A1', 'Economy'),
(2, 'B1', 'Business'),
(3, 'C1', 'Economy'),
(4, 'D1', 'Business'),
(5, 'E1', 'Economy');

INSERT INTO flight (Flight_ID, Flight_Number, Source, Destination, Departure_Time) VALUES
(1, 'AI202', 'Chennai',   'Delhi',     '2026-05-10 09:30:00'),
(2, 'AI305', 'Mumbai',    'Bangalore', '2026-05-11 14:45:00'),
(3, 'AI410', 'Chennai',   'Hyderabad', '2026-05-12 10:15:00'),
(4, 'AI512', 'Delhi',     'Mumbai',    '2026-05-13 16:00:00'),
(5, 'AI678', 'Bangalore', 'Chennai',   '2026-05-14 08:20:00');

INSERT INTO booking (Booking_ID, Booking_Date, Travel_Class, Passenger_ID, Flight_ID) VALUES
(1, '2026-05-01', 'Economy',  1, 1),
(2, '2026-05-02', 'Business', 2, 2),
(3, '2026-05-03', 'Economy',  3, 3),
(4, '2026-05-04', 'Business', 4, 4),
(5, '2026-05-05', 'Economy',  5, 5);

INSERT INTO check_in (CheckIn_ID, CheckIn_Time, Booking_ID, Counter_ID, Staff_ID) VALUES
(1, '2026-05-10 07:30:00', 1, 1, 1),
(2, '2026-05-11 12:00:00', 2, 2, 2),
(3, '2026-05-12 08:00:00', 3, 3, 3),
(4, '2026-05-13 13:30:00', 4, 4, 2),
(5, '2026-05-14 06:45:00', 5, 5, 1);

INSERT INTO boarding_pass (BoardingPass_ID, Boarding_Group, Issue_Time, CheckIn_ID) VALUES
(1, 'G1', '2026-05-10 07:35:00', 1),
(2, 'G2', '2026-05-11 12:05:00', 2),
(3, 'G1', '2026-05-12 08:05:00', 3),
(4, 'G2', '2026-05-13 13:35:00', 4),
(5, 'G3', '2026-05-14 06:50:00', 5);

INSERT INTO boarding (Boarding_ID, Boarding_Time, Boarding_Status, BoardingPass_ID) VALUES
(1, '2026-05-10 09:00:00', 'Boarded', 1),
(2, '2026-05-11 14:30:00', 'Boarded', 2),
(3, '2026-05-12 10:00:00', 'Boarded', 3),
(4, '2026-05-13 15:30:00', 'Missed',  4),
(5, '2026-05-14 08:00:00', 'Boarded', 5);

INSERT INTO boarding_audit (BoardingPass_ID, Old_Status, New_Status, Changed_At) VALUES
(4, 'Boarded', 'Missed', '2026-05-13 16:00:00');
