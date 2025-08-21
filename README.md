# Task Manager API

This is a simple RESTful API for a Task Manager application built with Node.js, Express, and MongoDB.

## Setup

1. Clone the repository.
2. Install dependencies: `npm install`
3. Create a `.env` file in the root directory and add the environment variables based on `.env.example`.
4. Start the server: `npm run dev`

## Running with Docker

1. Make sure you have Docker and Docker Compose installed.
2. Create a `.env` file and set the `MONGO_URI` to the Docker-specific URI from `.env.example`.
3. Build and run the containers:
   ```bash
   docker-compose up --build
   ```

## API Endpoints

### Tags

- `POST /api/tags` - Create a new tag
  - Body: `{ "name": "Urgent", "color": "#ff0000" }`
- `GET /api/tags` - Get all tags
- `PUT /api/tags/:id` - Update a tag
  - Body: `{ "name": "High Priority" }`
- `DELETE /api/tags/:id` - Delete a tag

### Todos

- `POST /api/todos` - Create a new todo
  - Body: `{ "name": "Finish project report", "deadline": "2023-12-31", "tagIds": ["tagId1", "tagId2"] }`
- `GET /api/todos` - Get todos with optional filters
  - Query params: `?state=pending&tag=tagId1&assignee=userId1`
- `PUT /api/todos/:id` - Update a todo
  - Body: `{ "state": "in-progress" }`
- `DELETE /api/todos/:id` - Delete a todo
- `POST /api/todos/reorder` - Reorder todos
  - Body: `{ "orderedIds": ["todoId2", "todoId1", "todoId3"] }`

### SubTodos

- `POST /api/subtodos` - Create a new sub-todo
  - Body: `{ "todoId": "parentTodoId", "name": "Draft introduction" }`
- `PUT /api/subtodos/:id` - Update a sub-todo
  - Body: `{ "isDone": true }`
- `DELETE /api/subtodos/:id` - Delete a sub-todo
- `POST /api/subtodos/reorder` - Reorder sub-todos
  - Body: `{ "orderedIds": ["subTodoId2", "subTodoId1"] }`
