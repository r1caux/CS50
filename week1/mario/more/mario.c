#include <cs50.h>
#include <stdio.h>

void print_spaces(int spaces);
void print_hash(int left);

int main(void)
{
    // Prompt user for positive integer between 1 an 8
    int height;
    do
    {
        height = get_int("Height: ");
    }
    while (height < 1 || height > 8);

    for (int i = 0; i < height; i++)
    {
        print_spaces(height - i - 1);
        print_hash(i + 1);
        printf("  ");
        print_hash(i + 1);
        printf("\n");
    }
}
void print_spaces(int spaces)
{
    for (int i = 0; i < spaces; i++) // height        5
    {
        printf(" ");
    }
}
void print_hash(int left)
{
    for (int i = 0; i < left; i++) // height        5
    {
        printf("#");
    }
}
