// https://cs50.harvard.edu/x/2025/psets/4/recover/
#include "helpers.h"
#include <math.h>

// Convert image to grayscale
void grayscale(int height, int width, RGBTRIPLE image[height][width])
{
    for (int i = 0; i < height; i++)
    {
        for (int j = 0; j < width; j++)
        {
            int avg =
                round((image[i][j].rgbtRed + image[i][j].rgbtGreen + image[i][j].rgbtBlue) / 3.0);

            image[i][j].rgbtBlue = avg;
            image[i][j].rgbtGreen = avg;
            image[i][j].rgbtRed = avg;
        }
    }
}

// Reflect image horizontally
void reflect(int height, int width, RGBTRIPLE image[height][width])
{
    for (int i = 0; i < height; i++)
    {
        for (int j = 0; j < width / 2; j++)
        {
            // Swap left and right pixels
            RGBTRIPLE temp = image[i][j];
            image[i][j] = image[i][width - 1 - j];
            image[i][width - 1 - j] = temp;
        }
    }
}

// Blur image
#include <math.h>
#include <stdio.h>

void blur(int height, int width, RGBTRIPLE image[height][width])
{
    RGBTRIPLE temp[height][width];

    // Iterate over each pixel
    for (int i = 0; i < height; i++)
    {
        for (int j = 0; j < width; j++)
        {
            int redSum = 0, greenSum = 0, blueSum = 0;
            int count = 0;

            // Iterate over neighboring pixels including itself
            for (int di = -1; di <= 1; di++)
            {
                for (int dj = -1; dj <= 1; dj++)
                {
                    int ni = i + di;
                    int nj = j + dj;

                    // Check for valid neighbor indices
                    // [00][01][02]
                    // [10][11][12]
                    // [20][21][22]
                    if (ni >= 0 && ni < height && nj >= 0 && nj < width)
                    {
                        redSum += image[ni][nj].rgbtRed;
                        greenSum += image[ni][nj].rgbtGreen;
                        blueSum += image[ni][nj].rgbtBlue;
                        count++;
                    }
                }
            }

            // Store the average color in temp image
            temp[i][j].rgbtRed = round((float) redSum / count);
            temp[i][j].rgbtGreen = round((float) greenSum / count);
            temp[i][j].rgbtBlue = round((float) blueSum / count);
        }
    }

    // Copy blurred pixels back to original image
    for (int i = 0; i < height; i++)
    {
        for (int j = 0; j < width; j++)
        {
            image[i][j] = temp[i][j];
        }
    }
}

// Detect edges
void edges(int height, int width, RGBTRIPLE image[height][width])
{
    RGBTRIPLE temp[height][width];

    // Sobel operator kernels
    int gx[3][3] = {{-1, 0, 1}, {-2, 0, 2}, {-1, 0, 1}};
    int gy[3][3] = {{-1, -2, -1}, {0, 0, 0}, {1, 2, 1}};

    // Iterate over each pixel
    for (int i = 0; i < height; i++)
    {
        for (int j = 0; j < width; j++)
        {

            int gxRed = 0, gyRed = 0;
            int gxGreen = 0, gyGreen = 0;
            int gxBlue = 0, gyBlue = 0;

            // Iterate over the 3x3 grid centered at (i, j)
            for (int di = -1; di <= 1; di++)
            {
                for (int dj = -1; dj <= 1; dj++)
                {
                    int ni = i + di;
                    int nj = j + dj;

                    // If neighbor is out of bounds, treat as black (0)
                    if (ni >= 0 && ni < height && nj >= 0 && nj < width)
                    {
                        RGBTRIPLE pixel = image[ni][nj];
                        int gxWeight = gx[di + 1][dj + 1];
                        int gyWeight = gy[di + 1][dj + 1];

                        gxRed += pixel.rgbtRed * gxWeight;
                        gyRed += pixel.rgbtRed * gyWeight;

                        gxGreen += pixel.rgbtGreen * gxWeight;
                        gyGreen += pixel.rgbtGreen * gyWeight;

                        gxBlue += pixel.rgbtBlue * gxWeight;
                        gyBlue += pixel.rgbtBlue * gyWeight;
                    }
                }
            }
            // Compute gradient magnitude
            int gRed = round(sqrt(gxRed * gxRed + gyRed * gyRed));
            int gGreen = round(sqrt(gxGreen * gxGreen + gyGreen * gyGreen));
            int gBlue = round(sqrt(gxBlue * gxBlue + gyBlue * gyBlue));

            // Cap the values at 255
            temp[i][j].rgbtRed = (gRed > 255) ? 255 : gRed;
            temp[i][j].rgbtGreen = (gGreen > 255) ? 255 : gGreen;
            temp[i][j].rgbtBlue = (gBlue > 255) ? 255 : gBlue;
        }
    }
    // Copy the computed edges back to the original image
    for (int i = 0; i < height; i++)
    {
        for (int j = 0; j < width; j++)
        {
            image[i][j] = temp[i][j];
        }
    }
}
