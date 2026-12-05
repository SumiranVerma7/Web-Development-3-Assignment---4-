# Secure Connect and Communication Platform

A simple student-level backend project for Lab 4. It includes signup, login, JWT authentication, protected notes, role-based access, real-time chat and Node.js EventEmitter.

## Requirements

- Node.js
- MongoDB Community Server running locally, or a MongoDB connection string
- Postman for testing

## Setup

1. Open this project folder in VS Code.
2. Open the terminal in this folder.
3. Install packages:

   ```bash
   npm install
   ```

4. Copy `.env.example` and rename the copy to `.env`.
5. Update `JWT_SECRET` with a long random value. Set `ADMIN_EMAIL` to the email you want to use for the admin account.
6. Make sure MongoDB is running.
7. Start the project:

   ```bash
   npm start
   ```

The server runs at `http://localhost:5000`.

## API testing

Use `Content-Type: application/json` for JSON requests.

### 1. Signup

`POST http://localhost:5000/api/auth/signup`

```json
{
  "username": "Victor",
  "email": "victor@example.com",
  "password": "123456"
}
```

The email set in `ADMIN_EMAIL` receives the admin role when that account is registered. All other accounts receive the user role.

### 2. Login

`POST http://localhost:5000/api/auth/login`

```json
{
  "email": "victor@example.com",
  "password": "123456"
}
```

Copy the returned JWT token.

### 3. Protected notes

For every notes request, add this header:

`Authorization: Bearer YOUR_JWT_TOKEN`

- `POST /api/notes` - create a note

```json
{
  "title": "My First Note",
  "content": "This is my first secure note."
}
```

- `GET /api/notes` - get your notes
- `GET /api/notes/:id` - get one of your notes
- `PUT /api/notes/:id` - update a note

```json
{
  "title": "Updated Note",
  "content": "Updated note content."
}
```

- `DELETE /api/notes/:id` - delete a note

A user can only read, update or delete their own notes.

### 4. Admin route

`GET http://localhost:5000/api/admin/users`

Add the same Bearer token header. Only an account registered with the configured `ADMIN_EMAIL` can access this route.

## Real-time chat with Socket.IO

Connect a Socket.IO client to `http://localhost:5000` and pass the JWT token in the handshake authentication object:

```javascript
const socket = io("http://localhost:5000", {
  auth: {
    token: "YOUR_JWT_TOKEN"
  }
});

socket.on("message", (data) => {
  console.log(data);
});

socket.emit("chatMessage", "Hello everyone!");
```

Connected users join the `general` room. Messages are sent to everyone in that room. The server also logs chat messages using Node.js EventEmitter.

## Main folders

- `config` - MongoDB connection
- `middleware` - JWT verification and admin authorization
- `routes` - authentication, notes and admin APIs
- `server.js` - Express server and Socket.IO chat

## Notes

Do not upload your real `.env` file or JWT secret to GitHub. The `.env.example` file is safe to share.
