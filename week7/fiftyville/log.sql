-- Keep a log of any SQL queries you execute as you solve the mystery.

/* Crime Scene Report from 28. July on Humphrey Street */
SELECT description
FROM crime_scene_reports
WHERE year = 2024 AND month = 7 AND day = 28
AND street = 'Humphrey Street'
AND description LIKE '%CS50%';
    -- Theft of the CS50 duck took place at 10:15am at the Humphrey Street bakery. Interviews were conducted today with three witnesses who were present at the time – each of their interview transcripts mentions the bakery.
    -- Theft: 10:15am
    -- Humphrey Street bakery.
    -- Three witnesses - their interview transcripts mentions the bakery

/* Interviews mentioning Humphrey Street bakery */
SELECT name, transcript
FROM interviews
WHERE transcript LIKE '%bakery%' AND transcript LIKE '%thief%';
    -- Ruth: Sometime within ten minutes of the theft, I saw the thief get into a car in the bakery parking lot and drive away. If you have security footage from the bakery parking lot, you might want to look for cars that left the parking lot in that time frame.
    -- Eugene: I don't know the thief's name, but it was someone I recognized. Earlier this morning, before I arrived at Emma's bakery, I was walking by the ATM on Leggett Street and saw the thief there withdrawing some money.
    -- Raymond: As the thief was leaving the bakery, they called someone who talked to them for less than a minute. In the call, I heard the thief say that they were planning to take the earliest flight out of Fiftyville tomorrow. The thief then asked the person on the other end of the phone to purchase the flight ticket.

/* Cars that left parking lot (bakery_security_logs) within 10 min after theft --> 10:15 to 10:25 */
SELECT minute, license_plate
FROM bakery_security_logs
WHERE year = 2024 AND month = 7 AND day = 28 AND hour = 10 AND minute >= 15 AND minute <= 25 -- minute BETWEEN 15 AND 25
AND activity = 'exit';
    /*
    +--------+---------------+
    | minute | license_plate |
    +--------+---------------+
    | 16     | 5P2BI95       |
    | 18     | 94KL13X       |
    | 18     | 6P58WS2       |
    | 19     | 4328GD8       |
    | 20     | G412CB7       |
    | 21     | L93JTIZ       |
    | 23     | 322W7JE       |
    | 23     | 0NTHK55       |
    +--------+---------------+
    */

/* ATM transactions on Legget Street (thief withdrew money)*/
SELECT account_number, amount
FROM atm_transactions
WHERE year = 2024 AND month = 7 AND day = 28
AND atm_location = 'Leggett Street'
AND transaction_type = 'withdraw';
    /*
    +----------------+--------+
    | account_number | amount |
    +----------------+--------+
    | 28500762       | 48     |
    | 28296815       | 20     |
    | 76054385       | 60     |
    | 49610011       | 50     |
    | 16153065       | 80     |
    | 25506511       | 20     |
    | 81061156       | 30     |
    | 26013199       | 35     |
    +----------------+--------+
    */
/* ATM transactions account_number linked to person_id */
SELECT bank.person_id
FROM atm_transactions atm
JOIN bank_accounts bank ON bank.account_number = atm.account_number
WHERE year = 2024 AND month = 7 AND day = 28
AND atm_location = 'Leggett Street'
AND transaction_type = 'withdraw';



/* Phone Call less < 1 min. around 10:15. */
SELECT caller, receiver
FROM phone_calls
WHERE year = 2024 AND month = 7 AND day = 28
AND duration <= 60;
    /*
    +----------------+----------------+
    |     caller     |    receiver    |
    +----------------+----------------+
    | (130) 555-0289 | (996) 555-8899 |
    | (499) 555-9472 | (892) 555-8872 |
    | (367) 555-5533 | (375) 555-8161 |
    | (609) 555-5876 | (389) 555-5198 |
    | (499) 555-9472 | (717) 555-1342 |
    | (286) 555-6063 | (676) 555-6554 |
    | (770) 555-1861 | (725) 555-3243 |
    | (031) 555-6622 | (910) 555-3251 |
    | (826) 555-1652 | (066) 555-9701 |
    | (338) 555-6650 | (704) 555-2131 |
    +----------------+----------------+
    */

/* earliest flight from Fiftyville (CSF, id:8) tomorrow, flight ticket */

SELECT hour, minute, orig.full_name, orig.abbreviation, dest.full_name, dest.city, dest.abbreviation
FROM flights
JOIN airports dest ON flights.destination_airport_id = dest.id
JOIN airports orig ON flights.origin_airport_id = orig.id
WHERE orig.abbreviation = 'CSF'
AND year = 2024 AND month = 7 AND day = 29
ORDER BY flights.hour
LIMIT 1;
    /*
    +------+--------+-----------------------------+--------------+-------------------+---------------+--------------+
    | hour | minute |          full_name          | abbreviation |     full_name     |     city      | abbreviation |
    +------+--------+-----------------------------+--------------+-------------------+---------------+--------------+
    | 8    | 20     | Fiftyville Regional Airport | CSF          | LaGuardia Airport | New York City | LGA          |
    +------+--------+-----------------------------+--------------+-------------------+---------------+--------------+
    */
