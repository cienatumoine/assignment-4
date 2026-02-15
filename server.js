// server.js
const express = require('express');
const app = express();
app.use(express.json());

// --- seed + in-memory store ---
function seed() {
  return [
    { id: 1, title: "The Great Gatsby", author: "F. Scott Fitzgerald", genre: "Fiction",            copiesAvailable: 5 },
    { id: 2, title: "To Kill a Mockingbird", author: "Harper Lee",      genre: "Fiction",            copiesAvailable: 3 },
    { id: 3, title: "1984",                 author: "George Orwell",    genre: "Dystopian Fiction",  copiesAvailable: 7 }
  ];
}

let books = seed();

function resetBooks() {
  books = seed();
}

function nextId() {
  return books.length ? Math.max(...books.map(b => b.id)) + 1 : 1;
}

// --- GET all ---
app.get('/api/books', (req, res) => {
  res.json(books);
});

// --- GET by id ---
app.get('/api/books/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const book = books.find(b => b.id === id);
  if (!book) return res.status(404).json({ error: 'Book not found' });
  res.json(book);
});

// --- POST create ---
app.post('/api/books', (req, res) => {
  const { title, author, genre, copiesAvailable } = req.body || {};
  if (!title || !author) {
    return res.status(400).json({ error: 'title and author are required' });
  }
  const newBook = {
    id: nextId(),
    title,
    author,
    genre: genre ?? "",
    copiesAvailable: Number.isInteger(copiesAvailable) ? copiesAvailable : 0
  };
  books.push(newBook);
  res.status(201).json(newBook);
});

// --- PUT update ---
app.put('/api/books/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const book = books.find(b => b.id === id);
  if (!book) return res.status(404).json({ error: 'Book not found' });

  const { title, author, genre, copiesAvailable } = req.body || {};
  if (title !== undefined) book.title = title;
  if (author !== undefined) book.author = author;
  if (genre !== undefined) book.genre = genre;
  if (copiesAvailable !== undefined) book.copiesAvailable = copiesAvailable;

  res.json(book);
});

// --- DELETE remove ---
app.delete('/api/books/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const idx = books.findIndex(b => b.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Book not found' });

  books.splice(idx, 1);
  res.status(204).send();
});

// --- only start server when run directly (NOT under Jest) ---
if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

// export for tests
module.exports = { app, resetBooks };