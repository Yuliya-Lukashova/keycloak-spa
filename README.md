# Keycloak React SPA

Small SPA application built with **React**, **TypeScript** and **Vite**.
The app authenticates users with **Keycloak** using `keycloak-js`, Authorization Code Flow and PKCE.

## Features

* Authentication with Keycloak via `keycloak-js`
* Authorization Code Flow + PKCE
* `init` with `onLoad: 'check-sso'`
* Login / Logout actions
* User profile displayed from parsed token
* Realm roles displayed from token
* Protected route available only for users with a required realm role
* Automatic access token refresh with `updateToken`
* Expired session handling
* UI built with PatternFly components

## Requirements

* Node.js 22.12+
* npm
* Docker

## Environment variables

Create a `.env` file in the project root:

```env
VITE_KEYCLOAK_URL=http://localhost:8080
VITE_KEYCLOAK_REALM=test-realm
VITE_KEYCLOAK_CLIENT_ID=test-spa
VITE_REQUIRED_ROLE=app-user
```

Environment variables description:

| Variable                  | Description                                       |
| ------------------------- | ------------------------------------------------- |
| `VITE_KEYCLOAK_URL`       | Keycloak server URL                               |
| `VITE_KEYCLOAK_REALM`     | Keycloak realm name                               |
| `VITE_KEYCLOAK_CLIENT_ID` | Keycloak client ID for the SPA                    |
| `VITE_REQUIRED_ROLE`      | Realm role required to access the protected route |

## Quick start

Install dependencies:

```bash
npm install
```

Run the application:

```bash
npm run dev
```

Open the application:

```txt
http://localhost:5174
```

Build the application:

```bash
npm run build
```

## Run Keycloak locally

Start Keycloak with Docker:

```bash
docker run -p 127.0.0.1:8080:8080 \
  -e KC_BOOTSTRAP_ADMIN_USERNAME=admin \
  -e KC_BOOTSTRAP_ADMIN_PASSWORD=admin \
  quay.io/keycloak/keycloak:26.6.1 \
  start-dev
```

Open Keycloak admin console:

```txt
http://localhost:8080
```

Admin credentials:

```txt
username: admin
password: admin
```

## Keycloak configuration

### 1. Create realm

Create a new realm:

```txt
test-realm
```

This value must match:

```env
VITE_KEYCLOAK_REALM=test-realm
```

### 2. Create client

Create a new OpenID Connect client:

```txt
Client ID: test-spa
Client type: OpenID Connect
```

This value must match:

```env
VITE_KEYCLOAK_CLIENT_ID=test-spa
```

Recommended client settings:

```txt
Client authentication: Off
Standard flow: On
Direct access grants: Off
```

For a browser SPA, client authentication should be disabled because the frontend cannot safely store a client secret.

### 3. Configure client URLs

Set valid redirect URI:

```txt
http://localhost:5174/*
```

Set web origin:

```txt
http://localhost:5174
```

If Vite starts on another port, for example `5173`, add this value as well:

```txt
Valid redirect URIs: http://localhost:5173/*
Web origins: http://localhost:5173
```

### 4. Create realm role

Create a realm role:

```txt
app-user
```

This value must match:

```env
VITE_REQUIRED_ROLE=app-user
```

### 5. Create test user

Create a user, for example:

```txt
Username: test
Email: test@test.com
First name: Test
Last name: User
```

Set password:

```txt
Password: test
Temporary: Off
```

Assign the realm role to the user:

```txt
app-user
```

## Application routes

| Route        | Description                                                          |
| ------------ | -------------------------------------------------------------------- |
| `/`          | Home page with Login / Logout button                                 |
| `/profile`   | User profile page with name, email and roles                         |
| `/protected` | Protected page available only for users with the required realm role |

## Authentication flow

The application initializes Keycloak with:

```ts
keycloak.init({
  onLoad: 'check-sso',
  pkceMethod: 'S256',
  flow: 'standard',
  checkLoginIframe: false,
});
```

After successful login, the app reads user data from the parsed token:

```ts
keycloak.tokenParsed
```

Realm roles are read from:

```ts
tokenParsed.realm_access.roles
```

The protected route checks access with:

```ts
keycloak.hasRealmRole(requiredRole)
```

## Token refresh

The app automatically refreshes the access token before it expires:

```ts
keycloak.updateToken(30)
```

If the token cannot be refreshed, the session is treated as expired and the user is logged out or asked to log in again.

## Useful commands

```bash
npm install
npm run dev
npm run build
npm run preview
```

## Notes

The application uses Keycloak in development mode for local testing.
For production usage, Keycloak should be configured with proper HTTPS, production database, secure redirect URIs and environment-specific realm/client settings.
