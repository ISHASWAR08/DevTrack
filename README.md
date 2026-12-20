# DevTrack — Developer Issue Management System

DevTrack is a full-stack MERN application that helps
software development teams report, organize, assign,
track, and resolve engineering issues through a
centralized workspace.

The application was developed as part of the Software
Developer Intern technical assessment for Frigga Cloud
Private Limited.

## Problem Statement

Software development teams need a structured way to
manage bugs, feature requests, and technical improvements.

Without a centralized issue management system, tracking
responsibilities, priorities, and development progress
can become difficult.

DevTrack addresses this problem by providing a unified
workspace for issue management, task assignment,
progress tracking, and dashboard analytics.

## Features

### Authentication
- User registration and login
- JWT-based authentication using HttpOnly cookies
- Password hashing using bcrypt
- Protected application routes
- Persistent authentication sessions
- Logout functionality

### Issue Management
- Create, view, edit, and delete issues
- Assign and unassign issues to developers
- Track issue status: Open, In Progress, and Resolved
- Set priority: Low, Medium, High, and Critical
- Categorize issues as Bug, Feature Request, or Improvement
- Resource-level authorization based on reporter and assignee

### Search and Organization
- Debounced issue search
- Filter by status, priority, category, and assignee
- Server-side sorting and pagination
- URL-based filter persistence
- Personal issue views: Assigned to Me and Reported by Me

### Dashboard
- Real-time statistics fetched from the backend
- Total, open, in-progress, and resolved issue counts
- Issues assigned to the current user
- Status distribution donut chart
- Priority distribution bar chart
- Recent issues table

### User Experience
- Responsive application layout
- Reusable UI components
- Loading skeletons and empty states
- Error messages and retry functionality
- Toast notifications
- Accessible delete confirmation dialog
- Route-based lazy loading

## Screenshots

Application screenshots and demonstration are available
in the repository documentation once added.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| Routing | React Router |
| API Communication | Axios |
| Visualization | Recharts |
| Icons | Lucide React |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcrypt, HttpOnly cookies |
| Validation | express-validator |
| Testing | Jest, Supertest |
| Code Quality | ESLint |
| Version Control | Git, GitHub |
| AI Development | Code0, Claude, Google Antigravity |

## Application Architecture

```mermaid
flowchart TD
    A[React Frontend] --> B[Axios API Client]
    B --> C[Express Routes]
    C --> D[Authentication Middleware]
    D --> E[Validation Middleware]
    E --> F[Controllers]
    F --> G[Mongoose Models]
    G --> H[(MongoDB Atlas)]
    F --> I[JSON API Response]
    I --> B
    B --> A
```

DevTrack follows a modular client-server architecture.

The frontend is organized by features, with reusable
components, hooks, API utilities, and layouts.

The backend separates routing, middleware, validation,
business logic, and database models to improve
maintainability and testability.

## Project Structure

```text
DevTrack/
├── client/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── features/
│   │   │   ├── auth/
│   │   │   ├── dashboard/
│   │   │   └── issues/
│   │   ├── layouts/
│   │   └── lib/
│   ├── .env.example
│   └── package.json
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── constants/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── utils/
│   │   ├── validators/
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   ├── .env.example
│   └── package.json
├── docs/
│   └── code0-log.md
├── .gitignore
└── README.md
```

## Authorization Model

DevTrack uses resource-level authorization rather than
a global administrator/developer role system.

| Operation | Reporter | Assignee Only | Other Authenticated User |
|---|---|---|---|
| View issue | Yes | Yes | Yes |
| Update status | Yes | Yes | No |
| Update priority | Yes | No | No |
| Edit issue details | Yes | No | No |
| Assign or unassign issue | Yes | No | No |
| Delete issue | Yes | No | No |

The frontend displays controls according to the user's
relationship with the issue.

The backend independently enforces permissions on every
protected mutation.

## REST API Reference

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Authenticate a user |
| POST | `/api/auth/logout` | Clear authentication cookie |
| GET | `/api/auth/me` | Retrieve the current user |

### Issues

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/issues` | List, search, filter, sort, and paginate issues |
| POST | `/api/issues` | Create an issue |
| GET | `/api/issues/:id` | Retrieve an issue |
| PATCH | `/api/issues/:id` | Update permitted issue fields |
| DELETE | `/api/issues/:id` | Delete an issue |

### Dashboard and Users

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/dashboard/stats` | Retrieve dashboard statistics |
| GET | `/api/users/assignable` | Retrieve assignable users |
| GET | `/api/health` | Check API availability |

Example filtered request:

```http
GET /api/issues?status=Open&priority=High&page=1&limit=10
```

Protected endpoints require an authenticated session.

## Getting Started

### Prerequisites

- Node.js 24 (development environment)
- npm
- Git
- MongoDB Atlas account or a local MongoDB instance

### 1. Clone the repository

```bash
git clone https://github.com/ISHASWAR08/DevTrack.git
cd DevTrack
```

### 2. Install backend dependencies

```bash
cd server
npm install
```

### 3. Configure backend environment variables

Create a `.env` file inside the `server` directory using
`.env.example` as a template.

```env
NODE_ENV=development
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
MONGODB_URI=your_mongodb_connection_string
MONGODB_URI_TEST=your_separate_test_database_connection_string
JWT_SECRET=your_generated_secret
JWT_EXPIRES_IN_DAYS=7
```

The development database should be named `devtrack`.
The test database must be separate and its name must
end with `_test`, such as `devtrack_test`.

Generate a strong JWT secret using:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

