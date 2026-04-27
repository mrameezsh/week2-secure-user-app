# Week 2 Secure User Management App

This project is created for Week 2 of the cybersecurity internship task.

## Security Features Implemented

- Input validation using `validator`
- Input sanitization using `validator.escape`
- Password hashing using `bcrypt`
- JWT authentication using `jsonwebtoken`
- Secure HTTP headers using `Helmet.js`
- Parameterized SQL queries to reduce SQL Injection risk

## Run Project

```bash
npm install
copy .env.example .env
npm start
```

Open:

```text
http://localhost:3000
```

## Default Admin Login

```text
Username: admin
Password: Admin@12345
```

## XSS Test

Use this in the Name field:

```html
<script>alert('XSS');</script>
```

Expected result: alert should not execute.

## SQL Injection Test

Use this in the username field:

```text
admin' OR '1'='1' --
```

Expected result: login should fail.

## Database Password Check

```bash
node -e "const sqlite3=require('sqlite3').verbose(); const db=new sqlite3.Database('./data/secure-users.db'); db.all('SELECT username,password FROM users',(e,rows)=>{if(e) throw e; console.table(rows); db.close();});"
```

Expected result: passwords should appear as bcrypt hashes starting with `$2b$10$`.
