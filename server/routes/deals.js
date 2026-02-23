const express = require('express');
const router = express.Router();
const db = require('../db/database');

router.get('/', (req, res) => {
  const deals = db.prepare(`
    SELECT deals.*, contacts.first_name, contacts.last_name, contacts.company
    FROM deals LEFT JOIN contacts ON deals.contact_id = contacts.id
    ORDER BY deals.created_at DESC
  `).all();
  res.json(deals);
});

router.post('/', (req, res) => {
  const { name, contact_id, stage, value, close_date, notes } = req.body;
  const result = db.prepare(`
    INSERT INTO deals (name, contact_id, stage, value, close_date, notes)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(name, contact_id, stage, value, close_date, notes);
  res.json({ id: result.lastInsertRowid, ...req.body });
});

router.put('/:id', (req, res) => {
  const { name, contact_id, stage, value, close_date, notes } = req.body;
  db.prepare(`
    UPDATE deals SET name=?, contact_id=?, stage=?, value=?, close_date=?, notes=?, updated_at=CURRENT_TIMESTAMP
    WHERE id=?
  `).run(name, contact_id, stage, value, close_date, notes, req.params.id);
  res.json({ success: true });
});

router.delete('/:id', (req, res) => {
  db.prepare('DELETE FROM deals WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

module.exports = router;