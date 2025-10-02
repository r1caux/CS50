# List of Dictionaries
# people = [
#     {"name": "Alice", "number": "+41774937613"},
#     {"name": "Rico", "number": "+41799371082"},
#     {"name": "David", "number": "+1-949-468-2750"}
# ]

# name = input("Name: ")

# for person in people:
#     if person["name"] == name:
#         number = person["number"]
#         print(f"Found {number}")
#         break
# else:
#     print("not found")

# one dictionary for everybody
people = {
    # key:   |    value
    "Alice": "+41774937613",
    "Rico": "+41799371082",
    "David": "+1-949-468-2750"
}

name = input("Name: ")

if name in people:
    print(f"Number: {people[name]}")
else:
    print("not found")

