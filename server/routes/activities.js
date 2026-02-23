const express = require('express');
const router = express.Router();
const db = require('../db/database');

router.get('/', (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 50;
  const offset = (page - 1) * limit;
  const search = req.query.search || '';
  const type = req.query.type || '';
  const source = req.query.source || '';
  const campaign = req.query.campaign || '';
  const dateFrom = req.query.dateFrom || '';
  const dateTo = req.query.dateTo || '';

  let where = 'WHERE 1=1';
  const params = [];

  if (search) {
    where += ' AND (activities.subject LIKE ? OR activities.notes LIKE ? OR contacts.first_name LIKE ? OR contacts.last_name LIKE ?)';
    params.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
  }
  if (type) { where += ' AND activities.type = ?'; params.push(type); }
  if (source) { where += ' AND activities.source = ?'; params.push(source); }
  if (campaign) { where += ' AND activities.subject LIKE ?'; params.push(`${campaign}%`); }
  if (dateFrom) { where += ' AND activities.date >= ?'; params.push(dateFrom); }
  if (dateTo) { where += ' AND activities.date <= ?'; params.push(dateTo); }

  const total = db.prepare(`
    SELECT COUNT(*) as count FROM activities
    LEFT JOIN contacts ON activities.contact_id = contacts.id
    ${where}
  `).get(...params).count;

  const activities = db.prepare(`
    SELECT activities.*, contacts.first_name, contacts.last_name
    FROM activities LEFT JOIN contacts ON activities.contact_id = contacts.id
    ${where}
    ORDER BY activities.date DESC
    LIMIT ? OFFSET ?
  `).all(...params, limit, offset);

  res.json({
    activities,
    total,
    page,
    totalPages: Math.ceil(total / limit),
    limit
  });
});

router.get('/campaigns', (req, res) => {
  const campaigns = db.prepare(`
    SELECT DISTINCT SUBSTR(subject, 1, INSTR(subject, ' →') - 1) as campaign
    FROM activities
    WHERE source = 'apollo' AND subject LIKE '% →%'
    ORDER BY campaign
  `).all();
  res.json(campaigns.map(c => c.campaign).filter(Boolean));
});

router.post('/', (req, res) => {
  const { contact_id, deal_id, type, subject, notes, date } = req.body;
  const result = db.prepare(`
    INSERT INTO activities (contact_id, deal_id, type, subject, notes, date)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(contact_id, deal_id, type, subject, notes, date || new Date().toISOString());
  res.json({ id: result.lastInsertRowid, ...req.body });
});

router.delete('/:id', (req, res) => {
  db.prepare('DELETE FROM activities WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

module.exports = router;