# Skill: Node.js Backend Development

## Description
This skill provides instructions and best practices for creating and working with Node.js backends, particularly using frameworks like Express.js, handling routing, middleware, database connections, and API development.

## Trigger
Use this skill when the user asks to:
- Create a new Node.js backend or server.
- Add an API endpoint to an existing Node.js application.
- Integrate a database (like MongoDB or PostgreSQL) with a Node.js app.
- Debug or modify a Node.js backend application.

## Prerequisites
- Node.js installed in the environment.
- Package manager like npm or yarn.

## Instructions

### 1. Project Initialization
When starting a new Node.js backend:
- Initialize the project with `npm init -y`.
- Install core dependencies: `npm install express cors dotenv`.
- Install development dependencies: `npm install --save-dev nodemon`.
- Set up a standard project structure:
  - `src/` or `app/`
    - `controllers/`
    - `routes/`
    - `models/`
    - `middleware/`
    - `utils/`
    - `index.js` or `server.js`

### 2. Basic Express Server Template
Always start with a robust basic server structure:

```javascript
require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Basic Health Check Route
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'Server is running' });
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
```

### 3. API Development Best Practices
- **Use RESTful conventions**: Use appropriate HTTP methods (GET, POST, PUT, DELETE) and meaningful endpoint URLs.
- **Separate concerns**: Keep route definitions, business logic (controllers), and data access (models) separated.
- **Error Handling**: Implement centralized error handling middleware to catch and format errors consistently.
- **Environment Variables**: Never hardcode secrets. Always use `.env` files for configuration.
- **Input Validation**: Validate all incoming request data before processing it.

### 4. Database Integration
- If using MongoDB, install `mongoose`. Connect to the database before starting the server.
- If using a SQL database (PostgreSQL/MySQL), use an ORM like `sequelize` or a query builder like `knex`.
- Ensure connection errors are handled gracefully and logged.

### 5. Running and Testing
- Add a `start` script to `package.json`: `"start": "node src/server.js"`.
- Add a `dev` script for local development: `"dev": "nodemon src/server.js"`.
- Advise the user on how to start the server.
