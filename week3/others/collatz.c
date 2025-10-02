#include <cs50.h>
#include <stdio.h>

int collatz(int n);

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
    int result = collatz(number);
    printf("Steps: %i\n", result);

}

int collatz(int n)
{
    // Base case (no curly brackets needed as there is only one line of code)
    printf("%i.\n", n);

    if (n == 1)
    {
        return 0;
    }

    // Recursive case
    else
    {
        if (n % 2 == 0)
            return 1 + collatz(n / 2);
        else
            return 1 + collatz(3 * n + 1);
    }
}
