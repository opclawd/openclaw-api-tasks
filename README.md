# API Tasks

Simple REST API for task management using Express and JSON file storage.

## Setup

```bash
npm install
npm start
```

Server runs on `http://localhost:3000` by default.

## API Endpoints

### List all tasks
```http
GET /tasks
```

Response:
```json
{
  "success": true,
  "count": 2,
  "tasks": [
    {
      "id": "1707300000000",
      "title": "Buy groceries",
      "description": "Milk, eggs, bread",
      "completed": false,
      "createdAt": "2024-02-07T10:00:00.000Z"
    }
  ]
}
```

### Get single task
```http
GET /tasks/:id
```

### Create task
```http
POST /tasks
Content-Type: application/json

{
  "title": "New task",
  "description": "Task description",
  "completed": false
}
```

### Update task
```http
PUT /tasks/:id
Content-Type: application/json

{
  "title": "Updated title",
  "completed": true
}
```

### Delete task
```http
DELETE /tasks/:id
```

### Health check
```http
GET /health
```

## Data Storage

Tasks are stored in `db.json` as a JSON file. No database required.

## Example Usage

```bash
# Create a task
curl -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Learn Express","description":"Build a REST API"}'

# List all tasks
curl http://localhost:3000/tasks

# Update a task
curl -X PUT http://localhost:3000/tasks/1707300000000 \
  -H "Content-Type: application/json" \
  -d '{"completed":true}'

# Delete a task
curl -X DELETE http://localhost:3000/tasks/1707300000000
```
