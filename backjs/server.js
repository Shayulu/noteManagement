const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/authRoutes');
const noteRoutes = require('./routes/noteRoutes');
const userRoutes = require('./routes/userRoutes');
const noteTypeRoutes = require('./routes/noteTypeRoutes');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/notes', noteRoutes);
app.use('/api/users', userRoutes);
app.use('/api/note-types', noteTypeRoutes)

app.listen(3000, () => {
  console.log('后端服务器运行在 http://localhost:3000');
});
