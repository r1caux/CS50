import csv

# file = open("phonebook.csv", "a")

# name = input("Name: ")
# number = input ("Number: ")

# writer = csv.writer(file)

# writer.writerow([name, number])

# file.close()


# # With lists
# name = input("Name: ")
# number = input ("Number: ")

# with open("phonebook.csv", "a") as file:

#     writer = csv.writer(file)
#     writer.writerow([name, number])




# With Dictionaries
name = input("Name: ")
number = input ("Number: ")

with open("phonebook.csv", "a") as file:

    writer = csv.DictWriter(file, fieldnames=["name", "number"])
    writer.writerow({"name": name, "number": number})




