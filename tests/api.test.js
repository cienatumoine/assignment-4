const request = require('supertest');
const { app, resetBooks } = require('../server');

beforeEach(() => resetBooks());

describe('Books API', () => {
  test('GET /api/books returns all books', async () => {
    const res = await request(app).get('/api/books');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(3);
  });

  test('GET /api/books/:id returns a single book', async () => {
    const res = await request(app).get('/api/books/1');
    expect(res.status).toBe(200);
    expect(res.body.id).toBe(1);
    expect(res.body.title).toBe('The Great Gatsby');
  });

  test('GET /api/books/:id returns 404 for missing book', async () => {
    const res = await request(app).get('/api/books/999');
    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty('error');
  });

  test('POST /api/books creates a new book', async () => {
    const payload = { title: 'Brave New World', author: 'Aldous Huxley', genre: 'Dystopian', copiesAvailable: 4 };
    const res = await request(app).post('/api/books').send(payload);
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ title: payload.title, author: payload.author });

    const all = await request(app).get('/api/books');
    expect(all.body.length).toBe(4);
  });

  test('POST /api/books returns 400 when title/author missing', async () => {
    const res = await request(app).post('/api/books').send({ title: 'No Author' });
    expect(res.status).toBe(400);
  });

  test('PUT /api/books/:id updates fields', async () => {
    const res = await request(app).put('/api/books/2').send({ copiesAvailable: 10, genre: 'Classic Fiction' });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id: 2, copiesAvailable: 10, genre: 'Classic Fiction' });
  });

  test('PUT /api/books/:id returns 404 for unknown id', async () => {
    const res = await request(app).put('/api/books/999').send({ title: 'Nope' });
    expect(res.status).toBe(404);
  });

  test('DELETE /api/books/:id removes a book', async () => {
    const del = await request(app).delete('/api/books/3');
    expect(del.status).toBe(204);

    const check = await request(app).get('/api/books/3');
    expect(check.status).toBe(404);
  });

  test('DELETE /api/books/:id returns 404 for unknown id', async () => {
    const res = await request(app).delete('/api/books/999');
    expect(res.status).toBe(404);
  });
});