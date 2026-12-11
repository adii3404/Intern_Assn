const express = require("express");

const router = express.Router();

const VALID_STATUSES = ["pending", "in-progress", "completed"];
const VALID_PRIORITIES = ["low", "medium", "high"];
const PRIORITY_RANK = { low: 1, medium: 2, high: 3 };

// Store tasks in memory
let nextId = 4;
const tasks = [
  {
    id: 1,
    title: "Setup project repo",
    description: "Create GitHub repository and add initial Express setup",
    status: "completed",
    priority: "high",
    createdAt: "2026-12-10T10:00:00.000Z"
  },
  {
    id: 2,
    title: "Build CRUD endpoints",
    description: "Implement GET, POST, PUT, and DELETE routes for tasks",
    status: "in-progress",
    priority: "high",
    createdAt: "2026-12-10T11:30:00.000Z"
  },
  {
    id: 3,
    title: "Write API documentation",
    description: "Add request and response examples with curl commands",
    status: "pending",
    priority: "medium",
    createdAt: "2026-12-11T09:15:00.000Z"
  }
];

function parseId(rawId) {
  if (!/^\d+$/.test(rawId)) return null;
  const id = Number(rawId);
  return id > 0 ? id : null;
}

function findTaskById(id) {
  return tasks.find((task) => task.id === id);
}

// Validate task body for both create and update
function validateTaskBody(body, isUpdate = false) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return "Request body must be a JSON object";
  }

  const { title, description, status, priority } = body;

  if (!isUpdate || title !== undefined) {
    if (typeof title !== "string" || title.trim() === "") {
      return "title is required and must be a non-empty string";
    }
  }

  if (!isUpdate || description !== undefined) {
    if (typeof description !== "string" || description.trim() === "") {
      return "description is required and must be a non-empty string";
    }
  }

  if (status !== undefined && !VALID_STATUSES.includes(status)) {
    return `status must be one of: ${VALID_STATUSES.join(", ")}`;
  }

  if (priority !== undefined && !VALID_PRIORITIES.includes(priority)) {
    return `priority must be one of: ${VALID_PRIORITIES.join(", ")}`;
  }

  if (isUpdate && title === undefined && description === undefined && status === undefined && priority === undefined) {
    return "Provide at least one field to update (title, description, status, or priority)";
  }

  return null;
}

// GET /tasks - list tasks with optional filtering, sorting, and pagination
router.get("/", (req, res) => {
  const { status, priority, search, sortBy = "id", order = "asc", page = "1", limit = "10" } = req.query;

  if (status !== undefined && !VALID_STATUSES.includes(status)) {
    return res.status(400).json({ error: `Invalid status filter. Use: ${VALID_STATUSES.join(", ")}` });
  }

  if (priority !== undefined && !VALID_PRIORITIES.includes(priority)) {
    return res.status(400).json({ error: `Invalid priority filter. Use: ${VALID_PRIORITIES.join(", ")}` });
  }

  const allowedSortFields = ["id", "title", "status", "priority", "createdAt"];
  if (!allowedSortFields.includes(sortBy)) {
    return res.status(400).json({ error: `Invalid sortBy field. Use: ${allowedSortFields.join(", ")}` });
  }

  if (order !== "asc" && order !== "desc") {
    return res.status(400).json({ error: "order must be 'asc' or 'desc'" });
  }

  const pageNum = Number(page);
  const limitNum = Number(limit);
  if (!Number.isInteger(pageNum) || pageNum < 1 || !Number.isInteger(limitNum) || limitNum < 1) {
    return res.status(400).json({ error: "page and limit must be positive integers" });
  }

  // Filter tasks based on query params
  let result = tasks.filter((task) => {
    if (status && task.status !== status) return false;
    if (priority && task.priority !== priority) return false;
    if (search) {
      const q = String(search).toLowerCase();
      const matchesTitle = task.title.toLowerCase().includes(q);
      const matchesDesc = task.description.toLowerCase().includes(q);
      if (!matchesTitle && !matchesDesc) return false;
    }
    return true;
  });

  // Sort on a shallow copy so the original order stays intact
  result = [...result].sort((a, b) => {
    let comparison = 0;
    if (sortBy === "id") {
      comparison = a.id - b.id;
    } else if (sortBy === "priority") {
      comparison = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
    } else {
      comparison = String(a[sortBy]).localeCompare(String(b[sortBy]));
    }
    return order === "desc" ? -comparison : comparison;
  });

  const total = result.length;
  const totalPages = Math.ceil(total / limitNum) || 1;
  const startIndex = (pageNum - 1) * limitNum;
  const paginatedTasks = result.slice(startIndex, startIndex + limitNum);

  res.status(200).json({
    total,
    page: pageNum,
    limit: limitNum,
    totalPages,
    tasks: paginatedTasks
  });
});

// GET /tasks/:id - get one task by id
router.get("/:id", (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: "Task ID must be a positive number" });
  }

  const task = findTaskById(id);
  if (!task) {
    return res.status(404).json({ error: "Task not found" });
  }

  res.status(200).json(task);
});

// POST /tasks - create a new task
router.post("/", (req, res) => {
  const validationError = validateTaskBody(req.body, false);
  if (validationError) {
    return res.status(400).json({ error: validationError });
  }

  const newTask = {
    id: nextId++,
    title: req.body.title.trim(),
    description: req.body.description.trim(),
    status: req.body.status || "pending",
    priority: req.body.priority || "medium",
    createdAt: new Date().toISOString()
  };

  tasks.push(newTask);
  res.status(201).json(newTask);
});

// PUT /tasks/:id - update an existing task
router.put("/:id", (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: "Task ID must be a positive number" });
  }

  const task = findTaskById(id);
  if (!task) {
    return res.status(404).json({ error: "Task not found" });
  }

  const validationError = validateTaskBody(req.body, true);
  if (validationError) {
    return res.status(400).json({ error: validationError });
  }

  if (req.body.title !== undefined) task.title = req.body.title.trim();
  if (req.body.description !== undefined) task.description = req.body.description.trim();
  if (req.body.status !== undefined) task.status = req.body.status;
  if (req.body.priority !== undefined) task.priority = req.body.priority;
  task.updatedAt = new Date().toISOString();

  res.status(200).json(task);
});

// DELETE /tasks/:id - delete a task
router.delete("/:id", (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: "Task ID must be a positive number" });
  }

  const index = tasks.findIndex((task) => task.id === id);
  if (index === -1) {
    return res.status(404).json({ error: "Task not found" });
  }

  const deletedTask = tasks.splice(index, 1)[0];
  res.status(200).json({
    message: "Task deleted successfully",
    task: deletedTask
  });
});

module.exports = router;
