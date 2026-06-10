import {
  Alert,
  Button,
  Card,
  CardBody,
  CardTitle,
  Nav,
  NavItem,
  NavList,
  Page,
  PageSection,
  Title,
} from '@patternfly/react-core';
import type { ReactNode } from 'react';
import {
  BrowserRouter,
  Link,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';

import './App.css';

import { useAuth } from './auth/auth-context';

const REQUIRED_ROLE = import.meta.env.VITE_REQUIRED_ROLE || 'app-user';

function Navigation() {
  const location = useLocation();

  return (
    <Nav aria-label="Main navigation">
      <NavList>
        <NavItem isActive={location.pathname === '/'}>
          <Link to="/">Home</Link>
        </NavItem>

        <NavItem isActive={location.pathname === '/profile'}>
          <Link to="/profile">Profile</Link>
        </NavItem>

        <NavItem isActive={location.pathname === '/protected'}>
          <Link to="/protected">Protected</Link>
        </NavItem>
      </NavList>
    </Nav>
  );
}

function HomePage() {
  const { initialized, authenticated, login, logout } = useAuth();

  if (!initialized) {
    return <Alert variant="info" title="Loading..." />;
  }

  return (
    <Card>
      <CardTitle>Keycloak React SPA</CardTitle>

      <CardBody>
        <div className="home-content">
          <p>
            Status:{' '}
            <span className={authenticated ? 'status-success' : 'status-muted'}>
              {authenticated ? 'Authenticated' : 'Not authenticated'}
            </span>
          </p>

          <div className="actions">
            {authenticated ? (
              <Button variant="danger" onClick={logout}>
                Logout
              </Button>
            ) : (
              <Button variant="primary" onClick={login}>
                Login
              </Button>
            )}
          </div>
        </div>
      </CardBody>
    </Card>
  );
}

function ProfilePage() {
  const { initialized, authenticated, username, email, name, roles } = useAuth();

  if (!initialized) {
    return <Alert variant="info" title="Loading..." />;
  }

  if (!authenticated) {
    return <Alert variant="warning" title="Please login to see user profile" />;
  }

  return (
    <Card>
      <CardTitle>User profile</CardTitle>

      <CardBody>
        <div className="profile-list">
          <div className="profile-row">
            <span className="profile-label">Name:</span>
            <span className="profile-value">{name || '-'}</span>
          </div>

          <div className="profile-row">
            <span className="profile-label">Username:</span>
            <span className="profile-value">{username || '-'}</span>
          </div>

          <div className="profile-row">
            <span className="profile-label">Email:</span>
            <span className="profile-value">{email || '-'}</span>
          </div>

          <div className="profile-row">
            <span className="profile-label">Roles:</span>
            <span className="profile-value">{roles.join(', ') || '-'}</span>
          </div>
        </div>
      </CardBody>
    </Card>
  );
}

function ProtectedRoute({
  children,
  requiredRole,
}: {
  children: ReactNode;
  requiredRole: string;
}) {
  const { initialized, authenticated, hasRealmRole } = useAuth();

  if (!initialized) {
    return <Alert variant="info" title="Loading..." />;
  }

  if (!authenticated) {
    return <Navigate to="/" replace />;
  }

  if (!hasRealmRole(requiredRole)) {
    return (
      <Alert
        variant="danger"
        title={`Access denied. Required role: ${requiredRole}`}
      />
    );
  }

  return children;
}

function ProtectedPage() {
  return (
    <Card>
      <CardTitle>Protected page</CardTitle>

      <CardBody>
        <div className="protected-content">
          <p>You can see this page because you have the required role.</p>

          <p>
            Required role: <b>{REQUIRED_ROLE}</b>
          </p>
        </div>
      </CardBody>
    </Card>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Page className="app-page">
        <PageSection className="app-header">
          <div className="app-container">
            <Title headingLevel="h1">Keycloak SPA</Title>
            <p className="app-subtitle">
              React + TypeScript + Vite authentication example
            </p>
          </div>
        </PageSection>

        <PageSection className="app-navigation-section">
          <div className="app-container">
            <Navigation />
          </div>
        </PageSection>

        <PageSection className="app-content">
          <div className="app-container">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/profile" element={<ProfilePage />} />

              <Route
                path="/protected"
                element={
                  <ProtectedRoute requiredRole={REQUIRED_ROLE}>
                    <ProtectedPage />
                  </ProtectedRoute>
                }
              />
            </Routes>
          </div>
        </PageSection>
      </Page>
    </BrowserRouter>
  );
}

export default App;
