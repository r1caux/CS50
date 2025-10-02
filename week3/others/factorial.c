#include <cs50.h>
#include <stdio.h>

int f(int n);

int main(void)
{
    // Get users input
    int number;
    do
    {
        number = get_int("Number: ");
    }
    while (number < 0);

    // Call the factorial function
    int result = f(number);
    printf("Factorial of %i is %i.\n", number, result);
}

int f(int n)
{
    // Base case (no curly brackets needed as there is only one line of code)
    if (n == 1)
        return 1;
    // Recursive case
    else
        return n * f(n - 1);
}


/* Iteration version:

int f2(int n)
{
    int product = 1;
    while(n > 0)
    {
        product *= n;
        n--;
    }
    return product
}

*/
