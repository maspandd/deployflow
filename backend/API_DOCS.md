# DeployFlow Backend API Documentation

The backend API is a Node.js Express server connected to a PostgreSQL database. It serves RESTful endpoints on `http://localhost:3002/api`.

All endpoints accept and return JSON.

---

## 👥 Users

### `GET /api/users`
Retrieves a list of all users in the system.
- **Method**: `GET`
- **Response**: `200 OK`
```json
[
  {
    "id": "u1",
    "name": "Alice (Requestor)",
    "role": "Requestor"
  }
]
```

---

## 📁 Projects

### `GET /api/projects`
Retrieves all projects, ordered by creation date descending.
- **Method**: `GET`
- **Response**: `200 OK`
```json
[
  {
    "id": "uuid",
    "title": "Project Alpha",
    "status": "Draft",
    "requestorId": "u1",
    "reviewerId": null,
    "implementorId": null,
    "createdAt": "2023-10-25T10:00:00Z",
    "updatedAt": "2023-10-25T10:00:00Z"
  }
]
```

### `POST /api/projects`
Creates a newly drafted project.
- **Method**: `POST`
- **Body Request**:
```json
{
  "title": "Project Alpha",
  "requestorId": "u1"
}
```
- **Response**: `201 Created`

### `PATCH /api/projects/:id/status`
Updates the status of a project. Automatically records the actor (reviewer or implementor) when the status changes to `Approved`, `Rejected`, or `Completed`.
- **Method**: `PATCH`
- **Body Request**:
```json
{
  "status": "Approved",
  "actorId": "u2"
}
```
- **Response**: `200 OK`

### `DELETE /api/projects/:id`
Deletes a project. This cascades and deletes all associated checklist steps, release docs, and parameters.
- **Method**: `DELETE`
- **Response**: `200 OK`

---

## 📄 Release Documents

### `GET /api/release-docs`
Retrieves all release documents.
- **Method**: `GET`
- **Response**: `200 OK`

### `POST /api/release-docs`
Adds a release document to a project.
- **Method**: `POST`
- **Body Request**:
```json
{
  "projectId": "uuid",
  "purpose": "Deploy new feature",
  "phase": "Phase 1",
  "objective": "Improve UX"
}
```
- **Response**: `201 Created`

### `DELETE /api/release-docs/:id`
Deletes a specific release document.
- **Method**: `DELETE`
- **Response**: `200 OK`

---

## ✅ Checklist Steps

### `GET /api/checklist-steps`
Retrieves all checklist steps ordered by their configured execution order.
- **Method**: `GET`
- **Response**: `200 OK`

### `POST /api/checklist-steps`
Creates a new checklist step for a project.
- **Method**: `POST`
- **Body Request**:
```json
{
  "projectId": "uuid",
  "header": "Database Backup",
  "details": ["Run pg_dump", "Verify backup footprint"]
}
```
- **Response**: `201 Created`

### `PATCH /api/checklist-steps/:id`
Updates checklist step execution configurations. Currently utilized by the Implementor to check off internal checkboxes.
- **Method**: `PATCH`
- **Body Request**:
```json
{
  "completedSteps": [0, 1] 
}
```
- **Note**: Array indicates the index of the details that have been completed.
- **Response**: `200 OK`

### `POST /api/checklist-steps/reorder`
Reorders steps within a project.
- **Method**: `POST`
- **Body Request**:
```json
{
  "steps": [
    { "id": "step-uuid-2" },
    { "id": "step-uuid-1" }
  ]
}
```
- **Response**: `200 OK`

### `DELETE /api/checklist-steps/:id`
Deletes a checklist step.
- **Method**: `DELETE`
- **Response**: `200 OK`

---

## ⚙️ Object Parameters

### `GET /api/parameters`
Retrieves all object parameters.
- **Method**: `GET`
- **Response**: `200 OK`

### `POST /api/parameters`
Creates a target system object parameter for a project.
- **Method**: `POST`
- **Body Request**:
```json
{
  "projectId": "uuid",
  "name": "API_KEY",
  "description": "Stripe secret key",
  "type": "Environment Variable",
  "path": "/etc/secrets",
  "value": "sk_test_123",
  "isNew": true
}
```
- **Response**: `201 Created`

### `PATCH /api/parameters/:id`
Records execution results by the Implementor for a specific parameter.
- **Method**: `PATCH`
- **Body Request**:
```json
{
  "actualPath": "/etc/secrets/stripe",
  "actualValue": "sk_test_123_verified"
}
```
- **Response**: `200 OK`

### `DELETE /api/parameters/:id`
Deletes an object parameter.
- **Method**: `DELETE`
- **Response**: `200 OK`
