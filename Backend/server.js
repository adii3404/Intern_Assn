const express = require("express");
const tasksRouter = require("./routes/tasks");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Basic health check route
app.get("/", (req, res) => {
  res.status(200).json({
    message: "Osumare Tasks API is running",
    endpoints: "/tasks"
  });
});

// Task routes
app.use("/tasks", tasksRouter);

// Catch unknown routes
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Handle malformed JSON and unexpected errors
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ error: "Invalid JSON in request body" });
  }

  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
