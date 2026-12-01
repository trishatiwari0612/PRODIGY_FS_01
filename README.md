# Secure User Authentication

Task 01 of my Full-Stack Web Development Internship at Prodigy InfoTech.

## Features
- User registration and login
- Password hashing with bcrypt
- Sessions stored in MongoDB
- Logout and a protected dashboard
- Role-based access: only admins can view the user list
- Input checks and limits on repeated sign-up and login attempts

## Tech Stack
HTML, CSS, JavaScript, Node.js, Express, MongoDB Atlas, Mongoose

## How to Run
1. Clone this repository and open its folder.
2. Run `npm install`.
3. Create a `.env` file:
   ```
   MONGODB_URI=your_mongodb_connection_string
   SESSION_SECRET=your_long_random_secret
   ```
4. In MongoDB Atlas, allow your IP address.
5. Run `node server.js`.
6. Open http://localhost:3000

## Routes
| Route | Purpose | Access |
|---|---|---|
| `POST /register` | Create an account | Anyone |
| `POST /login` | Log in | Anyone |
| `POST /logout` | Log out | Anyone |
| `GET /dashboard` | Dashboard page | Logged-in users |
| `GET /me` | Current user's details | Logged-in users |
| `GET /admin/users` | User list | Admins only |

New accounts get the `user` role. To make an admin, change the role in the database.