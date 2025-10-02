import os

from cs50 import SQL
from flask import Flask, flash, redirect, render_template, request, session
from flask_session import Session
from werkzeug.security import check_password_hash, generate_password_hash

from helpers import apology, login_required, lookup, usd

# Configure application
app = Flask(__name__)

# Custom filter
app.jinja_env.filters["usd"] = usd

# Configure session to use filesystem (instead of signed cookies)
app.config["SESSION_PERMANENT"] = False
app.config["SESSION_TYPE"] = "filesystem"
Session(app)

# Configure CS50 Library to use SQLite database
db = SQL("sqlite:///finance.db")


@app.after_request
def after_request(response):
    """Ensure responses aren't cached"""
    response.headers["Cache-Control"] = "no-cache, no-store, must-revalidate"
    response.headers["Expires"] = 0
    response.headers["Pragma"] = "no-cache"
    return response


@app.route("/")
@login_required
def index():
    """Show portfolio of stocks"""
    # 1. Get all symbols the user owns and total shares per symbol
    rows = db.execute("""
        SELECT symbol, SUM(shares) as total_shares, (SUM(price * shares) / SUM(shares)) as average_prices
        FROM transactions
        WHERE user_id = ?
        GROUP BY symbol
        HAVING total_shares > 0
        """, session["user_id"])

    # 2. Build a portfolio list with current price, total value, etc.
    portfolio = []
    total_stocks_value = 0

    for row in rows:
        symbol = row["symbol"]
        shares = row["total_shares"]
        quote = lookup(symbol)

        if quote:
            current_price = quote["price"]
            total_value = shares * current_price
            total_stocks_value += total_value

            portfolio.append({
                "symbol": symbol,
                "name": quote["name"],
                "shares": shares,
                "price": usd(current_price),
                "total": usd(total_value)
            })
    cash = db.execute("SELECT cash FROM users WHERE id = ?", session["user_id"])[0]["cash"]
    grand_total = cash + total_stocks_value
    return render_template("index.html", portfolio=portfolio, total_stocks_value=usd(total_stocks_value), cash=usd(cash), grand_total=usd(grand_total))


@app.route("/buy", methods=["GET", "POST"])
@login_required
def buy():
    """Buy shares of stock"""
    if request.method == "POST":
        symbol = request.form.get("symbol")

        # Ensure symbol was submitted
        if not symbol:
            return apology("must provide symbol", 400)

        # Lookup the stock
        stock = lookup(symbol.upper())
        if stock is None:
            return apology("symbol not found", 400)

        # Validate shares input
        try:
            shares = int(request.form.get("shares"))
            if shares <= 0:
                return apology("shares must be a positive integer", 400)
        except (ValueError, TypeError):
            return apology("shares must be a valid integer", 400)

        # Get user cash
        cash = db.execute("SELECT cash FROM users WHERE id = ?", session["user_id"])[0]["cash"]
        total_price = shares * stock["price"]

        if cash < total_price:
            return apology("not enough cash", 400)

        # Record the purchase
        db.execute(
            "INSERT INTO transactions (user_id, symbol, shares, price, timestamp) VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)",
            session["user_id"], stock["symbol"], shares, stock["price"]
        )

        # Update user's cash
        db.execute(
            "UPDATE users SET cash = ? WHERE id = ?",
            cash - total_price, session["user_id"]
        )
        flash(f"Bought {shares} {symbol.upper()}!")
        # Redirect user to home page
        return redirect("/")

    return render_template("buy.html")


@app.route("/history")
@login_required
def history():
    """Show history of transactions"""
    rows = db.execute("""
        SELECT *
        FROM transactions
        WHERE user_id = ?
        """, session["user_id"])

    # 2. Build a transactions list with current price, total value, etc.
    transactions = []

    for row in rows:
        symbol = row["symbol"]
        price = row["price"]
        shares = row["shares"]
        timestamp = row["timestamp"]

        transactions.append({
            "symbol": symbol,
            "price": usd(price),
            "shares": shares,
            "timestamp": timestamp
        })
    return render_template("history.html", transactions=transactions)


