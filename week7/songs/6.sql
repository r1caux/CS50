/*
In 6.sql, write a SQL query that lists the names of songs that are by Post Malone.
Your query should output a table with a single column for the name of each song.
You should not make any assumptions about what Post Malone’s artist_id is.

CREATE TABLE songs (
    id INTEGER,
    name TEXT,
    artist_id INTEGER,
);
CREATE TABLE artists (
    id INTEGER,
    name TEXT
);
*/

SELECT name FROM songs WHERE artist_id = (SELECT id FROM artists WHERE name = 'Post Malone');
-- SELECT songs.name FROM songs JOIN artists ON songs.artist_id = artists.id WHERE artists.name = 'Post Malone';
