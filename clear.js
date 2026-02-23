const db = require('./server/db/database');
db.prepare("DELETE FROM activities WHERE source='apollo'").run();
console.log('Apollo activities cleared!');