import express from 'express';
import cors from 'cors';
import pg from 'pg';
import { v4 as uuidv4 } from 'uuid';
import dotenv from 'dotenv';
import swaggerUi from 'swagger-ui-express';
import YAML from 'yamljs';

dotenv.config();

const { Pool } = pg;
const app = express();
const port = process.env.PORT || 3002;

// Load Swagger document
const swaggerDocument = YAML.load('./swagger.yaml');
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.use(cors());
app.use(express.json());

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT || 5433,
});

// Middleware for catching async errors
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// ==========================================
// USERS
// ==========================================
app.get('/api/users', asyncHandler(async (req, res) => {
  const result = await pool.query('SELECT * FROM users ORDER BY id');
  res.json(result.rows);
}));

// ==========================================
// PROJECTS
// ==========================================
app.get('/api/projects', asyncHandler(async (req, res) => {
  const result = await pool.query(`
    SELECT id, title, status, requestor_id as "requestorId", 
           reviewer_id as "reviewerId", implementor_id as "implementorId",
           created_at as "createdAt", updated_at as "updatedAt"
    FROM projects 
    ORDER BY created_at DESC
  `);
  res.json(result.rows);
}));

app.post('/api/projects', asyncHandler(async (req, res) => {
  const { title, requestorId } = req.body;
  const id = uuidv4();
  const status = 'Draft';
  
  const result = await pool.query(`
    INSERT INTO projects (id, title, status, requestor_id)
    VALUES ($1, $2, $3, $4)
    RETURNING id, title, status, requestor_id as "requestorId", 
              created_at as "createdAt", updated_at as "updatedAt"
  `, [id, title, status, requestorId]);
  
  res.status(201).json(result.rows[0]);
}));

app.patch('/api/projects/:id/status', asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status, actorId } = req.body;
  
  let query = 'UPDATE projects SET status = $1, updated_at = CURRENT_TIMESTAMP';
  const params = [status, id];
  let paramIndex = 3;

  if (status === 'Approved' || status === 'Rejected') {
    query += `, reviewer_id = $${paramIndex}`;
    params.push(actorId);
    paramIndex++;
  } else if (status === 'Completed') {
    query += `, implementor_id = $${paramIndex}`;
    params.push(actorId);
    paramIndex++;
  }
  
  query += ' WHERE id = $2 RETURNING id, title, status, requestor_id as "requestorId", reviewer_id as "reviewerId", implementor_id as "implementorId", created_at as "createdAt", updated_at as "updatedAt"';

  const result = await pool.query(query, params);
  
  if (result.rows.length === 0) return res.status(404).json({ message: 'Project not found' });
  res.json(result.rows[0]);
}));

app.delete('/api/projects/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;
  
  // Note: ON DELETE CASCADE handles child records
  const result = await pool.query('DELETE FROM projects WHERE id = $1 RETURNING id', [id]);
  
  if (result.rows.length === 0) return res.status(404).json({ message: 'Project not found' });
  res.json({ message: 'Project deleted' });
}));

// ==========================================
// RELEASE DOCS
// ==========================================
app.get('/api/release-docs', asyncHandler(async (req, res) => {
  const result = await pool.query(`
    SELECT id, project_id as "projectId", purpose, phase, objective, created_at as "createdAt"
    FROM release_docs
  `);
  res.json(result.rows);
}));

app.post('/api/release-docs', asyncHandler(async (req, res) => {
  const { projectId, purpose, phase, objective } = req.body;
  const id = uuidv4();
  
  const result = await pool.query(`
    INSERT INTO release_docs (id, project_id, purpose, phase, objective)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING id, project_id as "projectId", purpose, phase, objective, created_at as "createdAt"
  `, [id, projectId, purpose, phase, objective]);
  
  res.status(201).json(result.rows[0]);
}));

app.delete('/api/release-docs/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;
  await pool.query('DELETE FROM release_docs WHERE id = $1', [id]);
  res.json({ message: 'Release doc deleted' });
}));

// ==========================================
// CHECKLIST STEPS
// ==========================================
app.get('/api/checklist-steps', asyncHandler(async (req, res) => {
  const result = await pool.query(`
    SELECT id, project_id as "projectId", header, details, completed_steps as "completedSteps"
    FROM checklist_steps
    ORDER BY order_index ASC
  `);
  res.json(result.rows);
}));

