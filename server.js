const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const dbConfig = {
  host: '127.0.0.1',
  user: 'root',
  password: '123456',
  database: 'personal_blog',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

const pool = mysql.createPool(dbConfig);

async function testConnection() {
  try {
    const connection = await pool.getConnection();
    await connection.ping();
    connection.release();
    console.log('MySQL 连接成功');
  } catch (err) {
    console.error('MySQL 连接失败:', err.message);
    process.exit(1);
  }
}

async function findOrCreateGuestUser() {
  const [rows] = await pool.query("SELECT id FROM users WHERE username = 'guest' LIMIT 1");
  if (rows.length > 0) {
    return rows[0].id;
  }

  const [result] = await pool.execute(
    'INSERT INTO users (username, password, email, phone, birth_date, gender) VALUES (?, ?, ?, ?, ?, ?)',
    ['guest', '', 'guest@example.com', '00000000000', '1970-01-01', 'male']
  );
  return result.insertId;
}

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/users', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM users LIMIT 100');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '读取 users 表失败' });
  }
});

app.post('/api/register', async (req, res) => {
  const { username, password, email, phone, birthDate, gender } = req.body;
  if (!username || !password || !email || !phone || !birthDate || !gender) {
    return res.status(400).json({ error: '缺少注册信息' });
  }

  try {
    const [result] = await pool.execute(
      'INSERT INTO users (username, password, email, phone, birth_date, gender) VALUES (?, ?, ?, ?, ?, ?)',
      [username, password, email, phone, birthDate, gender]
    );
    res.json({ userId: result.insertId, username });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '注册失败', detail: err.message });
  }
});

app.get('/api/comments', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM comments ORDER BY id DESC LIMIT 100');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '读取 comments 表失败' });
  }
});

app.post('/api/comments', async (req, res) => {
  let { user_id, content } = req.body;
  if (!content) {
    return res.status(400).json({ error: '缺少 content' });
  }

  try {
    let finalUserId = parseInt(user_id, 10);
    if (!finalUserId || finalUserId <= 0) {
      finalUserId = await findOrCreateGuestUser();
    } else {
      const [users] = await pool.query('SELECT id FROM users WHERE id = ? LIMIT 1', [finalUserId]);
      if (users.length === 0) {
        finalUserId = await findOrCreateGuestUser();
      }
    }

    const [result] = await pool.execute(
      'INSERT INTO comments (user_id, content) VALUES (?, ?)',
      [finalUserId, content]
    );
    res.json({ insertedId: result.insertId, user_id: finalUserId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '插入 comments 失败', detail: err.message });
  }
});

app.listen(port, async () => {
  await testConnection();
  console.log(`Server running at http://localhost:${port}`);
});
