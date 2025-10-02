# Sorts favorites by value using .get
from cs50 import SQL
import csv

db = SQL("sqlite:///favorites.db")

favorite = input("Favorite: ")

rows = db.execute("SELECT COUNT(*) AS n FROM favorites WHERE language = ?", favorite)
row = rows[0]

print(row["n"])


# sqlite> SELECT language, COUNT(*) AS n FROM favorites GROUP BY language ORDER BY n DESC LIMIT 2;
# +----------+-----+
# | language |  n  |
# +----------+-----+
# | Python   | 243 |
# | C        | 59  |
# +----------+-----+

# 1:09
