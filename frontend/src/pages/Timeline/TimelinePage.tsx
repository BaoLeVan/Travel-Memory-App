import { IonCard, IonCardContent, IonContent, IonHeader, IonItem, IonLabel, IonList, IonPage, IonToolbar } from '@ionic/react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { timelineService } from '../../services/travel.service';
import type { Location } from '../../types/api';

export function TimelinePage() {
  const [groups, setGroups] = useState<Array<{ year: number; locations: Location[] }>>([]);
  useEffect(() => { timelineService.all().then(setGroups).catch(console.error); }, []);

  return (
    <IonPage>
      <IonHeader><IonToolbar /></IonHeader>
      <IonContent>
        <main className="page-shell">
          <p className="eyebrow">Chronicle</p>
          <h1 className="page-title">A trail of days worth keeping.</h1>
          {groups.map((group) => (
            <IonCard className="memory-card" key={group.year}>
              <IonCardContent>
                <h2>{group.year}</h2>
                <IonList>{group.locations.map((location) => <IonItem key={location.id} routerLink={`/locations/${location.id}`}><IonLabel><h3>{location.title}</h3><p>{location.city || location.country} - {new Date(location.visitDate).toLocaleDateString()}</p></IonLabel></IonItem>)}</IonList>
              </IonCardContent>
            </IonCard>
          ))}
          {!groups.length && <p>No memories yet. <Link to="/map">Add your first pin.</Link></p>}
        </main>
      </IonContent>
    </IonPage>
  );
}