app.post('/api/checklist-steps', asyncHandler(async (req, res) => {
  const { projectId, header, details } = req.body;
  const id = uuidv4();
  
  // Get max order index for this project to append to end
  const orderResult = await pool.query('SELECT COALESCE(MAX(order_index), 0) + 1 as next_order FROM checklist_steps WHERE project_id = $1', [projectId]);
  const orderIndex = orderResult.rows[0].next_order;
  
  const result = await pool.query(`
    INSERT INTO checklist_steps (id, project_id, header, details, completed_steps, order_index)
    VALUES ($1, $2, $3, $4, '[]'::jsonb, $5)
    RETURNING id, project_id as "projectId", header, details, completed_steps as "completedSteps"
  `, [id, projectId, header, JSON.stringify(details), orderIndex]);
  
  res.status(201).json(result.rows[0]);
}));

app.delete('/api/checklist-steps/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;
  await pool.query('DELETE FROM checklist_steps WHERE id = $1', [id]);
  res.json({ message: 'Checklist step deleted' });
}));

app.patch('/api/checklist-steps/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { completedSteps } = req.body;

  if (completedSteps !== undefined) {
    const result = await pool.query(`
      UPDATE checklist_steps 
      SET completed_steps = $1::jsonb 
      WHERE id = $2 
      RETURNING id, project_id as "projectId", header, details, completed_steps as "completedSteps"
    `, [JSON.stringify(completedSteps), id]);
    
    if (result.rows.length === 0) return res.status(404).json({ message: 'Step not found' });
    return res.json(result.rows[0]);
  }
  
  res.status(400).json({ message: 'No valid fields to update' });
}));

app.post('/api/checklist-steps/reorder', asyncHandler(async (req, res) => {
  const { steps } = req.body; // array of { id } in new order
  
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    
    for (let i = 0; i < steps.length; i++) {
        await client.query('UPDATE checklist_steps SET order_index = $1 WHERE id = $2', [i, steps[i].id]);
    }
    
    await client.query('COMMIT');
    res.json({ message: 'Steps reordered successfully' });
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
}));

// ==========================================
// PARAMETERS
// ==========================================
app.get('/api/parameters', asyncHandler(async (req, res) => {
  const result = await pool.query(`
    SELECT id, project_id as "projectId", name, description, type, path, value, 
           actual_path as "actualPath", actual_value as "actualValue", is_new as "isNew"
    FROM parameters
  `);
  res.json(result.rows);
}));

app.post('/api/parameters', asyncHandler(async (req, res) => {
  const { projectId, name, description, type, path, value, isNew } = req.body;
  const id = uuidv4();
  
  const result = await pool.query(`
    INSERT INTO parameters (id, project_id, name, description, type, path, value, is_new)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    RETURNING id, project_id as "projectId", name, description, type, path, value, 
              actual_path as "actualPath", actual_value as "actualValue", is_new as "isNew"
  `, [id, projectId, name, description, type, path, value, isNew]);
  
  res.status(201).json(result.rows[0]);
}));

app.patch('/api/parameters/:id', asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { actualPath, actualValue } = req.body;
    
    // We'll dynamically build the update query based on what's provided
    const updates = [];
    const values = [];
    let paramIndex = 1;
    
    if (actualPath !== undefined) {
        updates.push(`actual_path = $${paramIndex++}`);
        values.push(actualPath);
    }
    if (actualValue !== undefined) {
        updates.push(`actual_value = $${paramIndex++}`);
        values.push(actualValue);
    }
    
    if (updates.length === 0) {
        return res.status(400).json({ message: 'No valid fields to update' });
    }
    
    values.push(id);
    const query = `
      UPDATE parameters 
      SET ${updates.join(', ')} 
      WHERE id = $${paramIndex} 
      RETURNING id, project_id as "projectId", name, description, type, path, value, 
                actual_path as "actualPath", actual_value as "actualValue", is_new as "isNew"
    `;
    
    const result = await pool.query(query, values);
    
    if (result.rows.length === 0) return res.status(404).json({ message: 'Parameter not found' });
    res.json(result.rows[0]);
}));

app.delete('/api/parameters/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;
  await pool.query('DELETE FROM parameters WHERE id = $1', [id]);
  res.json({ message: 'Parameter deleted' });
}));

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal Server Error', error: err.message });
});

app.listen(port, () => {
  console.log(`🚀 Backend API running on http://localhost:${port}`);
});
