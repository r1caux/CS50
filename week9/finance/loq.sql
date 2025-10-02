CREATE TABLE transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
    user_id INTEGER NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    symbol TEXT NOT NULL,
    shares INTEGER NOT NULL CHECK (shares != 0),
    price NUMERIC NOT NULL CHECK (price >= 0),
    FOREIGN KEY (user_id) REFERENCES users (id)
);


CREATE INDEX idx_transactions_user_id ON transactions (user_id);
CREATE INDEX idx_transactions_symbol ON transactions (symbol);
CREATE INDEX idx_transactions_timestamp ON transactions (timestamp);

UPDATE users
    SET cash = ?
    WHERE id = ?;

SELECT symbol, SUM(shares) as total_shares, (SUM(price * shares) / SUM(shares)) as average_prices
        FROM transactions
        WHERE user_id = 9
        GROUP BY symbol
        HAVING total_shares > 0;

-- AAPL    APPLE INC
-- GOOGL   Alphabet Inc. Class A Common Stock
-- NFLX    NETFLIX INC
-- NVDA    NVIDIA CORP
