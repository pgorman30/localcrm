const express = require('express');
const router = express.Router();
const db = require('../db/database');

router.get('/stats', (req, res) => {
  // Activity breakdown by type
  const activityByType = db.prepare(`
    SELECT type, COUNT(*) as count FROM activities
    GROUP BY type ORDER BY count DESC
  `).all();

  // Top 10 campaigns by email count
  const topCampaigns = db.prepare(`
    SELECT 
      SUBSTR(subject, 1, INSTR(subject, ' →') - 1) as campaign,
      COUNT(*) as count
    FROM activities
    WHERE source = 'apollo' AND subject LIKE '% →%'
    GROUP BY campaign
    ORDER BY count DESC
    LIMIT 10
  `).all();

  // Email status breakdown
  const emailStatusRows = db.prepare(`
    SELECT 
      LOWER(SUBSTR(notes, INSTR(notes, 'Status: ') + 8, 
        CASE 
          WHEN INSTR(SUBSTR(notes, INSTR(notes, 'Status: ') + 8), ' |') > 0 
          THEN INSTR(SUBSTR(notes, INSTR(notes, 'Status: ') + 8), ' |') - 1
          ELSE LENGTH(notes)
        END
      )) as status,
      COUNT(*) as count
    FROM activities
    WHERE source = 'apollo' AND notes LIKE '%Status:%'
    GROUP BY status
  `).all();

  const emailStats = { scheduled: 0, sent: 0, bounced: 0, replied: 0, completed: 0 };
  emailStatusRows.forEach(r => {
    if (r.status && emailStats.hasOwnProperty(r.status)) {
      emailStats[r.status] = r.count;
    }
  });

  res.json({ activityByType, topCampaigns, emailStats });
});

module.exports = router;