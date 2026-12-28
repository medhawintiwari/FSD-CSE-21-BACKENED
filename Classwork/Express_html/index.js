import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const pagesDir = path.join(__dirname, "pages");

const app = express();
const PORT = Number(process.env.PORT) || 8000;

function sendHtml(file, res) {
  fs.readFile(path.join(pagesDir, file), "utf8", (err, data) => {
    if (err) {
      return res.status(500).send("Error reading HTML file");
    }
    res.type("html").send(data);
  });
}

app.get("/", (req, res) => sendHtml("home.html", res));
app.get("/home", (req, res) => sendHtml("home.html", res));
app.get("/about", (req, res) => sendHtml("about.html", res));
app.get("/contact", (req, res) => sendHtml("contact.html", res));

app.use((req, res) => {
  res.status(404).send("<h1>404 - Page Not Found</h1><a href='/home'>Go Home</a>");
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
