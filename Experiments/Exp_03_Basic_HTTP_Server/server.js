const http = require("http");

const PORT = Number(process.env.PORT) || 3003;

const server = http.createServer((req, res) => {
  res.setHeader("X-Lab-Experiment", "Experiment-03");
  res.setHeader("X-Author", "CSE-21-FSD");

  if (req.url === "/" || req.url === "/home") {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end("<h1>Welcome to Experiment 3 - Basic Node.js HTTP Server</h1><p>Try <a href='/text'>/text</a> or <a href='/info'>/info</a></p>");
    return;
  }

  if (req.url === "/text") {
    res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Hello from the built-in Node.js http module!");
    return;
  }

  if (req.url === "/info") {
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    res.end(
      JSON.stringify(
        {
          experiment: 3,
          method: req.method,
          path: req.url,
          message: "JSON response from Node.js HTTP server",
          timestamp: new Date().toISOString()
        },
        null,
        2
      )
    );
    return;
  }

  res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("404 - Resource Not Found");
});

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`Experiment 3 HTTP server running at http://localhost:${PORT}`);
  });
}

module.exports = server;
