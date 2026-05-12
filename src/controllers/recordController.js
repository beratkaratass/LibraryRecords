const db = require('../config/db');

// Public: View all books
exports.getAllBooks = async (req, res) => {
    try {
        const result = await db.query('SELECT * FROM books ORDER BY created_at DESC');
        res.render('index', { books: result.rows });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};

// Admin: Dashboard
exports.getAdminDashboard = async (req, res) => {
    try {
        const result = await db.query('SELECT * FROM books ORDER BY created_at DESC');
        res.render('admin', { books: result.rows, message: req.query.message });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};

// Admin: Get Add Form
exports.getAddBook = (req, res) => {
    res.render('add');
};

// Admin: Post Add Book
exports.postAddBook = async (req, res) => {
    const { title, author, year, status } = req.body;
    try {
        await db.query(
            'INSERT INTO books (title, author, year, status) VALUES ($1, $2, $3, $4)',
            [title, author, year, status]
        );
        res.redirect('/admin?message=Book added successfully');
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};

// Admin: Get Edit Form
exports.getEditBook = async (req, res) => {
    const { id } = req.params;
    try {
        const result = await db.query('SELECT * FROM books WHERE id = $1', [id]);
        if (result.rowCount === 0) {
            return res.redirect('/admin');
        }
        res.render('edit', { book: result.rows[0] });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};

// Admin: Post Edit Book
exports.postEditBook = async (req, res) => {
    const { id } = req.params;
    const { title, author, year, status } = req.body;
    try {
        await db.query(
            'UPDATE books SET title = $1, author = $2, year = $3, status = $4 WHERE id = $5',
            [title, author, year, status, id]
        );
        res.redirect('/admin?message=Book updated successfully');
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};

// Admin: Delete Book
exports.deleteBook = async (req, res) => {
    const { id } = req.params;
    try {
        await db.query('DELETE FROM books WHERE id = $1', [id]);
        res.redirect('/admin?message=Book deleted successfully');
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};
