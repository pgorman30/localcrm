const express = require('express');
const router = express.Router();
const axios = require('axios');
const db = require('../db/database');

const APOLLO_API_KEY = process.env.APOLLO_API_KEY;
const APOLLO_BASE = 'https://api.apollo.io/api/v1';

const apolloClient = axios.create({
  baseURL: APOLLO_BASE,
  headers: {
    'Content-Type': 'application/json',
    'X-Api-Key': APOLLO_API_KEY,
  }
});

router.post('/sync', async (req, res) => {
  try {
    let emailsSynced = 0;
    let page = 1;
    let hasMore = true;

    while (hasMore) {
      try {
        const emailRes = await apolloClient.post('/emailer_messages/search', {
          page,
          per_page: 100
        });

        const emails = emailRes.data.emailer_messages || [];
        const totalFetched = emailRes.data.num_fetch_result || 0;

        console.log(`Apollo sync: page ${page}, fetched ${emails.length} emails, total available: ${totalFetched}`);

        if (emails.length === 0) { hasMore = false; break; }

        for (const email of emails) {
          const contact = db.prepare('SELECT id FROM contacts WHERE email = ?').get(email.to_email)
            || db.prepare('SELECT id FROM contacts WHERE apollo_id = ?').get(email.contact_id);

          const existing = db.prepare('SELECT id FROM activities WHERE apollo_id = ?').get(email.id);

          if (!existing) {
            const subject = email.campaign_name
              ? `${email.campaign_name} → ${email.to_name || email.to_email}`
              : `Email to ${email.to_name || email.to_email}`;

            db.prepare(`
              INSERT INTO activities (contact_id, type, subject, notes, date, source, apollo_id)
              VALUES (?, 'Email', ?, ?, ?, 'apollo', ?)
            `).run(
              contact?.id || null,
              subject,
              `Status: ${email.status} | To: ${email.to_email} | From: ${email.from_email} | Campaign: ${email.campaign_name || 'N/A'}`,
              email.due_at || email.created_at,
              email.id
            );
            emailsSynced++;
          }
        }

        // If we got less than 100, we're on the last page
        if (emails.length < 100) {
          hasMore = false;
        } else {
          page++;
          await new Promise(r => setTimeout(r, 300));
        }

      } catch (emailErr) {
        console.log('Email sync error on page', page, ':', emailErr.message);
        hasMore = false;
      }
    }

    console.log(`Apollo sync complete: ${emailsSynced} new emails synced across ${page} pages`);
    res.json({ success: true, contacts_synced: 0, emails_synced: emailsSynced });
  } catch (err) {
    console.error('Apollo sync error:', err.response?.data || err.message);
    res.status(500).json({ error: err.response?.data || err.message });
  }
});

router.get('/status', (req, res) => {
  const activityCount = db.prepare("SELECT COUNT(*) as count FROM activities WHERE source='apollo'").get();
  res.json({ apollo_contacts: 0, apollo_activities: activityCount.count });
});

module.exports = router;