#include <cs50.h>
#include <ctype.h>
#include <stdio.h>
#include <string.h>

int main(int argc, string argv[])
{
    if (argc != 2)
    {
        printf("Missing command-line argument\n");
        return 1; //with command "echo $?" i can check the return value of the last executed command
    }

    string text = argv[1];
    int len = strlen(text);

    for (int i = 0; i < len; i++)
    {
        if (!isalpha(text[i]))
        {
            printf("This is not a letter.\n");
            return 2;
        }
    }
    for (int i = 1; i < len; i++)
    {
        //printf("%c - %i\n", text[i], text[i]);
        if (text[i] < text[i - 1])
        {
            printf("NO\n");
            return 0;
        }
    }
    printf("YES\n");
}