@app.route("/login", methods=["GET", "POST"])
def login():
    """Log user in"""

    # Forget any user_id
    session.clear()

    # User reached route via POST (as by submitting a form via POST)
    if request.method == "POST":
        # Ensure username was submitted
        if not request.form.get("username"):
            return apology("must provide username", 400)

        # Ensure password was submitted
        elif not request.form.get("password"):
            return apology("must provide password", 400)

        # Query database for username
        rows = db.execute(
            "SELECT * FROM users WHERE username = ?", request.form.get("username")
        )

        # Ensure username exists and password is correct
        if len(rows) != 1 or not check_password_hash(
            rows[0]["hash"], request.form.get("password")
        ):
            return apology("invalid username and/or password", 400)

        # Remember which user has logged in
        session["user_id"] = rows[0]["id"]

        # Redirect user to home page
        return redirect("/")

    # User reached route via GET (as by clicking a link or via redirect)
    else:
        return render_template("login.html")


@app.route("/logout")
def logout():
    """Log user out"""

    # Forget any user_id
    session.clear()

    # Redirect user to login form
    return redirect("/")


@app.route("/quote", methods=["GET", "POST"])
@login_required
def quote():
    """Get stock quote."""
    if request.method == "POST":
        symbol = lookup(request.form.get("symbol"))
        # Ensure symbol was submitted
        if not symbol:
            return apology("must provide symbol", 400)

        return render_template("quoted.html", symbol=symbol)

    return render_template("quote.html")


@app.route("/register", methods=["GET", "POST"])
def register():
    """Register user"""
    # User reached route via POST (as by submitting a form via POST)
    if request.method == "POST":
        # Ensure username was submitted
        if not request.form.get("username"):
            return apology("You're username cannot be blank", 400)

        # Ensure password was submitted
        elif not request.form.get("password"):
            return apology("must provide password", 400)

        # Ensure confirmation was submitted
        elif not request.form.get("confirmation"):
            return apology("please confirm you're password", 400)

        # Ensure confirmation is equal to password
        elif request.form.get("password") != request.form.get("confirmation"):
            return apology("Password not confirmed", 400)

        # Check if username exists already, if not hash password and add it to db
        try:
            user_id = db.execute("INSERT INTO users (username, hash) VALUES (?, ?)", request.form.get(
                "username"), generate_password_hash(request.form.get("password")))

        except ValueError:
            return apology("Username already taken", 400)
        # Log the user in automatically
        session["user_id"] = user_id
        # Redirect user to home page
        return redirect("/")

    # User reached route via GET (as by clicking a link or via redirect)
    else:
        return render_template("register.html")


@app.route("/sell", methods=["GET", "POST"])
@login_required
def sell():
    """Sell shares of stock"""
    # 1. Get all symbols the user owns and total shares per symbol
    rows = db.execute("""
        SELECT symbol, SUM(shares) as total_shares
        FROM transactions
        WHERE user_id = ?
        GROUP BY symbol
        HAVING total_shares > 0
        """, session["user_id"])

    # 2. Build a portfolio list with current price, total value, etc.
    portfolio = []

    for row in rows:
        symbol = row["symbol"]
        shares = row["total_shares"]

        portfolio.append({
            "symbol": symbol,
            "shares": shares
        })

    if request.method == "POST":
        symbol = request.form.get("symbol")

        # Ensure symbol was submitted
        if not symbol:
            return apology("please choose a symbol", 400)

        # Lookup the stock
        stock = lookup(symbol.upper())
        if stock is None:
            return apology("symbol not found", 400)

        # Validate shares input
        try:
            shares = int(request.form.get("shares"))
            if shares <= 0:
                return apology("shares must be a positive integer", 400)
        except (ValueError, TypeError):
            return apology("shares must be a valid integer", 400)

        # Check if user has the amount of shares
        rows = db.execute("""
            SELECT SUM(shares) AS total_shares
            FROM transactions
            WHERE user_id = ? AND symbol = ?
        """, session["user_id"], symbol)

        available_shares = rows[0]["total_shares"] or 0  # fallback in case it's None

        if available_shares < shares:
            return apology("not enough shares", 400)

        # Get user cash
        cash = db.execute("SELECT cash FROM users WHERE id = ?", session["user_id"])[0]["cash"]
        total_price = shares * stock["price"]

        # Record the sale
        db.execute(
            "INSERT INTO transactions (user_id, symbol, shares, price, timestamp) VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)",
            session["user_id"], stock["symbol"], -abs(shares), stock["price"]
        )

        # Update user's cash
        db.execute(
            "UPDATE users SET cash = ? WHERE id = ?",
            cash + total_price, session["user_id"]
        )
        flash(f"Sold {shares} {symbol.upper()}!")
        return redirect("/")

    return render_template("sell.html", portfolio=portfolio)
