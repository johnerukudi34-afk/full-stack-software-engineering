# Full Stack Software Engineering – Core Data Layer

A NestJS REST API using MongoDB and Mongoose. It implements Users, Communities and Memberships, request validation, ObjectId validation, and duplicate-key conflict handling.

## Requirements

- Node.js 18 or newer
- npm
- MongoDB running locally or a MongoDB Atlas connection string

## Setup

```bash
npm install
```

Copy `.env.example` to `.env` and update `MONGODB_URI` if necessary.

```bash
npm run start:dev
```

The API runs at `http://localhost:3000/api`.

## Implemented requirements

1. **Users:** Mongoose User schema with embedded `profile` and `skills`; `POST /api/users` and `GET /api/users/:id`. No password field is included.
2. **Communities:** Mongoose schema with a unique slug generated from the name and a text index on name/description.
3. **Memberships:** Membership schema with a compound unique index on `community` and `user`. A community creator is automatically added as an admin.
4. **Validation:** DTOs validate all request bodies. `ParseObjectIdPipe` returns HTTP 400 for malformed MongoDB ObjectIds.
5. **Duplicate keys:** MongoDB duplicate-key errors are mapped to HTTP 409 Conflict.

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/users` | Create a user |
| GET | `/api/users/:id` | Get a user by ID |
| POST | `/api/communities` | Create a community; creator becomes admin |
| GET | `/api/communities/:id` | Get a community by ID |
| POST | `/api/communities/:id/members` | Add a user to a community |

## Example requests

### Create a user

```json
{
  "name": "Amina Hassan",
  "email": "amina@example.com",
  "profile": {
    "bio": "Community volunteer",
    "location": "Kakuma",
    "website": "https://example.com"
  },
  "skills": ["teaching", "leadership"]
}
```

### Create a community

```json
{
  "name": "Kakuma Developers",
  "description": "A community for local developers",
  "type": "professional",
  "createdBy": "REPLACE_WITH_USER_OBJECT_ID"
}
```

The `createdBy` user is automatically given an `admin` membership.

### Add a member

```json
{
  "userId": "REPLACE_WITH_USER_OBJECT_ID"
}
```

Send this to `POST /api/communities/COMMUNITY_OBJECT_ID/members`.

## HTTP status behaviour

- `201` – resource created
- `200` – resource retrieved or membership created
- `400` – invalid request body or malformed ObjectId
- `404` – requested user/community does not exist
- `409` – duplicate unique value, including duplicate membership

## Notes

- The `createdBy` property on community creation identifies the user creating the community. In a production application, this should come from the authenticated user's identity rather than being trusted from the request body.
- This assignment version intentionally does not implement authentication or passwords.
