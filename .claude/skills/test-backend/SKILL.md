---
name: test-backend
description: This is a quick test suite for the FastAPI backend using curl commands. Use this skill to verify all CRUD backend API endpoints.
---
# Test Backend API Skill

## Description
This skill provides a comprehensive test suite for the FastAPI backend using curl commands. It tests all CRUD operations for the todo API endpoints and verifies proper functionality.

## Prerequisites
- FastAPI server running on http://localhost:8000
- curl command available in the terminal

## Usage
Run this skill to test all backend API endpoints with curl commands.

## Steps

### 1. Test Health Endpoint
```bash
curl -X GET http://localhost:8000/api/health
```
**Expected Output:** `{"status":"ok"}`

### 2. Get All Todos (Check current state)
```bash
curl -X GET http://localhost:8000/api/todos
```
**Expected Output:** Array of existing todos (may be empty `[]` or contain items from previous runs)

**Note:** Due to database persistence, todo IDs may not start at 1. Record the IDs returned to use in subsequent tests.

### 3. Create First Todo
```bash
curl -X POST http://localhost:8000/api/todos \
  -H "Content-Type: application/json" \
  -d '{"title":"Test first todo item"}'
```
**Expected Output:** JSON with auto-generated `id`, `title:"Test first todo item"`, `completed:false`, timestamps

**Important:** Note the `id` returned (e.g., `id:5`) and use this ID in update/delete operations below.

### 4. Create Second Todo
```bash
curl -X POST http://localhost:8000/api/todos \
  -H "Content-Type: application/json" \
  -d '{"title":"Learn FastAPI"}'
```
**Expected Output:** JSON with auto-generated `id`, `title:"Learn FastAPI"`, `completed:false`, timestamps

**Important:** Note the `id` returned (e.g., `id:6`) and use this ID in update/delete operations below.

### 5. Get All Todos (Verify creation)
```bash
curl -X GET http://localhost:8000/api/todos
```
**Expected Output:** Array with newly created todos (ordered by created_at DESC)

### 6. Update Todo Completion Status
```bash
# Replace {TODO_ID} with the actual ID from step 3
curl -X PUT http://localhost:8000/api/todos/{TODO_ID} \
  -H "Content-Type: application/json" \
  -d '{"completed":true}'
```
**Expected Output:** JSON with specified ID, `completed:true`, updated `updated_at` timestamp

**Example:** If step 3 returned `id:5`, use `http://localhost:8000/api/todos/5`

### 7. Update Todo Title
```bash
# Replace {TODO_ID} with the actual ID from step 4
curl -X PUT http://localhost:8000/api/todos/{TODO_ID} \
  -H "Content-Type: application/json" \
  -d '{"title":"Master FastAPI and React"}'
```
**Expected Output:** JSON with specified ID, updated title, new `updated_at` timestamp

**Example:** If step 4 returned `id:6`, use `http://localhost:8000/api/todos/6`

### 8. Get All Todos (Verify updates)
```bash
curl -X GET http://localhost:8000/api/todos
```
**Expected Output:** Array with todos showing updated values

### 9. Delete First Todo
```bash
# Replace {TODO_ID} with the actual ID from step 3
curl -X DELETE http://localhost:8000/api/todos/{TODO_ID}
```
**Expected Output:** `{"message":"Todo deleted successfully"}`

### 10. Get All Todos (Verify deletion)
```bash
curl -X GET http://localhost:8000/api/todos
```
**Expected Output:** Array without the deleted todo

### 11. Test 404 Error - Get Non-existent Todo
```bash
curl -X PUT http://localhost:8000/api/todos/999 \
  -H "Content-Type: application/json" \
  -d '{"title":"This should fail"}'
```
**Expected Output:** 404 error with `{"detail":"Todo not found"}`

### 12. Test 404 Error - Delete Non-existent Todo
```bash
curl -X DELETE http://localhost:8000/api/todos/999
```
**Expected Output:** 404 error with `{"detail":"Todo not found"}`

## Success Criteria
All curl commands should return expected responses with appropriate HTTP status codes:
- ✅ 200 OK for successful GET, PUT, DELETE operations
- ✅ 201 Created for successful POST operations
- ✅ 404 Not Found for non-existent resources
- ✅ All JSON responses properly formatted
- ✅ Timestamps in ISO 8601 format with UTC timezone
- ✅ Data persistence verified across operations

## Notes
- **Database Persistence:** The SQLite database persists between test runs. Todo IDs are auto-incremented, so newly created todos will have IDs higher than any previous todos.
- **Fresh Start:** For a clean test with IDs starting at 1, delete `server/todos.db` before running tests.
- **Dynamic IDs:** Always use the actual IDs returned from POST operations when testing PUT/DELETE operations. Don't assume IDs will be 1, 2, 3, etc.
- **Test Sequence:** Run tests in sequence as some tests depend on data created by previous tests.
- **Timestamps:** All timestamps should be in ISO 8601 format with UTC timezone (e.g., `2025-12-16T01:39:17.324407+00:00`).
- **Ordering:** Todos are returned in reverse chronological order (newest first).
