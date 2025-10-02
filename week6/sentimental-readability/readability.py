from cs50 import get_string
import re


def main():
    text = get_string("Text: ")

    letters = count_letters(text)
    words = count_words(text)
    sentences = count_sentences(text)

    index = get_index(letters, words, sentences)
    print(index)


def count_letters(text):
    return sum(1 for c in text if c.isalpha())


def count_words(text):
    return len(text.split())


def count_sentences(text):
    return len(re.findall(r'[.!?]', text))


def get_index(letters, words, sentences):
    l = letters / words * 100
    s = sentences / words * 100
    index = (0.0588 * l) - (0.296 * s) - 15.8

    if index < 1:
        return "Before Grade 1"
    elif index >= 16:
        return "Grade 16+"
    else:
        return f"Grade {round(index)}"


if __name__ == "__main__":
    main()
