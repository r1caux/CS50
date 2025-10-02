// Returns explicit value from main

#include <cs50.h>
#include <stdio.h>

int main(int argc, string argv[])
{
    if (argc != 2)
    {
        printf("Missing command-line argument\n");
        return 1; //with command "echo $?" i can check the return value of the last executed command
    }
    printf("hello, %s\n", argv[1]);
    return 0;
}
