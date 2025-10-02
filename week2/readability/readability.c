#include <cs50.h>
#include <ctype.h>
#include <math.h>
#include <stdio.h>
#include <string.h>

int count_letters(string text);
int count_words(string text);
int count_sentences(string text);

int main(void)
{
    // Prompt the user for some text
    string text = get_string("Text: ");

    // Count the number of letters, words, and sentences in the text
    int letters = count_letters(text);
    int words = count_words(text);
    int sentences = count_sentences(text);

    // Compute the Coleman-Liau index
    float l = (float) letters / words * 100;
    float s = (float) sentences / words * 100;
    float index = (0.0588 * l) - (0.296 * s) - 15.8;

    // Print the grade level
    if (index < 1)
    {
        printf("Before Grade 1\n");
    }
    else if (index >= 16)
    {
        printf("Grade 16+\n");
    }
    else
    {
        printf("Grade %i\n", (int) round(index));
    }
}

int count_letters(string text)
{
    // Return the number of letters in text
    int text_length = strlen(text);
    int num_letters = 0;

    for (int i = 0; i < text_length; i++)
    {
        if (isalpha(text[i]) != 0)
        {
            num_letters++;
        }
    }
    return num_letters;
}

int count_words(string text)
{
    // Return the number of words in text
    int num_words = 0;
    int text_length = strlen(text);

    for (int i = 0; i < text_length; i++)
    {
        if (isspace(text[i]) == 0 &&
            (isspace(text[i + 1]) != 0 ||
             i == text_length - 1)) // multiple spaces in the text or before or after the last word
                                    // would not have an impact on the count
        {
            num_words++;
        }
    }
    return num_words;
}

int count_sentences(string text)
{
    // Return the number of sentences in text
    int num_sentences = 0;
    int text_length = strlen(text);

    for (int i = 0; i < text_length; i++)
    {
        if (text[i] == '!' || text[i] == '?' || text[i] == '.')
        {
            num_sentences++;
        }
    }
    return num_sentences;
}
