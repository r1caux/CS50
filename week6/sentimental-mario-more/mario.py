from cs50 import get_int


MIN_HEIGHT = 1
MAX_HEIGHT = 8


def main():
    while True:
        height = get_int("Height: ")
        if MIN_HEIGHT <= height <= MAX_HEIGHT:
            break
        print(f"Height must be between {MIN_HEIGHT} and {MAX_HEIGHT}.")

    for n in range(height):
        # print(" " * (height - n - 1), end="")
        # print("#" * (n + 1), end="")
        # print("  ", end="")
        # print("#" * (n + 1))
        spaces = " " * (height - n - 1)
        blocks = "#" * (n + 1)
        print(f"{spaces}{blocks}  {blocks}")


if __name__ == "__main__":
    main()
