import { IonButton, IonContent, IonHeader, IonInput, IonPage, IonText, IonToolbar } from '@ionic/react';
import { FormEvent, useState } from 'react';
import { useHistory, Link } from 'react-router-dom';
import { useAuthStore } from '../../store/auth.store';

export function LoginPage() {
  const history = useHistory();
  const login = useAuthStore((state) => state.login);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError('');
    try {
      await login(email, password);
      history.replace('/map');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    }
  }

  return (
    <IonPage>
      <IonHeader><IonToolbar /></IonHeader>
      <IonContent>
        <main className="page-shell">
          <form className="hero-card" onSubmit={submit} style={{ padding: 28, maxWidth: 520, margin: '8vh auto' }}>
            <p className="eyebrow">Travel Memory Map</p>
            <h1 className="page-title">Welcome back, wanderer.</h1>
            <IonInput label="Email" labelPlacement="stacked" type="email" value={email} onIonInput={(e) => setEmail(e.detail.value || '')} required />
            <IonInput label="Password" labelPlacement="stacked" type="password" value={password} onIonInput={(e) => setPassword(e.detail.value || '')} required />
            {error && <IonText color="danger"><p>{error}</p></IonText>}
            <IonButton expand="block" type="submit">Login</IonButton>
            <p>New here? <Link to="/register">Create an account</Link></p>
          </form>
        </main>
      </IonContent>
    </IonPage>
  );
}
