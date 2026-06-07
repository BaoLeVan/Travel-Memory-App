import { IonButton, IonCard, IonCardContent, IonContent, IonHeader, IonInput, IonItem, IonList, IonPage, IonSelect, IonSelectOption, IonToolbar } from '@ionic/react';
import { useEffect, useMemo, useState } from 'react';
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import { Link } from 'react-router-dom';
import { locationsService, type LocationInput } from '../../services/locations.service';
import type { Location, LocationCategory } from '../../types/api';

const center: [number, number] = [16.0471, 108.2068];
const categories: LocationCategory[] = ['RESTAURANT', 'HOTEL', 'ATTRACTION', 'NATURE', 'SHOPPING', 'ENTERTAINMENT', 'TRANSPORT', 'OTHER'];

export function MapViewPage() {
  const [locations, setLocations] = useState<Location[]>([]);
  const [draft, setDraft] = useState<LocationInput>({ title: '', latitude: 16.0471, longitude: 108.2068, visitDate: new Date().toISOString(), category: 'OTHER' });
  const tileUrl = import.meta.env.VITE_MAP_TILE_URL || 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
  const mapCenter = useMemo<[number, number]>(() => locations[0] ? [locations[0].latitude, locations[0].longitude] : center, [locations]);

  async function load() {
    const result = await locationsService.list();
    setLocations(result.data);
  }

  useEffect(() => { void load(); }, []);

  async function createLocation() {
    if (!draft.title) return;
    await locationsService.create(draft);
    setDraft({ ...draft, title: '' });
    await load();
  }

  return (
    <IonPage>
      <IonHeader><IonToolbar /></IonHeader>
      <IonContent>
        <main className="page-shell">
          <p className="eyebrow">World board</p>
          <h1 className="page-title">Your memories, pinned like constellations.</h1>
          <section className="map-frame">
            <MapContainer center={mapCenter} zoom={5} scrollWheelZoom style={{ height: '100%' }}>
              <TileLayer attribution="&copy; OpenStreetMap" url={tileUrl} />
              {locations.map((location) => (
                <Marker key={location.id} position={[location.latitude, location.longitude]}>
                  <Popup><strong>{location.title}</strong><br /><Link to={`/locations/${location.id}`}>Open memory</Link></Popup>
                </Marker>
              ))}
            </MapContainer>
          </section>
          <IonCard className="memory-card">
            <IonCardContent>
              <h2>Add a quick memory</h2>
              <IonList>
                <IonItem><IonInput label="Title" labelPlacement="stacked" value={draft.title} onIonInput={(e) => setDraft({ ...draft, title: e.detail.value || '' })} /></IonItem>
                <IonItem><IonInput label="Latitude" labelPlacement="stacked" type="number" value={draft.latitude} onIonInput={(e) => setDraft({ ...draft, latitude: Number(e.detail.value) })} /></IonItem>
                <IonItem><IonInput label="Longitude" labelPlacement="stacked" type="number" value={draft.longitude} onIonInput={(e) => setDraft({ ...draft, longitude: Number(e.detail.value) })} /></IonItem>
                <IonItem><IonSelect label="Category" value={draft.category} onIonChange={(e) => setDraft({ ...draft, category: e.detail.value })}>{categories.map((item) => <IonSelectOption key={item} value={item}>{item}</IonSelectOption>)}</IonSelect></IonItem>
              </IonList>
              <IonButton onClick={createLocation}>Drop pin</IonButton>
            </IonCardContent>
          </IonCard>
        </main>
      </IonContent>
    </IonPage>
  );
}
