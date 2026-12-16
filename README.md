## Description
REST + GraphQL API for a hotel application built with NestJS

## Screenshots
![Swagger UI top snap](<Screenshots/Swagger top.png>)
![Swagger UI Comments](<Screenshots/Swagger token and comment.png>)
![Swagger UI Schemas](<Screenshots/Swagger shemas.png>)

## Tech Stack
**Framework**: NestJs, Node.js, TypeScript
**Database**: PostgreSQL + TypeORM
**Auth**: Passport.js, JWT, bcrypt
**Other**: GraphQL, WebSockets, Swagger

## Features
- User auth with JWT + refresh tokens
- User auth with JWT support for GraphQL and WebSocket
- CRUD endpoints for User, Room, Follower, Comment, Reactions and File entities
- Follow, unfollow, get followers through dedicated Follower entity
- Like, dislike, get comment with like and dislike counts, get followers and following users
- React to post, comment and reply to comments
- Get replies to comment
- File Upload to AWS S3
- Real-time notification via WebSockets
- Chat rooms and DM via WebSockets (Socket.IO)
- Role-based access control
- ExceptionFilter, GqlExceptionFilter, and WebSocketExceptFilter
- Migration


## Tech Stack
**Framework**: NestJS
**API**: RESTful + GraphQL + WebSockets, 
**Auth**: Passport, cookieParser, jsonwebtoken,   
**ORM**: TypeORM
**Image and file Handling**: AWS-S3
**Database**: PostgreSQL (from Neon: Direct connection string and connection pooling string)
**Documentation**: Swagger
**Others**: class-transformer, class-validation, Express, Redis



## Project setup

```bash
$ npm install
```

## Compile and run the project

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

## Run tests

```bash
# unit tests
$ npm run test

# e2e tests
$ npm run test:e2e

# test coverage
$ npm run test:cov
```



```bash
$ npm install -g mau
$ mau deploy
```
