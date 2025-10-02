before = input("Before: ")
# print("After: ", end="")
# good
# for c in before:
#     print(c.upper(), end="")
# print()

# better
# print(before.upper())

# best
after = before.upper()
print(f"After: {after}") # or print(f"After: {before.upper()}")

