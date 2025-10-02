import cs50

while True:
    n = cs50.get_int("Height: ")
    if n > 0:
        break

for i in range(n):
    print("#")
print()

for i in range(n):
    print("?", end="")
print()

print("!" * n)

for i in range(n):
    for j in range(n):
        print("#", end="")
    print()

for i in range(n):
    print("o" * n)
