# CoBreath — Company Website

**WEB802 | Project 2**  
Developed by Photina Park | Westcliff University

## Project Overview

CoBreath is a full-stack company website developed for WEB802 Project 2. The website introduces the company and its breathing product, shares news and programs, and provides a way for visitors to contact the company.

The application also includes a secure admin dashboard that allows authorized administrators to manage website content without modifying the source code.

## Features

### Public Website

- Home page
- Product information
- News and programs
- Contact page
- Responsive design for desktop and mobile devices
- Progressive Web App (PWA) support

### Admin Dashboard

- Administrator login and logout
- Administrator account creation
- Protected administrative routes
- Create, read, update, and delete news posts (CRUD)
- Image upload and management
- News categorization
- Form validation
- MongoDB database integration

Administrator registration is restricted to authenticated administrators.

## Screenshots

### Home Page

![Home Page](screenshots/home.png)

### Our Product

![Product Page](screenshots/product.png)

### News & Programs

![News and Programs](screenshots/news.png)

### Admin Dashboard

![Admin Dashboard](screenshots/dashboard.png)

### Mobile View

<img src="screenshots/mobile.png" alt="Mobile View" width="300">

## Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Website structure |
| CSS3 / SCSS | Styling and responsive design |
| JavaScript (ES6) | Application logic |
| Vue.js | Front-end interactivity |
| EJS | Server-side templating |
| Node.js | JavaScript runtime |
| Express.js | Backend framework |
| MongoDB Atlas | Database |
| Mongoose | Database modeling |
| Jest | Unit testing |
| Git & GitHub | Version control |
| Web App Manifest | PWA configuration |
| Service Worker | Resource caching and offline support |

## Security

The application incorporates web security practices covered in the WEB802 course, including OWASP-related security measures.

- Helmet.js and HTTP security headers
- Content Security Policy (CSP)
- Administrator authentication and authorization
- Password hashing using bcrypt
- Session management using Express Session and MongoStore
- Secure cookie configuration
- Session regeneration after successful login
- Rate limiting to mitigate brute-force attacks
- Server-side input validation
- NoSQL injection prevention through input validation and controlled queries
- XSS mitigation through EJS output escaping and CSP
- CSRF protection
- Request payload size limits
- File upload size, type, and signature validation
- Environment variables for sensitive configuration
- Restricted error details in production

## Progressive Web App (PWA)

The application includes PWA functionality through:

- Web App Manifest
- Application icons
- Service Worker registration
- Resource caching
- Offline support for cached resources
- Installable application configuration

## Installation and Setup

1. Clone the repository.
2. Install the required dependencies:

   ```bash
   npm install
   ```

3. Create a `.env` file with the required environment variables:

   ```env
   MONGODB_URI=your_mongodb_connection_string
   SESSION_SECRET=your_session_secret
   NODE_ENV=development
   ```

4. Start the application:

   ```bash
   npm start
   ```

5. Open `http://localhost:3000` in a web browser.

Administrator credentials and database credentials are not included in this repository.

## Unit Testing

Jest is used to test application validation functions, including username, password, post, and email validation.

To run the tests:

```bash
npm test
```

## Developer

Photina Park  
Westcliff University  
WEB802 — Project 2

## Copyright

CoBreath branding, logos, product information, and company materials belong to their respective owners.

This project was developed for academic purposes with potential future commercial use. Public access to this repository does not grant permission to reproduce or commercially use proprietary company materials.
