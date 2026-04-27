# Week 2 Security Implementation Report

## Project

- Application: Secure User Management System
- URL: http://localhost:3000
- Command Used: npm start

## Objective

The objective of Week 2 was to implement security measures for a web application. The secure version includes input validation, input sanitization, password hashing, token-based authentication, and secure HTTP headers.

## Security Measures Implemented

| Area | Implementation | Library / Technique |
|---|---|---|
| Input Validation | Validated username, email, name, and password fields | validator |
| Input Sanitization | Escaped user-controlled input to reduce XSS risk | validator.escape |
| Password Security | Hashed passwords before storing them | bcrypt |
| Authentication | Added token-based authentication after login | jsonwebtoken |
| SQL Injection Prevention | Used parameterized SQL queries | SQLite placeholders |
| HTTP Security Headers | Added security headers to Express app | Helmet.js |

## 1. Input Validation and Sanitization

User inputs are validated and sanitized in the secure version. Email format is checked, username is restricted to alphanumeric characters, and name input is escaped before storage.

### Result

The XSS payload `<script>alert('XSS');</script>` should not execute in the secure version.

## 2. Password Hashing

Passwords are hashed using bcrypt before being stored in the database.

### Result

The secure database should show bcrypt hashes instead of plaintext passwords. The hashes should start with `$2b$10$`.

## 3. SQL Injection Prevention

The login query uses a parameterized SQL query.

### Result

The SQL Injection payload `admin' OR '1'='1' --` should be rejected and authentication bypass should not be possible.

## 4. JWT Authentication

The secure version uses jsonwebtoken to create a token after successful login.

### Result

A JWT token is generated after successful authentication and stored in an HTTP-only cookie.

## 5. Helmet Security Headers

Helmet.js is added to the Express application to improve HTTP security headers.

### Result

Browser Developer Tools should show security headers such as Content-Security-Policy, X-Content-Type-Options, X-Frame-Options, and Referrer-Policy.

## Testing After Fixes

| Test | Expected Secure Result | Status |
|---|---|---|
| XSS payload | Alert should not execute | To be tested |
| SQL Injection payload | Login should fail | To be tested |
| Password storage | Password should be stored as bcrypt hash | To be tested |
| Security headers | Helmet headers should be present | To be tested |
| JWT authentication | Auth token should be generated after login | To be tested |

## Week 2 Conclusion

The Week 2 secure application implements basic security measures including validation, sanitization, bcrypt password hashing, JWT authentication, parameterized queries, and Helmet HTTP security headers. Manual tests should be performed to verify that the security fixes are working correctly.
