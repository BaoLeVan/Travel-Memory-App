import { IonContent, IonHeader, IonPage, IonToolbar } from '@ionic/react';
import { useEffect, useMemo, useState } from 'react';
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import { useParams } from 'react-router-dom';
import { sharingService } from '../../services/travel.service';
import type { SharedMap } from '../../types/api';

export function SharedMapPage() {
  const { slug } = useParams<{ slug: string }>();
  const [sharedMap, setSharedMap] = useState<SharedMap>();
  const tileUrl = import.meta.env.VITE_MAP_TILE_URL || 'https://{s}.tile.openstreetmap.org/{z}/{y}.png'.replace('{y}', '{y}');
  const center = useMemo<[number, number]>(() => {
    const first = sharedMap?.locations?.[0];
    return first ? [first.latitude, first.longitude] : [16.0471, 108.2068];
  }, [sharedMap]);

  useEffect(() => {
    if (!slug) return;
    sharingService.publicMap(slug).then(setSharedMap).catch(console.error);
  }, [slug]);

  return (
    <IonPage>
      <IonHeader><IonToolbar /></IonHeader>
      <IonContent>
        <main className="page-shell">
          <p className="eyebrow">Shared atlas</p>
          <h1 className="page-title">{sharedMap?.title || 'Loading shared map...'}</h1>
          <p>{sharedMap?.description}</p>
          <section className="map-frame">
            <MapContainer center={center} zoom={5} scrollWheelZoom style={{ height: '100%' }}>
              <TileLayer attribution="&copy; OpenStreetMap" url={tileUrl} />
              {sharedMap?.locations?.map((location) => <Marker key={location.id} position={[location.latitude, location.longitude]}><Popup>{location.title}</Popup></Marker>)}
            </MapContainer>
          </section>
        </main>
      </IonContent>
    </IonPage>
  );
}
