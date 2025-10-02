#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>

typedef uint8_t BYTE;

// Number of bytes FAT
const int BLOCK_SIZE = 512;

int main(int argc, char *argv[])
{
    // Accept a single command-line argument
    if (argc != 2)
    {
        printf("Usage: ./recover FILE\n");
        return 1;
    }

    // Open the memory card
    FILE *card = fopen(argv[1], "r");
    if (card == NULL)
    {
        printf("Couldn't open FILE\n");
        return 1;
    }

    // Create a buffer for a block of data
    BYTE buffer[BLOCK_SIZE];
    int counter = 0;
    char *filename = malloc(sizeof(int) * (3 + 1));
    FILE *img = NULL;

    // While there's still data left to read from the memory card
    while (fread(buffer, 1, BLOCK_SIZE, card) == BLOCK_SIZE)
    {
        // If start of a new JPEG
        if (buffer[0] == 0xff && buffer[1] == 0xd8 && buffer[2] == 0xff &&
            (buffer[3] & 0xf0) == 0xe0)
        {
            sprintf(filename, "%03i.jpg", counter);
            // If first JPEG
            if (counter == 0)
            {
                img = fopen(filename, "w");
            }
            else
            {
                // Close old JPEG file
                fclose(img);
                img = fopen(filename, "w");
            }
            if (img == NULL)
            {
                printf("Couldn't create new FILE\n");
                return 1;
            }
            fwrite(buffer, BLOCK_SIZE, 1, img);
            counter++;
        }
        else
        {
            // If already found JPEG
            if (counter > 0)
            {
                fwrite(buffer, BLOCK_SIZE, 1, img);
            }
        }
    }
    fclose(img);
    fclose(card);
    free(filename);
}
