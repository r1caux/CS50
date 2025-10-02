#include <cs50.h>
#include <ctype.h>
#include <stdio.h>
#include <string.h>

int calc_scores(string word);
// A, B, C, D, E, F, G, H, I, J, K, L, M
// N, O, P, Q, R, S, T, U, V, W, X, Y, Z
const int points[] = {1, 3, 3, 2,  1, 4, 2, 4, 1, 8, 5, 1, 3,
                      1, 1, 3, 10, 1, 1, 1, 1, 4, 4, 8, 4, 10};
int main(void)
{

    // Prompt the user for two words
    string word1 = get_string("Player 1: ");
    string word2 = get_string("Player 2: ");

    int score1 = 0;
    int score2 = 0;

    // Compute the score of each word
    score1 = calc_scores(word1);
    score2 = calc_scores(word2);

    // Print the winner
    if (score1 > score2)
    {
        printf("Player 1 wins!\n");
    }
    else if (score1 < score2)
    {
        printf("Player 2 wins!\n");
    }
    else
    {
        printf("Tie!\n");
    }
}

int calc_scores(string word)
{
    int score = 0;
    int asciiValue = 0;

    int len = strlen(word);

    for (int i = 0; i < len; i++)
    {
        asciiValue = toupper(word[i]);
        if (asciiValue <= 'Z' && asciiValue >= 'A')
        {
            score = score + points[asciiValue - 'A'];
        }
    }
    return score;
}
