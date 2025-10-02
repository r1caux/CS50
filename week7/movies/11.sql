/*
In 11.sql, write a SQL query to list the titles of the five highest rated movies (in order) that Chadwick Boseman starred in, starting with the highest rated.
Your query should output a table with a single column for the title of each movie.
You may assume that there is only one person in the database with the name Chadwick Boseman.
*/
/*
SELECT movies.title
   ...> FROM people
   ...> JOIN stars ON people.id = stars.person_id
   ...> JOIN movies ON stars.movie_id = movies.id
   ...> JOIN ratings ON movies.id = ratings.movie_id
   ...> WHERE people.name = 'Chadwick Boseman'
   ...> ORDER BY ratings.rating DESC
   ...> LIMIT 5;
*/

/*
SELECT title FROM movies WHERE id IN (SELECT movie_id FROM stars WHERE person_id = (SELECT id FROM people WHERE name = 'Chadwick Boseman')) ORDER BY (SELECT rating FROM ratings WHERE movie_id = movies.id) DES
C LIMIT 5;
*/

SELECT title FROM movies JOIN ratings ON movies.id = ratings.movie_id WHERE movies.id IN (SELECT movie_id FROM stars WHERE person_id = (SELECT id FROM people WHERE name = 'Chadwick Boseman')) ORDER BY rating
DESC LIMIT 5;
