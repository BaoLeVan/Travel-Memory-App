import { IonButton, IonCard, IonCardContent, IonContent, IonHeader, IonPage, IonTextarea, IonToolbar } from '@ionic/react';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { aiService } from '../../services/travel.service';
import { locationsService } from '../../services/locations.service';
import type { AiStory, Location } from '../../types/api';

export function LocationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [location, setLocation] = useState<Location>();
  const [prompt, setPrompt] = useState('Write it like a warm field note.');
  const [story, setStory] = useState<AiStory>();

  useEffect(() => {
    if (!id) return;
    locationsService.detail(id).then(setLocation).catch(console.error);
  }, [id]);

  async function generateStory() {
    if (!id) return;
    setStory(await aiService.generateStory([id], prompt));
  }

  return (
    <IonPage>
      <IonHeader><IonToolbar /></IonHeader>
      <IonContent>
        <main className="page-shell">
          <p className="eyebrow">Memory detail</p>
          <h1 className="page-title">{location?.title || 'Loading memory...'}</h1>
          {location && <IonCard className="memory-card"><IonCardContent><p>{location.description || location.notes || 'No notes yet.'}</p><p>{location.city} {location.country} - {new Date(location.visitDate).toLocaleDateString()}</p></IonCardContent></IonCard>}
          <IonCard className="memory-card"><IonCardContent><h2>AI story</h2><IonTextarea label="Prompt" labelPlacement="stacked" value={prompt} onIonInput={(e) => setPrompt(e.detail.value || '')} /><IonButton onClick={generateStory}>Generate story</IonButton>{story && <article><h3>{story.title}</h3><pre style={{ whiteSpace: 'pre-wrap' }}>{story.content}</pre></article>}</IonCardContent></IonCard>
        </main>
      </IonContent>
    </IonPage>
  );
}
