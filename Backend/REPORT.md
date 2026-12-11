# Approach & Implementation Report

## 1. Project Structure

To keep the codebase easy to follow and maintain, the backend is split into two main files:

- `server.js`: Sets up the Express app, parses incoming JSON bodies, mounts the `/tasks` router, and handles 404 routes and unexpected server errors.
- `routes/tasks.js`: Holds the in-memory task collection, input validation, CRUD route handlers, and query logic (filtering, sorting, pagination).

Separating the server setup from the route handlers makes it simple to add new resources or swap in a database later without rewriting `server.js`.

## 2. Data Structure Choice

Since no database is required, tasks are stored in an in-memory JavaScript array (`tasks`) along with an incrementing integer counter (`nextId`) for unique IDs.

- **Why an array?**
  - `Array.prototype.filter`, `sort`, and `slice` work directly on arrays without converting keys on every `GET /tasks` call.
  - Because `nextId` increments monotonically even after deletions, deleted IDs are never reused.
- **Trade-off:** Lookups by ID (`find` / `findIndex`) take `O(n)` time instead of `O(1)` like a `Map` or plain object, which is fast for small in-memory collections. Switching to a `Map` later if the dataset grows is straightforward.

## 3. Filtering, Sorting, and Pagination Logic

In `GET /tasks`, query operations are applied in a fixed order:

1. **Validate query params first:** Check `status`, `priority`, `sortBy`, `order`, `page`, and `limit` upfront and return `400 Bad Request` early if any value is invalid.
2. **Filter (`O(n)`):** Run `.filter()` once over the array matching `status`, `priority`, and case-insensitive `search` against `title` and `description`.
3. **Sort (`O(k log k)`):** Sort a shallow copy (`[...result]`) of the filtered items (`k <= n`) so the original insertion order in `tasks` is never mutated. Priority sorting uses a rank map (`low: 1, medium: 2, high: 3`) instead of alphabetical sorting so `high > medium > low` works naturally.
4. **Paginate (`O(limit)`):** Slice the sorted array using `startIndex = (page - 1) * limit` and return `total`, `page`, `limit`, `totalPages`, and `tasks`. Filtering and sorting happen *before* slicing so pagination metadata (`total` and `totalPages`) reflects the matched dataset accurately.

## 4. Validation & Error Handling

- **Shared validation helper (`validateTaskBody`):** Handles both `POST /tasks` (requires `title` and `description`) and `PUT /tasks/:id` (validates whichever fields are provided and ensures at least one updatable field is present).
- **ID parsing:** Non-numeric or non-positive IDs return `400 Bad Request` rather than failing inside a lookup.
- **Global middleware:** A dedicated 4-argument Express error handler catches malformed JSON payloads (`SyntaxError` from `express.json()`) as `400 Bad Request`, while unexpected errors return a clean `500` JSON response without leaking internal stack traces.