For MongoDB Atlas, configure a database user and allow
your current IP address through Atlas Network Access.

If your network experiences MongoDB SRV DNS resolution
errors, the following optional configuration is supported:

```env
DNS_SERVERS=8.8.8.8,1.1.1.1
```

Real environment credentials must never be committed
to version control.

### 4. Start the backend

```bash
npm run dev
```

Backend URL:

```
http://localhost:5000
```

Health endpoint:

```
http://localhost:5000/api/health
```

### 5. Install frontend dependencies

Open a separate terminal from the project root.

```bash
cd client
npm install
```

Create `client/.env` using `client/.env.example`:

```env
VITE_API_URL=http://localhost:5000/api
```

### 6. Start the frontend

```bash
npm run dev
```

Open the application in your browser:

```
http://localhost:5173
```

Register a user account and start creating and managing
issues.

## Testing and Code Quality

DevTrack includes automated backend integration tests
using Jest and Supertest.

The tests exercise the real Express application and
MongoDB operations using an isolated test database.

### Run backend tests

```bash
cd server
npm test
```

### Generate coverage report

```bash
npx jest --coverage --runInBand
```

Before running tests, configure `MONGODB_URI_TEST`
with a dedicated disposable test database. The test
helpers clear test database collections during testing.

### Verified Test Results

| Metric | Result |
|---|---|
| Test suites | 3/3 passed |
| Total tests | 77/77 passed |
| Statement coverage | 90.56% |
| Branch coverage | 72.44% |
| Function coverage | 93.22% |
| Line coverage | 91.43% |

Coverage includes the application files and test helpers
reported by Jest.

The automated tests cover authentication, JWT validation,
issue CRUD operations, authorization, input validation,
search, filtering, sorting, pagination, and dashboard
statistics.

### Frontend quality checks

```bash
cd client
npm run lint
npm run build
```

Final verification:
- ESLint completed without errors or warnings.
- Production build completed successfully.

## Performance Optimizations

### Route-Based Code Splitting

React.lazy and Suspense load application pages on demand
instead of including every page in the initial JavaScript
bundle.

Recharts is associated with the lazy-loaded dashboard
route, reducing the size of the initial entry bundle.

| Metric | Before | After |
|---|---:|---:|
| JavaScript entry bundle | 839.49 kB | 346.47 kB |
| Gzipped entry bundle | 249.76 kB | 113.75 kB |

The initial JavaScript entry bundle was reduced by 58.7%.

This represents a reduction in initial bundle size,
not the total JavaScript size of the application.

### Additional Optimizations

- 300ms debounced search
- Request cancellation using AbortController
- Stale-response protection
- Server-side filtering and sorting
- Bounded pagination with a maximum of 50 issues per request
- Independent dashboard data requests
- Reusable frontend components

## Authentication and Validation

- Password hashing using bcrypt
- JWT authentication with HttpOnly cookies
- Configurable cookie security settings
- Origin validation for state-changing requests
- Resource-level authorization
- Request validation using express-validator
- Database schema validation using Mongoose
- Centralized error handling
- Environment-based secret management
- Isolated testing database configuration

These measures provide a foundation for application
security. DevTrack is an assessment project and has not
undergone a production security audit.

## AI-Assisted Development Experience

Code0 was used as an engineering assistant throughout
the project to investigate architecture, trace code
relationships, review test coverage, and understand
performance optimizations.

Claude and Google Antigravity also assisted with
implementation planning, code generation, debugging,
and integration.

AI-generated suggestions were reviewed against the
application requirements, source code, and actual
test and build results.

### Code0 Development Activities

| Activity | Purpose | Outcome |
|---|---|---|
| Repository analysis and architecture planning | Establish a maintainable MERN architecture | Modular client-server project structure |
| Engineering and architecture review | Trace cross-file dependencies and authorization | Improved understanding of application workflows and identified limitations |
| Automated test coverage analysis | Review integration tests and missing scenarios | Locally verified 77 passing tests and coverage metrics |
| Frontend performance analysis | Understand lazy loading, request cancellation, and pagination | Locally verified production chunks and bundle-size improvements |

Detailed activity records, independent verification,
and outcomes are documented in:

[Code0 Development Activity Log](docs/code0-log.md)

## Known Limitations

- The application currently uses a shared workspace without
  separate organizations or team roles.
- Automated frontend component and browser tests have not
  been implemented.
- Assignable user lists are limited to 100 users.
- JWT revocation before token expiration is not supported.
- Large datasets may require additional database indexes
  and more scalable pagination strategies.
- Some error-handling and environment-validation branches
  remain uncovered by automated tests.

## Future Improvements

- Frontend component testing and end-to-end automation
- Team-based workspaces
- Issue comments and activity history
- Notifications for issue assignments
- Advanced search and database indexing
- Cursor-based pagination for larger datasets
- Continuous integration workflows

## Screenshots

### Login
![Login](docs/screenshots/login.png)

### Dashboard
![Dashboard](docs/screenshots/dashboard.png)

### Recent Issues
![Recent Issues](docs/screenshots/dashboard-recent-issues.png)

### All Issues
![All Issues](docs/screenshots/all-issues.png)

### My Issues
![My Issues](docs/screenshots/my-issues.png)

### Create Issue
![Create Issue](docs/screenshots/create-issue.png)

### Issue Details
![Issue Details](docs/screenshots/issue-details.png)


## Author

**Isha Swar**

Computer Science and Engineering (AI & ML) Student

GitHub: [ISHASWAR08](https://github.com/ISHASWAR08)

Developed for the Frigga Cloud Software Developer Intern
Technical Assessment.