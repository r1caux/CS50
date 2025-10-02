#include <cs50.h>
#include <stdio.h>

// AMEX: 15         34/37
// MC: 16           51/52/53/54/55
// Visa: 13 or 16   4
bool check_number(long x);

int main(void)
{
    long number = 0;
    do
    {
        number = get_long("Number: ");
    }
    while (check_number(number));
}

bool check_number(long x)
{
    // Define length of number so it can be used as an array
    long number = x;
    int digit = 0;
    int digit13 = 0;
    int digit14 = 0;
    int digit15 = 0;
    int digit16 = 0;
    int length = 0;
    int checksum = 0;

    for (int i = 0; number > 0; i++)
    {
        digit = number % 10;  // Store last digit
        number = number / 10; // Remove the last digit

        if (i % 2) // is odd
        {
            if (i == 13)
            {
                digit14 = digit;
            }
            else if (i == 15)
            {
                digit16 = digit;
            }

            digit = 2 * digit;
            if (digit > 9)
            {
                digit = digit % 10 + digit / 10 % 10;
            }
            else
            {
            }
            checksum = checksum + digit;
        }
        else
        {
            if (i == 12)
            {
                digit13 = digit;
            }
            else if (i == 14)
            {
                digit15 = digit;
            }
            checksum = checksum + digit;
        }
        length++;
    }
    // printf("checksum: %i\n", checksum);
    // printf("length: %i\n", length);
    // printf("digit 13: %i\n", digit13);
    // printf("digit 14: %i\n", digit14);
    // printf("digit 15: %i\n", digit15);
    // printf("digit 16: %i\n", digit16);
    if (checksum % 10 == 0)
    {
        if (length == 13 || length == 16) // VISA (4), Master Card (51/52/53/54/55)
        {
            if (digit13 == 4 || digit16 == 4)
            {
                printf("VISA\n");
                return false;
            }
            else if (digit16 == 5 &&
                     (digit15 == 1 || digit15 == 2 || digit15 == 3 || digit15 == 4 || digit15 == 5))
            {
                printf("MASTERCARD\n");
                return false;
            }
            else
            {
                printf("INVALID\n");
                return false;
            }
        }
        else if (length == 15 && digit15 == 3 && (digit14 == 4 || digit14 == 7)) // AMEX (34/37)
        {
            printf("AMEX\n");
            return false;
        }
        else
        {
            printf("INVALID\n");
            return false;
        }
    }
    else
    {
        printf("INVALID\n");
        return false;
    }
}
