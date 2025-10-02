// Implements a dictionary's functionality
#include <cs50.h>
#include <ctype.h>
#include <stdbool.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <strings.h>

#include "dictionary.h"

// Represents a node in a hash table
typedef struct node
{
    char word[LENGTH + 1];
    struct node *next;
} node;

// TODO: Choose number of buckets in hash table
const unsigned int N = 199999;

// Global variable
int word_count = 0;

// Hash table
node *table[N];

// Returns true if word is in dictionary, else false
bool check(const char *word)
{
    // TODO
    unsigned int h = hash(word);

    // Iterate over nodes in list
    for (node *ptr = table[h]; ptr != NULL; ptr = ptr->next)
    {
        // If word found
        if (!strcasecmp(ptr->word, word))
        {
            return true;
        }
    }
    return false;
}

// Hashes word to a number
unsigned int hash(const char *word)
{
    // TODO: Improve this hash function

    unsigned long hash = 5381;
    int c;

    while ((c = *word++))
        hash = ((hash << 5) + hash) + toupper(c); // case-insensitive

    return hash % N;

    // return toupper(word[0]) - 'A';
}

// Loads dictionary into memory, returning true if successful, else false
bool load(const char *dictionary)
{
    // TODO
    // Open dictionary file
    FILE *src = fopen(dictionary, "r");
    if (src == NULL)
    {
        printf("Couldn't open Dictionary File\n");
        return false;
    }
    // Read strings from file one at a time
    char new_word[LENGTH + 1];
    node *ptr = NULL;
    while (fscanf(src, "%s", new_word) != EOF)
    {
        // Create a new node for each word
        node *n = malloc(sizeof(node));
        if (n == NULL)
        {
            return false;
        }
        strcpy(n->word, new_word);
        // Hash word to obtain a hash value
        unsigned int h = hash(new_word);
        // Insert node into hash table at that location
        ptr = table[h];
        n->next = ptr;
        table[h] = n;

        word_count++;
    }
    // Close the dictionary file
    fclose(src);
    return true;
}

// Returns number of words in dictionary if loaded, else 0 if not yet loaded
unsigned int size(void)
{
    return word_count;
}

// Unloads dictionary from memory, returning true if successful, else false
bool unload(void)
{
    // TODO
    for (int i = 0; i < N; i++)
    {
        node *ptr = table[i];
        while (ptr != NULL)
        {
            node *next = ptr->next;
            free(ptr);
            ptr = next;
        }
    }
    word_count = 0;
    return true;
}
