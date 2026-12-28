// Create a basic HTTP server using Node's built-in http module
const http = require("http");

const PORT = Number(process.env.PORT) || 8000;

const server = http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });

  if (req.url === "/" || req.url === "/home") {
    res.end("<h1>Welcome to my HTTP server</h1><p><a href='/about'>About</a></p>");
    return;
  }

  if (req.url === "/about") {
    res.end("<h1>About</h1><p>Classwork Day 7 HTTP Module demo.</p><p><a href='/'>Home</a></p>");
    return;
  }

  res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
  res.end("<h1>404 - Page Not Found</h1><p><a href='/'>Home</a></p>");
});

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

module.exports = server;
