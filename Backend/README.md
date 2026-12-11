# Osumare Tasks API

A simple REST API built with Node.js and Express to create, view, update, and delete tasks. Everything is stored in memory, so no database setup is required.

## Built With

- Node.js
- Express.js

## How to Run Locally

1. Open the `Backend` folder:
   ```bash
   cd Backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the server:
   ```bash
   npm start
   ```

The server runs on `http://localhost:3000` (or set `PORT` in your `.env`).

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/tasks` | Get all tasks (supports filter, sort, pagination) |
| `GET` | `/tasks/:id` | Get a single task by ID |
| `POST` | `/tasks` | Create a new task |
| `PUT` | `/tasks/:id` | Update an existing task |
| `DELETE` | `/tasks/:id` | Delete a task |

### 1. Get All Tasks (`GET /tasks`)

Optional query parameters:
- `status`: `pending`, `in-progress`, or `completed`
- `priority`: `low`, `medium`, or `high`
- `search`: keyword matched against `title` and `description`
- `sortBy`: `id` (default), `title`, `status`, `priority`, or `createdAt`
- `order`: `asc` (default) or `desc`
- `page`: page number (default `1`)
- `limit`: tasks per page (default `10`)

Sample request:
```bash
curl "http://localhost:3000/tasks?status=pending&sortBy=priority&order=desc&page=1&limit=5"
```

Sample response (`200 OK`):
```json
{
  "total": 1,
  "page": 1,
  "limit": 5,
  "totalPages": 1,
  "tasks": [
    {
      "id": 3,
      "title": "Write API documentation",
      "description": "Add request and response examples with curl commands",
      "status": "pending",
      "priority": "medium",
      "createdAt": "2026-12-11T09:15:00.000Z"
    }
  ]
}
```

### 2. Get One Task (`GET /tasks/:id`)

Sample request:
```bash
curl http://localhost:3000/tasks/1
```

Sample response (`200 OK`):
```json
{
  "id": 1,
  "title": "Setup project repo",
  "description": "Create GitHub repository and add initial Express setup",
  "status": "completed",
  "priority": "high",
  "createdAt": "2026-12-10T10:00:00.000Z"
}
```

If not found (`404 Not Found`):
```json
{
  "error": "Task not found"
}
```

### 3. Create a Task (`POST /tasks`)

Required fields: `title`, `description`. Optional: `status` (default `pending`), `priority` (default `medium`).

Sample request:
```bash
curl -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Review PR","description":"Check validation and status codes","priority":"high"}'
```

Sample response (`201 Created`):
```json
{
  "id": 4,
  "title": "Review PR",
  "description": "Check validation and status codes",
  "status": "pending",
  "priority": "high",
  "createdAt": "2026-12-11T13:40:44.751Z"
}
```

### 4. Update a Task (`PUT /tasks/:id`)

Send the fields you want to update in the JSON body.

Sample request:
```bash
curl -X PUT http://localhost:3000/tasks/4 \
  -H "Content-Type: application/json" \
  -d '{"status":"completed"}'
```

Sample response (`200 OK`):
```json
{
  "id": 4,
  "title": "Review PR",
  "description": "Check validation and status codes",
  "status": "completed",
  "priority": "high",
  "createdAt": "2026-12-11T13:40:44.751Z",
  "updatedAt": "2026-12-11T13:40:44.769Z"
}
```

### 5. Delete a Task (`DELETE /tasks/:id`)

Sample request:
```bash
curl -X DELETE http://localhost:3000/tasks/4
```

Sample response (`200 OK`):
```json
{
  "message": "Task deleted successfully",
  "task": {
    "id": 4,
    "title": "Review PR",
    "description": "Check validation and status codes",
    "status": "completed",
    "priority": "high",
    "createdAt": "2026-12-11T13:40:44.751Z",
    "updatedAt": "2026-12-11T13:40:44.769Z"
  }
}
```

## Error Responses

- `400 Bad Request`: Missing required fields, invalid query params, invalid ID, or broken JSON body.
- `404 Not Found`: Task ID does not exist or invalid route.
- `500 Internal Server Error`: Something went wrong on the server.