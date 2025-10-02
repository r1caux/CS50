// Buggy example for printf

#include <stdio.h>
// debug with printf. Goal is to print 3 #
int main(void)
{
    for (int i = 0; i <= 3; i++)
    {
        printf("i is %i\n", i);
        printf("#\n"); //with printf 
    }
}
