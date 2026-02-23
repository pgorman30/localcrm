const express = require('express');
const router = express.Router();
const db = require('../db/database');

router.get('/', (req, res) => {
  const contacts = db.prepare('SELECT * FROM contacts ORDER BY created_at DESC').all();
  res.json(contacts);
});

router.get('/:id', (req, res) => {
  const contact = db.prepare('SELECT * FROM contacts WHERE id = ?').get(req.params.id);
  if (!contact) return res.status(404).json({ error: 'Contact not found' });

  const activities = db.prepare(`
    SELECT * FROM activities WHERE contact_id = ? ORDER BY date DESC
  `).all(req.params.id);

  const deals = db.prepare(`
    SELECT * FROM deals WHERE contact_id = ? ORDER BY created_at DESC
  `).all(req.params.id);

  res.json({ ...contact, activities, deals });
});

router.post('/', (req, res) => {
  const { first_name, last_name, email, phone, company, title, linkedin, tags } = req.body;
  const stmt = db.prepare(`
    INSERT INTO contacts (first_name, last_name, email, phone, company, title, linkedin, tags)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const result = stmt.run(first_name, last_name, email, phone, company, title, linkedin, tags);
  res.json({ id: result.lastInsertRowid, ...req.body });
});

router.put('/:id', (req, res) => {
  const { first_name, last_name, email, phone, company, title, linkedin, tags } = req.body;
  db.prepare(`
    UPDATE contacts SET first_name=?, last_name=?, email=?, phone=?, company=?, title=?, linkedin=?, tags=?, updated_at=CURRENT_TIMESTAMP
    WHERE id=?
  `).run(first_name, last_name, email, phone, company, title, linkedin, tags, req.params.id);
  res.json({ success: true });
});

router.delete('/:id', (req, res) => {
  db.prepare('DELETE FROM contacts WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

module.exports = router;