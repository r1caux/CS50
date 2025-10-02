#include <cs50.h>
#include <ctype.h>
#include <math.h>
#include <stdio.h>
#include <string.h>

int validate_key(string argv);
void print_error(int error);
void encipher_text(string text, string ciphertext, string key);
typedef enum {
    KEY_ARGUMENT,
    KEY_LENGTH_ERROR,
    NON_ALPHABETIC_ERROR,
    REPEATED_CHAR_ERROR,
    NO_ERROR
} KeyError;

// NQXPOMAFTRHLZGECYJIUWSKDVB
// HELLO --> FOLLE
int main(int argc, string argv[])
{
    // Validate Arguments
    if (argc != 2)
    {
        print_error(KEY_ARGUMENT);
        return 1;
    }
    // Validate Key
    int key_error = validate_key(argv[1]);
    if (key_error != NO_ERROR)
    {
        print_error(key_error);
        return 1;
    }
    // Prompt the user for some text
    string text = get_string("Plain Text: ");

    // Encipher text
    char ciphertext[strlen(text) + 1];
    encipher_text(text, ciphertext, argv[1]);
    printf("ciphertext: %s\n", ciphertext);
}

void print_error(int error)
{
    if (error == KEY_ARGUMENT)
    {
        printf("Usage: ./substitution KEY\n");
    }
    if (error == KEY_LENGTH_ERROR)
    {
        printf("The key should consist of 26 alphabetic characters\n");
    }
    if (error == NON_ALPHABETIC_ERROR)
    {
        printf("The key must consist of alphabetic letters\n");
    }
    if (error == REPEATED_CHAR_ERROR)
    {
        printf("No letter may appear twice\n");
    }
}
int validate_key(string key)
{
    int key_length = strlen(key);

    // Check key length
    if (key_length != 26)
    {
        return KEY_LENGTH_ERROR;
    }

    // Check for non-alphabetic chars
    for (int i = 0; i < key_length; i++)
    {
        if (isalpha(toupper(key[i])) == 0)
        {
            return NON_ALPHABETIC_ERROR;
        }
        // Check for repeated chars
        for (int j = 0; j < i; j++)
        {
            if (toupper(key[i]) == toupper(key[j]))
            {
                return REPEATED_CHAR_ERROR;
            }
        }
    }
    return NO_ERROR;
}
// A B C D E F G H I J K L M N O P Q R S T U V W X Y Z
// N Q X P O M A F T R H L Z G E C Y J I U W S K D V B
// HELLO --> FOLLE
void encipher_text(string text, string ciphertext, string key)
{
    int text_length = strlen(text);

    // For each alphabetic char, determine what letter it maps to
    for (int i = 0; i < text_length; i++)
    {
        if (isalpha(text[i]) != 0)
        {
            if (isupper(text[i]) != 0)
            {
                ciphertext[i] = toupper(key[text[i] - 'A']);
            }
            if (islower(text[i]) != 0)
            {
                ciphertext[i] = tolower(key[text[i] - 'a']);
            }
        }
        // Leave non-alphabetic chars as-is
        else
        {
            ciphertext[i] = text[i];
        }
    }
    ciphertext[text_length] = '\0';
}
