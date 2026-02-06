import express, { Request, Response } from 'express';

interface Todo {
  id: number;
  title: string;
  completed: boolean;
  createdAt: string;
}

let todos: Todo[] = [];
let nextId = 1;

export function resetTodos(): void {
  todos = [];
  nextId = 1;
}

export function createApp() {
  const app = express();
  app.use(express.json());

  app.get('/todos', (_req: Request, res: Response) => {
    res.json(todos);
  });

  app.post('/todos', (req: Request, res: Response) => {
    const { title, completed } = req.body;

    if (typeof title !== 'string' || title.trim() === '') {
      res.status(400).json({ error: 'Title is required and must be a non-empty string' });
      return;
    }

    if (completed !== undefined && typeof completed !== 'boolean') {
      res.status(400).json({ error: 'Completed must be a boolean' });
      return;
    }

    const todo: Todo = {
      id: nextId++,
      title,
      completed: completed ?? false,
      createdAt: new Date().toISOString(),
    };

    todos.push(todo);
    res.status(201).json(todo);
  });

  app.get('/todos/:id', (req: Request, res: Response) => {
    const id = Number(req.params.id);

    if (isNaN(id)) {
      res.status(400).json({ error: 'Invalid id: must be a number' });
      return;
    }

    const todo = todos.find((t) => t.id === id);
    if (!todo) {
      res.status(404).json({ error: 'Todo not found' });
      return;
    }

    res.json(todo);
  });

  app.put('/todos/:id', (req: Request, res: Response) => {
    const id = Number(req.params.id);

    if (isNaN(id)) {
      res.status(400).json({ error: 'Invalid id: must be a number' });
      return;
    }

    const todo = todos.find((t) => t.id === id);
    if (!todo) {
      res.status(404).json({ error: 'Todo not found' });
      return;
    }

    const { title, completed } = req.body;

    if (title !== undefined) {
      if (typeof title !== 'string' || title.trim() === '') {
        res.status(400).json({ error: 'Title must be a non-empty string' });
        return;
      }
      todo.title = title;
    }

    if (completed !== undefined) {
      if (typeof completed !== 'boolean') {
        res.status(400).json({ error: 'Completed must be a boolean' });
        return;
      }
      todo.completed = completed;
    }

    res.json(todo);
  });

  app.delete('/todos/:id', (req: Request, res: Response) => {
    const id = Number(req.params.id);

    if (isNaN(id)) {
      res.status(400).json({ error: 'Invalid id: must be a number' });
      return;
    }

    const index = todos.findIndex((t) => t.id === id);
    if (index === -1) {
      res.status(404).json({ error: 'Todo not found' });
      return;
    }

    todos.splice(index, 1);
    res.json({ message: 'Todo deleted' });
  });

  return app;
}
