import { IonButton, IonContent, IonHeader, IonInput, IonPage, IonText, IonToolbar } from '@ionic/react';
import { FormEvent, useState } from 'react';
import { useHistory, Link } from 'react-router-dom';
import { useAuthStore } from '../../store/auth.store';

export function RegisterPage() {
  const history = useHistory();
  const register = useAuthStore((state) => state.register);
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError('');
    try {
      await register(email, password, displayName);
      history.replace('/map');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    }
  }

  return (
    <IonPage>
      <IonHeader><IonToolbar /></IonHeader>
      <IonContent>
        <main className="page-shell">
          <form className="hero-card" onSubmit={submit} style={{ padding: 28, maxWidth: 520, margin: '8vh auto' }}>
            <p className="eyebrow">Start a living atlas</p>
            <h1 className="page-title">Pin the places that changed you.</h1>
            <IonInput label="Display name" labelPlacement="stacked" value={displayName} onIonInput={(e) => setDisplayName(e.detail.value || '')} required />
            <IonInput label="Email" labelPlacement="stacked" type="email" value={email} onIonInput={(e) => setEmail(e.detail.value || '')} required />
            <IonInput label="Password" labelPlacement="stacked" type="password" value={password} onIonInput={(e) => setPassword(e.detail.value || '')} required />
            {error && <IonText color="danger"><p>{error}</p></IonText>}
            <IonButton expand="block" type="submit">Create account</IonButton>
            <p>Already have one? <Link to="/login">Login</Link></p>
          </form>
        </main>
      </IonContent>
    </IonPage>
  );
}
