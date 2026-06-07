import {
  IonApp,
  IonIcon,
  IonLabel,
  IonRouterOutlet,
  IonSpinner,
  IonTabBar,
  IonTabButton,
  IonTabs,
} from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { mapOutline, personCircleOutline, statsChartOutline, timeOutline } from 'ionicons/icons';
import { Suspense, lazy, useEffect } from 'react';
import { Redirect, Route } from 'react-router-dom';
import { ProtectedRoute } from './components/ProtectedRoute';
import { useAuthStore } from './store/auth.store';

const LoginPage = lazy(() => import('./pages/Auth/LoginPage').then((m) => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import('./pages/Auth/RegisterPage').then((m) => ({ default: m.RegisterPage })));
const MapViewPage = lazy(() => import('./pages/MapView/MapViewPage').then((m) => ({ default: m.MapViewPage })));
const TimelinePage = lazy(() => import('./pages/Timeline/TimelinePage').then((m) => ({ default: m.TimelinePage })));
const LocationDetailPage = lazy(() => import('./pages/LocationDetail/LocationDetailPage').then((m) => ({ default: m.LocationDetailPage })));
const StatisticsPage = lazy(() => import('./pages/Statistics/StatisticsPage').then((m) => ({ default: m.StatisticsPage })));
const ProfilePage = lazy(() => import('./pages/Profile/ProfilePage').then((m) => ({ default: m.ProfilePage })));
const SharedMapPage = lazy(() => import('./pages/SharedMap/SharedMapPage').then((m) => ({ default: m.SharedMapPage })));

function PageLoader() {
  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
      <IonSpinner name="crescent" />
    </div>
  );
}

export default function App() {
  const hydrate = useAuthStore((state) => state.hydrate);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  return (
    <IonApp>
      <IonReactRouter>
        <Suspense fallback={<PageLoader />}>
          <IonTabs>
            <IonRouterOutlet>
              <Route exact path="/login" component={LoginPage} />
              <Route exact path="/register" component={RegisterPage} />
              <Route exact path="/shared/:slug" component={SharedMapPage} />
              <ProtectedRoute exact path="/map">
                <MapViewPage />
              </ProtectedRoute>
              <ProtectedRoute exact path="/timeline">
                <TimelinePage />
              </ProtectedRoute>
              <ProtectedRoute exact path="/locations/:id">
                <LocationDetailPage />
              </ProtectedRoute>
              <ProtectedRoute exact path="/statistics">
                <StatisticsPage />
              </ProtectedRoute>
              <ProtectedRoute exact path="/profile">
                <ProfilePage />
              </ProtectedRoute>
              <Route exact path="/">
                <Redirect to="/map" />
              </Route>
            </IonRouterOutlet>
            <IonTabBar slot="bottom">
              <IonTabButton tab="map" href="/map"><IonIcon icon={mapOutline} /><IonLabel>Map</IonLabel></IonTabButton>
              <IonTabButton tab="timeline" href="/timeline"><IonIcon icon={timeOutline} /><IonLabel>Timeline</IonLabel></IonTabButton>
              <IonTabButton tab="statistics" href="/statistics"><IonIcon icon={statsChartOutline} /><IonLabel>Stats</IonLabel></IonTabButton>
              <IonTabButton tab="profile" href="/profile"><IonIcon icon={personCircleOutline} /><IonLabel>Profile</IonLabel></IonTabButton>
            </IonTabBar>
          </IonTabs>
        </Suspense>
      </IonReactRouter>
    </IonApp>
  );
}
