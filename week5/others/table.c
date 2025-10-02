#include <cs50.h>
#include <ctype.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct node
{
    char *phrase;
    struct node *next;
}node;

node *table[26];

int hash (char *phrase);
bool unload (node *list);
void visualizer (node *list);

int main (void)
{
    for (int i = 0; i < 3; i++)
    {
        char *phrase = get_string("Enter a new phrase: ");

        // Find bucket
        int bucket = hash(phrase);
        printf("%s hashes to %i\n", phrase, bucket);
    }
}

// Return the correct bucket for a given phrase (0-25, depending on the first char of the phrase)
int hash (char *phrase)
{
    return toupper(phrase[0]) - 'A';
}

void visualizer (node *list)
{
    return;
}
