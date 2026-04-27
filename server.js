require('dotenv').config();

const express = require('express');
const helmet = require('helmet');
const validator = require('validator');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');
const path = require('path');

const { run, get, initDatabase } = require('./db');

const app = express();

const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'development-secret-change-this';

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Helmet adds common HTTP security headers.
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"]
      }
    }
  })
);

app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(cookieParser());

function createToken(user) {
  return jwt.sign(
    {
      id: user.id,
      username: user.username,
      role: user.role
    },
    JWT_SECRET,
    {
      expiresIn: '1h'
    }
  );
}

function requireAuth(req, res, next) {
  const token = req.cookies.auth_token;

  if (!token) {
    return res.redirect('/login');
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.clearCookie('auth_token');
    return res.redirect('/login');
  }
}

function validateSignupInput(username, name, email, password) {
  const errors = [];

  if (!validator.isAlphanumeric(username || '')) {
    errors.push('Username must contain only letters and numbers.');
  }

  if (!validator.isLength(username || '', { min: 3, max: 20 })) {
    errors.push('Username must be between 3 and 20 characters.');
  }

  if (!validator.isLength(name || '', { min: 2, max: 50 })) {
    errors.push('Name must be between 2 and 50 characters.');
  }

  if (!validator.isEmail(email || '')) {
    errors.push('Invalid email address.');
  }

  if (!validator.isLength(password || '', { min: 8, max: 72 })) {
    errors.push('Password must be between 8 and 72 characters.');
  }

  return errors;
}

app.get('/', (req, res) => {
  res.render('home');
});

app.get('/signup', (req, res) => {
  res.render('signup', { error: null });
});

app.post('/signup', async (req, res) => {
  try {
    const username = String(req.body.username || '').trim();
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    const errors = validateSignupInput(username, name, email, password);

    if (errors.length > 0) {
      return res.status(400).render('signup', { error: errors.join(' ') });
    }

    // Sanitization reduces XSS risk when user data is stored and displayed later.
    const safeName = validator.escape(name);
    const hashedPassword = await bcrypt.hash(password, 10);

    await run(
      'INSERT INTO users (username, name, email, password, role) VALUES (?, ?, ?, ?, ?)',
      [username, safeName, email, hashedPassword, 'user']
    );

    res.redirect('/login');
  } catch (error) {
    res.status(400).render('signup', {
      error: 'Signup failed. Username or email may already exist.'
    });
  }
});

app.get('/login', (req, res) => {
  res.render('login', { error: null });
});

app.post('/login', async (req, res) => {
  try {
    const username = String(req.body.username || '').trim();
    const password = String(req.body.password || '');

    // Parameterized query prevents SQL Injection.
    const user = await get('SELECT * FROM users WHERE username = ?', [username]);

    if (!user) {
      return res.status(401).render('login', { error: 'Invalid credentials.' });
    }

    const passwordMatches = await bcrypt.compare(password, user.password);

    if (!passwordMatches) {
      return res.status(401).render('login', { error: 'Invalid credentials.' });
    }

    const token = createToken(user);

    res.cookie('auth_token', token, {
      httpOnly: true,
      sameSite: 'strict',
      maxAge: 60 * 60 * 1000
    });

    res.redirect('/profile');
  } catch (error) {
    res.status(500).render('login', {
      error: 'Something went wrong. Please try again.'
    });
  }
});

app.get('/profile', requireAuth, async (req, res) => {
  const user = await get('SELECT id, username, name, email, role FROM users WHERE id = ?', [
    req.user.id
  ]);

  if (!user) {
    res.clearCookie('auth_token');
    return res.redirect('/login');
  }

  res.render('profile', { user });
});

app.get('/logout', (req, res) => {
  res.clearCookie('auth_token');
  res.redirect('/login');
});

initDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Secure Week 2 app running at http://localhost:${PORT}`);
      console.log('Default admin login: admin / Admin@12345');
    });
  })
  .catch((error) => {
    console.error('Failed to initialize database:', error);
    process.exit(1);
  });
