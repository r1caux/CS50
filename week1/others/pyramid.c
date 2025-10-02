#include <stdio.h>
#include <cs50.h>

void print_row(int length);

int main(void)
{
    // Prompt user for positive integer
    int height;
    do
    {
        height = get_int("Height: ");
    }while (height < 1);

    for (int i=0; i < height;i++)
    {
        print_row(i+1);
    }
}


// Print n-by-m grid of bricks
void print_row(int length)
{
/*for loop*/
    for (int i = 0; i < length; i++) //height        5
    {
        printf("#");
    }
        printf("\n");

}

