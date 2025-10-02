/*
In 13.sql, write a SQL query to list the names of all people who starred in a movie in which Kevin Bacon also starred.
Your query should output a table with a single column for the name of each person.
There may be multiple people named Kevin Bacon in the database. Be sure to only select the Kevin Bacon born in 1958.
Kevin Bacon himself should not be included in the resulting list.
*/

-- -- Find the ID of Kevin Bacon (the one born in 1958!)
-- SELECT id FROM people WHERE name = 'Kevin Bacon' AND birth = 1958;
-- -- Find the IDs of movies associated with Kevin Bacon’s ID:
-- SELECT movie_id FROM stars WHERE person_id = (SELECT id FROM people WHERE name = 'Kevin Bacon' AND birth = 1958);
-- -- Find the IDs of people associated with those movie IDs:
-- SELECT person_id FROM stars WHERE movie_id IN (SELECT movie_id FROM stars WHERE person_id = (SELECT id FROM people WHERE name = 'Kevin Bacon' AND birth = 1958));
-- Names of these person ID's:
SELECT DISTINCT name FROM people WHERE id IN (SELECT person_id FROM stars WHERE movie_id IN (SELECT movie_id FROM stars WHERE person_id = (SELECT id FROM people WHERE name = 'Kevin Bacon' AND birth = 1958))) AND name NOT IN ('Kevin Bacon') ORDER BY name;

/*
SELECT DISTINCT p.name
FROM people p
JOIN stars s1 ON p.id = s1.person_id
JOIN stars s2 ON s1.movie_id = s2.movie_id
WHERE s2.person_id = (
    SELECT id FROM people WHERE name = 'Kevin Bacon' AND birth = 1958
)
AND p.name != 'Kevin Bacon'
ORDER BY p.name;
*/
