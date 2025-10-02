import csv
import sys


def main():

    # TODO: Check for command-line usage
    if len(sys.argv) != 3:
        print("Usage: dna.py [database] [sequence]")
        sys.exit(1)

    # TODO: Read database file into a variable
    people = []
    with open(sys.argv[1]) as file:
        if not file:
            print("Could not open {}.".format(sys.argv[1]))
            unload()
            sys.exit(1)
        database = csv.DictReader(file)
        strs = database.fieldnames[1:]
        # print(strs)
        for row in database:
            people.append(row)

    # TODO: Read DNA sequence file into a variable
    with open(sys.argv[2]) as file:
        if not file:
            print("Could not open {}.".format(sys.argv[2]))
            unload()
            sys.exit(1)
        sequence = file.read()

    # TODO: Find longest match of each STR in DNA sequence
    str_pattern = []
    for i in range(1, len(database.fieldnames), 1):
        str_pattern.append(longest_match(sequence, database.fieldnames[i]))
    # print(f"STR Patern: {str_pattern}")

    # TODO: Check database for matching profiles
    for person in people:
        person_pattern = [int(person[str]) for str in strs]
        # print(f"{person["name"]}: {person_pattern}")
        if person_pattern == str_pattern:
            print(f"{person["name"]}")
            break
    else:
        print("No match")
    return


def longest_match(sequence, subsequence):
    """Returns length of longest run of subsequence in sequence."""

    # Initialize variables
    longest_run = 0
    subsequence_length = len(subsequence)
    sequence_length = len(sequence)

    # Check each character in sequence for most consecutive runs of subsequence
    for i in range(sequence_length):

        # Initialize count of consecutive runs
        count = 0

        # Check for a subsequence match in a "substring" (a subset of characters) within sequence
        # If a match, move substring to next potential match in sequence
        # Continue moving substring and checking for matches until out of consecutive matches
        while True:

            # Adjust substring start and end
            start = i + count * subsequence_length
            end = start + subsequence_length

            # If there is a match in the substring
            if sequence[start:end] == subsequence:
                count += 1

            # If there is no match in the substring
            else:
                break

        # Update most consecutive matches found
        longest_run = max(longest_run, count)

    # After checking for runs at each character in seqeuence, return longest run found
    return longest_run


main()
