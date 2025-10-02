names = ["Yuliia", "David", "John"]

name = input("Name: ")


# for n in names:
#     if name == n:
#         print("found")
#         break
# else:
#     print("not found")

if name in names:
    print("found")
else:
    print("not found")
