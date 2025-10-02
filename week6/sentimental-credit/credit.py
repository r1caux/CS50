from cs50 import get_string

# AMEX: 15         34/37
# MC: 16           51/52/53/54/55
# Visa: 13 or 16   4

# List of Dictionaries
card_types = [
    {"name": "AMEX", "lengths": [15], "prefixes": ["34", "37"]},
    {"name": "MASTERCARD", "lengths": [16], "prefixes": ["51", "52", "53", "54", "55"]},
    {"name": "VISA", "lengths": [13, 16], "prefixes": ["4"]},
]


def main():
    while True:
        # https://docs.python.org/3/library/stdtypes.html#str.isdigit
        number = get_string("Number: ")
        if number.isdigit():
            break
        print("INVALID")

    if checksum(number):
        card_type = check_type(number)
        print(card_type)
    else:
        print("INVALID")


# Luhn algorithm and return true if legit
def checksum(number):
    total = 0
    # https://docs.python.org/3/library/functions.html#enumerate
    for i, d in enumerate(number[::-1]):
        d = int(d)
        if i % 2 == 1:
            d *= 2
            if d > 9:
                d -= 9
        total += d
    return total % 10 == 0


# Check the type of card and return the name
def check_type(number):
    for card in card_types:
        if len(number) in card["lengths"] and any(number.startswith(p) for p in card["prefixes"]):
            return card["name"]
    return "INVALID"


if __name__ == "__main__":
    main()