/* People on this flight */
SELECT *
FROM passengers
WHERE flight_id =
    (SELECT flights.id
    FROM flights
    JOIN airports dest ON flights.destination_airport_id = dest.id
    JOIN airports orig ON flights.origin_airport_id = orig.id
    WHERE orig.abbreviation = 'CSF'
    AND year = 2024 AND month = 7 AND day = 29
    ORDER BY flights.hour
    LIMIT 1)
;
    /*
    +-----------+-----------------+------+
    | flight_id | passport_number | seat |
    +-----------+-----------------+------+
    | 36        | 7214083635      | 2A   |
    | 36        | 1695452385      | 3B   |
    | 36        | 5773159633      | 4A   |
    | 36        | 1540955065      | 5C   |
    | 36        | 8294398571      | 6C   |
    | 36        | 1988161715      | 6D   |
    | 36        | 9878712108      | 7A   |
    | 36        | 8496433585      | 7B   |
    +-----------+-----------------+------+
*/

-- List of suspects for the thief
-- People with a license plate that matches
-- People with a phone number that matches
-- People with a passport_number that matches
SELECT *
FROM people
WHERE license_plate IN
    (SELECT license_plate
    FROM bakery_security_logs
    WHERE year = 2024 AND month = 7 AND day = 28 AND hour = 10 AND minute >= 15 AND minute <= 25
    AND activity = 'exit')
AND phone_number IN
    (SELECT caller
    FROM phone_calls
    WHERE year = 2024 AND month = 7 AND day = 28
    AND duration <= 60)
AND passport_number IN
    (SELECT passport_number
    FROM passengers
    WHERE flight_id =
        (SELECT flights.id
        FROM flights
        JOIN airports dest ON flights.destination_airport_id = dest.id
        JOIN airports orig ON flights.origin_airport_id = orig.id
        WHERE orig.abbreviation = 'CSF'
        AND year = 2024 AND month = 7 AND day = 29
        ORDER BY flights.hour
        LIMIT 1))
AND id IN
    (SELECT bank.person_id
    FROM atm_transactions atm
    JOIN bank_accounts bank ON bank.account_number = atm.account_number
    WHERE year = 2024 AND month = 7 AND day = 28
    AND atm_location = 'Leggett Street'
    AND transaction_type = 'withdraw')
;
    /*
    +--------+-------+----------------+-----------------+---------------+
    |   id   | name  |  phone_number  | passport_number | license_plate |
    +--------+-------+----------------+-----------------+---------------+
    | 686048 | Bruce | (367) 555-5533 | 5773159633      | 94KL13X       |
    +--------+-------+----------------+-----------------+---------------+
    */

-- List of suspects for the ACCOMPLICE
SELECT name
FROM people
WHERE phone_number =
    (SELECT receiver
    FROM phone_calls
    WHERE year = 2024 AND month = 7 AND day = 28
    AND duration <= 60
    AND caller =
        (SELECT phone_number
        FROM people
        WHERE name = 'Bruce'))
;
    /*
    +----------------+----------------+
    |     caller     |    receiver    |
    +----------------+----------------+
    | (130) 555-0289 | (996) 555-8899 |
    | (499) 555-9472 | (892) 555-8872 |
    | (367) 555-5533 | (375) 555-8161 |
    | (609) 555-5876 | (389) 555-5198 |
    | (499) 555-9472 | (717) 555-1342 |
    | (286) 555-6063 | (676) 555-6554 |
    | (770) 555-1861 | (725) 555-3243 |
    | (031) 555-6622 | (910) 555-3251 |
    | (826) 555-1652 | (066) 555-9701 |
    | (338) 555-6650 | (704) 555-2131 |
    +----------------+----------------+
    */



/* SINGLE MASTER QUERY */

SELECT
  thief.name AS thief_name,
  destination.city AS escape_city,
  accomplice.name AS accomplice_name
FROM people AS thief
JOIN bank_accounts ON thief.id = bank_accounts.person_id
JOIN atm_transactions ON bank_accounts.account_number = atm_transactions.account_number
JOIN bakery_security_logs ON thief.license_plate = bakery_security_logs.license_plate
JOIN phone_calls ON thief.phone_number = phone_calls.caller
JOIN people AS accomplice ON phone_calls.receiver = accomplice.phone_number
JOIN passengers ON thief.passport_number = passengers.passport_number
JOIN flights ON passengers.flight_id = flights.id
JOIN airports AS destination ON flights.destination_airport_id = destination.id
WHERE
  atm_transactions.atm_location = 'Leggett Street'
  AND atm_transactions.year = 2024 AND atm_transactions.month = 7 AND atm_transactions.day = 28
  AND bakery_security_logs.year = 2024 AND bakery_security_logs.month = 7
  AND bakery_security_logs.day = 28 AND bakery_security_logs.hour = 10
  AND bakery_security_logs.minute BETWEEN 15 AND 25
  AND phone_calls.year = 2024 AND phone_calls.month = 7 AND phone_calls.day = 28
  AND phone_calls.duration < 60
  AND flights.origin_airport_id = (
    SELECT id FROM airports WHERE city = 'Fiftyville'
  )
  AND flights.year = 2024 AND flights.month = 7 AND flights.day = 29
  AND flights.hour = (
    SELECT MIN(hour)
    FROM flights
    WHERE origin_airport_id = 8 AND year = 2024 AND month = 7 AND day = 29
  )
LIMIT 1;
