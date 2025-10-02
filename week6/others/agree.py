# s = input("Do you agree? ")

# Good
# if s == "Y" or s == "y":
#     print("Agreed.")
# elif s == "N" or s == "n":
#     print("Not agreed.")

# Better
# if s in ["Y", "y"]: # list
#     print("Agreed.")
# elif s in ["N", "n"]:
#     print("Not agreed.")

# Best
s = input("Do you agree? ").lower()
if s in ["y", "yes"]: # list
    print("Agreed.")
elif s in ["n", "no"]:
    print("Not agreed.")
