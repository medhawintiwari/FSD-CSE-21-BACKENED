const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = Number(process.env.PORT) || 3006;
const PAGES_DIR = path.join(__dirname, "pages");

// Helper to read and send a separate HTML file using fs.readFile
function sendPage(filename, res) {
  const fullPath = path.join(PAGES_DIR, filename);
  fs.readFile(fullPath, "utf8", (err, html) => {
    if (err) {
      console.error(`Failed reading ${filename}:`, err.message);
      return res.status(500).send("<h1>500 - Could not load page</h1>");
    }
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.status(200).send(html);
  });
}

app.get("/", (req, res) => sendPage("home.html", res));
app.get("/about", (req, res) => sendPage("about.html", res));
app.get("/contact", (req, res) => sendPage("contact.html", res));

app.use((req, res) => {
  res.status(404).send("<h1>404 - Page Not Found</h1><p><a href='/'>Go Home</a></p>");
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Experiment 6 Express HTML server running at http://localhost:${PORT}`);
  });
}

module.exports = app;
