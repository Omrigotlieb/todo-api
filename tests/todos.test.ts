import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp, resetTodos } from '../src/app';

const app = createApp();

beforeEach(() => {
  resetTodos();
});

describe('GET /todos', () => {
  it('should return an empty array when no todos exist', async () => {
    const res = await request(app).get('/todos');

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('should return all todos after creating some', async () => {
    await request(app).post('/todos').send({ title: 'First' });
    await request(app).post('/todos').send({ title: 'Second' });

    const res = await request(app).get('/todos');

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    expect(res.body[0].title).toBe('First');
    expect(res.body[1].title).toBe('Second');
  });
});

describe('POST /todos', () => {
  it('should create a todo with title and return 201', async () => {
    const res = await request(app)
      .post('/todos')
      .send({ title: 'Buy groceries' });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      id: 1,
      title: 'Buy groceries',
      completed: false,
    });
    expect(res.body.createdAt).toBeDefined();
  });

  it('should auto-increment ids for each new todo', async () => {
    const res1 = await request(app).post('/todos').send({ title: 'First' });
    const res2 = await request(app).post('/todos').send({ title: 'Second' });

    expect(res1.body.id).toBe(1);
    expect(res2.body.id).toBe(2);
  });

  it('should accept an optional completed field', async () => {
    const res = await request(app)
      .post('/todos')
      .send({ title: 'Already done', completed: true });

    expect(res.status).toBe(201);
    expect(res.body.completed).toBe(true);
  });

  it('should default completed to false when not provided', async () => {
    const res = await request(app)
      .post('/todos')
      .send({ title: 'New task' });

    expect(res.body.completed).toBe(false);
  });

  it('should return 400 when title is missing', async () => {
    const res = await request(app).post('/todos').send({});

    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
  });

  it('should return 400 when title is an empty string', async () => {
    const res = await request(app).post('/todos').send({ title: '' });

    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
  });

  it('should return 400 when title is only whitespace', async () => {
    const res = await request(app).post('/todos').send({ title: '   ' });

    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
  });

  it('should store a valid ISO date string in createdAt', async () => {
    const res = await request(app)
      .post('/todos')
      .send({ title: 'Check date' });

    const date = new Date(res.body.createdAt);
    expect(date.toISOString()).toBe(res.body.createdAt);
  });
});

describe('GET /todos/:id', () => {
  it('should return a specific todo by id', async () => {
    await request(app).post('/todos').send({ title: 'Find me' });

    const res = await request(app).get('/todos/1');

    expect(res.status).toBe(200);
    expect(res.body.title).toBe('Find me');
    expect(res.body.id).toBe(1);
  });

  it('should return 404 when todo does not exist', async () => {
    const res = await request(app).get('/todos/999');

    expect(res.status).toBe(404);
    expect(res.body.error).toBeDefined();
  });

  it('should return 400 for non-numeric id', async () => {
    const res = await request(app).get('/todos/abc');

    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
  });
});

describe('PUT /todos/:id', () => {
  it('should update a todo title and completed status', async () => {
    await request(app).post('/todos').send({ title: 'Original' });

    const res = await request(app)
      .put('/todos/1')
      .send({ title: 'Updated', completed: true });

    expect(res.status).toBe(200);
    expect(res.body.title).toBe('Updated');
    expect(res.body.completed).toBe(true);
  });

  it('should allow partial update of only completed', async () => {
    await request(app).post('/todos').send({ title: 'Keep title' });

    const res = await request(app)
      .put('/todos/1')
      .send({ completed: true });

    expect(res.status).toBe(200);
    expect(res.body.title).toBe('Keep title');
    expect(res.body.completed).toBe(true);
  });

  it('should return 404 when updating a non-existent todo', async () => {
    const res = await request(app)
      .put('/todos/999')
      .send({ title: 'Ghost' });

    expect(res.status).toBe(404);
    expect(res.body.error).toBeDefined();
  });

  it('should return 400 for non-numeric id', async () => {
    const res = await request(app)
      .put('/todos/abc')
      .send({ title: 'Updated' });

    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
  });

  it('should return 400 when updating title to empty string', async () => {
    await request(app).post('/todos').send({ title: 'Valid' });

    const res = await request(app)
      .put('/todos/1')
      .send({ title: '' });

    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
  });

  it('should preserve createdAt after update', async () => {
    const created = await request(app)
      .post('/todos')
      .send({ title: 'Original' });

    const updated = await request(app)
      .put('/todos/1')
      .send({ title: 'Updated' });

    expect(updated.body.createdAt).toBe(created.body.createdAt);
  });
});

describe('DELETE /todos/:id', () => {
  it('should delete a todo and return 200', async () => {
    await request(app).post('/todos').send({ title: 'Delete me' });

    const res = await request(app).delete('/todos/1');
    expect(res.status).toBe(200);

    const getRes = await request(app).get('/todos/1');
    expect(getRes.status).toBe(404);
  });

  it('should return 404 when deleting a non-existent todo', async () => {
    const res = await request(app).delete('/todos/999');

    expect(res.status).toBe(404);
    expect(res.body.error).toBeDefined();
  });

  it('should return 400 for non-numeric id', async () => {
    const res = await request(app).delete('/todos/abc');

    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
  });

  it('should not affect other todos when one is deleted', async () => {
    await request(app).post('/todos').send({ title: 'Keep' });
    await request(app).post('/todos').send({ title: 'Remove' });
    await request(app).post('/todos').send({ title: 'Also keep' });

    await request(app).delete('/todos/2');

    const res = await request(app).get('/todos');
    expect(res.body).toHaveLength(2);
    expect(res.body[0].title).toBe('Keep');
    expect(res.body[1].title).toBe('Also keep');
  });
});
