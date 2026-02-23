const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
dotenv.config();

const app = express();
app.use(cors({ origin: 'http://localhost:3000' }));
app.use(express.json());

const contactsRouter = require('./routes/contacts');
const dealsRouter = require('./routes/deals');
const activitiesRouter = require('./routes/activities');
const apolloRouter = require('./routes/apollo');
const dashboardRouter = require('./routes/dashboard');

app.use('/api/contacts', contactsRouter);
app.use('/api/deals', dealsRouter);
app.use('/api/activities', activitiesRouter);
app.use('/api/apollo', apolloRouter);
app.use('/api/dashboard', dashboardRouter);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));