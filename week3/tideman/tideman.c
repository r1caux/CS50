#include <cs50.h>
#include <stdio.h>
#include <string.h>

// Max number of candidates
#define MAX 9

// preferences[i][j] is number of voters who prefer i over j
int preferences[MAX][MAX];

// locked[i][j] means i is locked in over j
bool locked[MAX][MAX];

// Each pair has a winner, loser
typedef struct
{
    int winner;
    int loser;
} pair;

// Array of candidates
string candidates[MAX];
pair pairs[MAX * (MAX - 1) / 2];

int pair_count;
int candidate_count;

// Function prototypes
bool vote(int rank, string name, int ranks[]);
void record_preferences(int ranks[]);
void add_pairs(void);
void sort_pairs(void);
void lock_pairs(void);
void print_winner(void);

bool check_cycle(int start_candidate, int current_candidate);

int main(int argc, string argv[])
{
    // Check for invalid usage
    if (argc < 2)
    {
        printf("Usage: tideman [candidate ...]\n");
        return 1;
    }

    // Populate array of candidates
    candidate_count = argc - 1;
    if (candidate_count > MAX)
    {
        printf("Maximum number of candidates is %i\n", MAX);
        return 2;
    }
    for (int i = 0; i < candidate_count; i++)
    {
        candidates[i] = argv[i + 1];
    }

    // Clear graph of locked in pairs
    for (int i = 0; i < candidate_count; i++)
    {
        for (int j = 0; j < candidate_count; j++)
        {
            locked[i][j] = false;
        }
    }

    pair_count = 0;
    int voter_count = get_int("Number of voters: ");

    // Query for votes
    for (int i = 0; i < voter_count; i++)
    {
        // ranks[i] is voter's ith preference
        int ranks[candidate_count];

        // Query for each rank
        for (int j = 0; j < candidate_count; j++)
        {
            string name = get_string("Rank %i: ", j + 1);

            if (!vote(j, name, ranks))
            {
                printf("Invalid vote.\n");
                return 3;
            }
        }

        record_preferences(ranks);

        printf("\n");
    }

    add_pairs();
    sort_pairs();
    lock_pairs();
    print_winner();
    return 0;
}

// Update ranks given a new vote
bool vote(int rank, string name, int ranks[])
{
    // Look for a candidate called NAME
    for (int i = 0; i < candidate_count; i++)
    {
        // If candidate found, update RANKS and return true.
        // ranks[i] is the voters i'th preference
        if (strcmp(candidates[i], name) == 0)
        {
            ranks[rank] = i;
            return true;
        }
    }
    // If no candidate found, don't update any ranks and return false
    return false;
}

// Update preferences given one voter's ranks
void record_preferences(int ranks[])
{
    // Update the PREFERENCES array based on the current voters RANKS
    // preferences[i][j] is number of voters who prefer i over j
    // int preferences[MAX][MAX];
    //    [3][0][4][1][2] --> i < j --> 00 false, 01 false, 02 true
    //     0  1  2  3  4
    // i0 [0][1][1][0][1] 4, 1, 2
    //  1 [0][1][0][0][0] 2
    //  2 [0][0][0][0][0]
    //  3 [1][1][1][0][1] 0, 4, 1, 2
    //  4 [1][1][0][0][0] 1, 2

    for (int i = 0; i < candidate_count; i++)
    {
        // the two nested loops compare each candidate to each other starting at 0 vs 1
        for (int j = i + 1; j < candidate_count; j++)
        {
            // for comparison pair 0 vs 1 this updates the matrix at preferences[3][0] (j = 1), then
            // [3][4] for j = 2
            preferences[ranks[i]][ranks[j]]++;
        }
    }
    return;
}

// Record pairs of candidates where one is preferred over the other
void add_pairs(void)
{
    // TODO
    //     0  1  2
    // i0 [0][3][1]
    //  1 [1][0][2]
    //  2 [3][2][0]

    // winner 0     winner 2
    // loser  1     loser  0

    for (int i = 0; i < candidate_count; i++)
    {
        for (int j = i + 1; j < candidate_count; j++)
        {
            // Add each pair of candidates to PAIRS array if one candidate is preffered over the
            // other
            if (preferences[i][j] > preferences[j][i])
            {
                pairs[pair_count].winner = i;
                pairs[pair_count].loser = j;
                // Update global variable PAIR_COUNT to be total numbers of pairs
                pair_count++;
            }
            if (preferences[i][j] < preferences[j][i])
            {
                pairs[pair_count].winner = j;
                pairs[pair_count].loser = i;
                pair_count++;
            }
        }
    }
    return;
}

void sort_pairs(void)
{
    int margin1 = 0;
    int margin2 = 0;
    pair swap;
    bool sorted = false;

    while (sorted == false)
    {
        for (int i = 0; i < pair_count - 1; i++)
        {
            sorted = true;

            margin1 = preferences[pairs[i].winner][pairs[i].loser] -
                      preferences[pairs[i].loser][pairs[i].winner];
            margin2 = preferences[pairs[i + 1].winner][pairs[i + 1].loser] -
                      preferences[pairs[i + 1].loser][pairs[i + 1].winner];

            // Sort pairs in decreasing order by strength of victory
            if (margin1 < margin2)
            {
                swap.winner = pairs[i].winner;
                swap.loser = pairs[i].loser;

                pairs[i].winner = pairs[i + 1].winner;
                pairs[i].loser = pairs[i + 1].loser;

                pairs[i + 1].winner = swap.winner;
                pairs[i + 1].loser = swap.loser;

                sorted = false;
            }
        }
    }
    return;
}

// Lock pairs into the candidate graph in order, without creating cycles
void lock_pairs(void)
{
    //  candidates
    //    [Alice]     [Bob]     [Charlie]
    //      [0]        [1]         [2]
    //     start     current
    //     0        1        2
    // i0 [false] [true]  [false]
    //  1 [false] [false] [false]
    //  2 [true]  [true]  [false]
    for (int i = 0; i < pair_count; i++)
    {
        if (check_cycle(pairs[i].winner, pairs[i].loser) == false)
        {
            locked[pairs[i].winner][pairs[i].loser] = true;
        }
    }
    return;
}

bool check_cycle(int start_candidate, int current_candidate)
{
    // Base case: If we are trying to lock a candidate into itself, a cycle is detected
    if (current_candidate == start_candidate)
    {
        return true;
    }

    // Check all candidates
    for (int i = 0; i < candidate_count; i++)
    {
        // If there is a locked pair leading from the current candidate to 'i'
        if (locked[current_candidate][i])
        {
            // Recursively check if locking this edge would form a cycle
            if (check_cycle(start_candidate, i))
            {
                return true;
            }
        }
    }
    return false; // No cycle found
}

// Print the winner of the election
void print_winner(void)
{
    // Print out the winner of the election, who will be the source of the graph
    for (int i = 0; i < candidate_count; i++)
    {
        bool winner = true;
        for (int j = 0; j < candidate_count; j++)
        {
            if (locked[j][i] == true) // no locked pairs pointing to them
            {
                winner = false;
            }
        }
        if (winner == true)
        {
            printf("%s\n", candidates[i]);
        }
    }
    // You my assume there will not be more than one source
    return;
}
