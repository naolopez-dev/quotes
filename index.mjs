import 'dotenv/config';
import express from 'express';
import mysql from 'mysql2/promise';
const app = express();
app.set('view engine', 'ejs');
app.use(express.static('public'));
//for Express to get values using the POST method
app.use(express.urlencoded({ extended: true }));
//setting up database connection pool, replace values in red
const pool = mysql.createPool({
    host: "sh4ob67ph9l80v61.cbetxkdyhwsb.us-east-1.rds.amazonaws.com",
    user: "w9c7lwn8um1o99yj",
    password: "u3rw8lbcasz2h307",
    database: "pyn5h5u7iu857dd2",
    connectionLimit: 10,
    waitForConnections: true
});
//routes
app.get('/', async (req, res) => {

    let sql1 = `SELECT authorId, firstName, lastName
                FROM authors
                ORDER BY lastName`;
    const [authors] = await pool.query(sql1);

    let sql2 = `SELECT DISTINCT category FROM quotes ORDER BY category`;
    const [categories] = await pool.query(sql2);

    res.render('home.ejs', { authors, categories });

});

//API to get the author information 
app.get('/api/author/:author_Id', async (req, res) => {
    console.log(req);
    let authorId = req.params.author_Id
    let sql = `SELECT *
              FROM authors
              WHERE authorId = ?`;
    const [authorInfo] = await pool.query(sql, [authorId]);
    res.send(authorInfo);//displays info in JSON format
});


app.get('/searchByAuthor', async (req, res) => {
    let authorId = req.query.authorId;
    let sql = `SELECT quote, firstName, lastName, authorId
              FROM quotes
              NATURAL JOIN authors
              WHERE authorId = ?`;
    const [rows] = await pool.query(sql, [authorId]);
    res.render('quotes.ejs', { rows })
});


app.get("/searchByKeyword", async (req, res) => {
    try {
        //console.log(req);
        let keyword = req.query.keyword;

        if (!keyword || keyword.length < 3) {
            return res.render("home.ejs", {
                authors: [],
                categories: [],
                error: "Keyword must be at least 3 characters long"
            });
        }
        let sql = `SELECT quote, firstName, lastName, authorId
                   FROM quotes
                   NATURAL JOIN authors
                   WHERE quote LIKE ? `;
        let sqlParams = [`%${keyword}%`];
        const [rows] = await pool.query(sql, sqlParams);
        res.render("quotes.ejs", { rows });
    } catch (err) {
        console.error("Database error:", err);
        res.status(500).send("Database error!");
    }
});//dbTest

app.get('/searchByCategory', async (req, res) => {
    let category = req.query.category;

    let sql = `SELECT quote, firstName, lastName, authorId
              FROM quotes
              NATURAL JOIN authors
              WHERE category = ?`;

    const [rows] = await pool.query(sql, [category]);
    res.render('quotes.ejs', { rows });
});

app.get('/searchByLikes', async (req, res) => {
    let min = req.query.min;
    let max = req.query.max;

    let sql = `SELECT quote, firstName, lastName, authorId
              FROM quotes
              NATURAL JOIN authors
              WHERE likes BETWEEN ? AND ?`;

    const [rows] = await pool.query(sql, [min, max]);
    res.render('quotes.ejs', { rows });
});


app.get("/dbTest", async (req, res) => {
    try {
        const [rows] = await pool.query("SELECT CURDATE()");
        res.send(rows);
    } catch (err) {
        console.error("Database error:", err);
        res.status(500).send("Database error!");
    }
});//dbTest
app.listen(3000, () => {
    console.log("Express server running")
})