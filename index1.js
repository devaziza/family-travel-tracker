import express from "express";
import bodyParser from "body-parser";
import pg from "pg";

const app = express();
const port = 3000;

const db = new pg.Client({
  user: "postgres",
  host: "localhost",
  database: "school",
  password: "aziza",
  port: 5432,
});
db.connect();

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));

let currentUserId = 1;

// let users = [
//   { id: 1, name: "Angela", color: "teal" },
//   { id: 2, name: "Jack", color: "powderblue" },
//   { id: 3, name: "Aziza", color: "red" },
// ];

async function checkUser() {
  const result = await db.query("SELECT * FROM users");
  let users = [];
  result.rows.forEach((user) => {
    users.push(user);
  });
  console.log(users);
  return users;
}

async function checkVisisted() {
  const result = await db.query(
    "SELECT country_code FROM visited_countries"
  );

  let countries = [];
  result.rows.forEach((country) => {
    countries.push(country);
  });
  return countries;
}
app.get("/", async (req, res) => {
  const countries = await checkVisisted();
  const users = await checkUser();
  console.log(users);
  console.log(countries);
  console.log(countries.length);
console.log(users.color);
  res.render("index.ejs", {
    countries: countries,
    total: countries.length,
    users: users,
    color: users.color,
  });
});
app.post("/add", async (req, res) => {
  const input = req.body["country"];
  // console.log(users);
  try {
    const result = await db.query(
      "SELECT country_code FROM countries WHERE LOWER(country_name) LIKE '%' || $1 || '%';",
      [input.toLowerCase()]
    );
    const countryCode = result.rows[0].country_code;
    try {
      await db.query(
        "INSERT INTO visited_countries (user_id, country_code) VALUES ($1, $2)",
        [currentUserId, countryCode]
      );
      res.redirect("/");
    } catch (err) {
      console.log(err);
    }
  } catch (err) {
    console.log(err);
  }
});
app.post("/user", async (req, res) => {
  console.log(req.body.user);
  currentUserId = req.body.user;
  const joinUser = await db.query(
    "SELECT user_id, country_code, name, color FROM visited_countries JOIN users ON users.id = visited_countries.user_id WHERE user_id = $1",
    [req.body.user]
  );
  const country_code = joinUser.rows.map((row) => row.country_code);
  // console.log(country_code);
  const user_id = joinUser.rows.map((row) => row.user_id);
  // console.log(user_id);
  const users = await checkUser();
  res.render("index.ejs", {
    countries: country_code,
    total: joinUser.rows.length,
    users: users,
    color: joinUser.rows[0].color,
  });
});

app.post("/new", async (req, res) => {
  //Hint: The RETURNING keyword can return the data that was inserted.
  //https://www.postgresql.org/docs/current/dml-returning.html
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
