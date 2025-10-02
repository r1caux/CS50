#include <stdio.h>
#include <cs50.h>

void qm(int a, int b);

int main(void)
{
    // Prompt user for positive integer
    int n, m;
    do
    {
        n = get_int("Height: ");
    }
    while (n < 1);
    do
    {
        m = get_int("Width: ");
    }
    while (m < 1);

    qm(n,m);
}


// Print n-by-m grid of bricks
void qm(int a, int b)
{
/*for loop*/
    for (int i = 0; i < a; i++)
    {
        for (int j = 0; j < b; j++)
        {
                printf("#");
        }
        printf("\n");
    }

}

