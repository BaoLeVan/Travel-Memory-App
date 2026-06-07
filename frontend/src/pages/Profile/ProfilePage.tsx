import {
  IonBadge,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonPage,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonText,
  IonTextarea,
  IonTitle,
  IonToggle,
  IonToolbar,
  useIonToast,
} from '@ionic/react';
import { addOutline, createOutline, eyeOutline, logOutOutline, refreshOutline, trashOutline } from 'ionicons/icons';
import { useEffect, useMemo, useState } from 'react';
import { useHistory } from 'react-router-dom';
import { aiService, sharingService } from '../../services/travel.service';
import { useAuthStore } from '../../store/auth.store';
import type { AiStory, LocationCategory, SharedMap, SharedMapInput } from '../../types/api';

const allCategories: LocationCategory[] = ['RESTAURANT', 'HOTEL', 'ATTRACTION', 'NATURE', 'SHOPPING', 'ENTERTAINMENT', 'TRANSPORT', 'OTHER'];

function createEmptySharedMapForm(): SharedMapInput {
  return {
    title: '',
    description: '',
    isPublic: true,
    expiresAt: '',
    filters: { countries: [], categories: [] },
  };
}

function formatDateTime(value?: string) {
  if (!value) return 'N/A';
  return new Date(value).toLocaleString();
}

export function ProfilePage() {
  const history = useHistory();
  const [presentToast] = useIonToast();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const [stories, setStories] = useState<AiStory[]>([]);
  const [selectedStory, setSelectedStory] = useState<AiStory>();
  const [storyError, setStoryError] = useState('');
  const [storyLoading, setStoryLoading] = useState(false);
  const [storyActionLoadingId, setStoryActionLoadingId] = useState<string | null>(null);

  const [sharedMaps, setSharedMaps] = useState<SharedMap[]>([]);
  const [sharedMapForm, setSharedMapForm] = useState<SharedMapInput>(createEmptySharedMapForm());
  const [editingSharedMapId, setEditingSharedMapId] = useState<string | null>(null);
  const [sharedMapError, setSharedMapError] = useState('');
  const [sharedMapsLoading, setSharedMapsLoading] = useState(false);
  const [submittingSharedMap, setSubmittingSharedMap] = useState(false);
  const [sharedMapActionLoadingId, setSharedMapActionLoadingId] = useState<string | null>(null);

  const sharePreview = useMemo(() => {
    if (!editingSharedMapId) return undefined;
    return sharedMaps.find((item) => item.id === editingSharedMapId);
  }, [editingSharedMapId, sharedMaps]);

  const isSharedMapFormValid = sharedMapForm.title.trim().length > 0;
  const hasSharedMapFilters = Boolean(sharedMapForm.filters?.countries?.length || sharedMapForm.filters?.categories?.length);

  async function showToast(message: string, color: 'success' | 'danger' | 'warning' = 'success') {
    await presentToast({ message, duration: 1800, color, position: 'top' });
  }

  async function loadData() {
    setStoryError('');
    setSharedMapError('');
    setStoryLoading(true);
    setSharedMapsLoading(true);

    try {
      const [storyResult, sharedMapResult] = await Promise.all([aiService.stories(), sharingService.mine()]);
      setStories(storyResult);
      setSharedMaps(sharedMapResult);
      if (selectedStory) {
        const updated = storyResult.find((story) => story.id === selectedStory.id);
        setSelectedStory(updated);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to load profile tools';
      setStoryError(message);
      setSharedMapError(message);
    } finally {
      setStoryLoading(false);
      setSharedMapsLoading(false);
    }
  }

  useEffect(() => {
    void loadData();
  }, []);

  async function openStory(id: string) {
    setStoryError('');
    setStoryActionLoadingId(id);
    try {
      setSelectedStory(await aiService.story(id));
    } catch (error) {
      setStoryError(error instanceof Error ? error.message : 'Unable to load story');
    } finally {
      setStoryActionLoadingId(null);
    }
  }

  async function confirmDeleteStory(id: string) {
    if (window.confirm('Delete story? This AI story will be removed permanently.')) {
      await deleteStory(id);
    }
  }

  async function deleteStory(id: string) {
    setStoryError('');
    setStoryActionLoadingId(id);
    try {
      await aiService.removeStory(id);
      if (selectedStory?.id === id) setSelectedStory(undefined);
      await loadData();
      await showToast('Story deleted');
    } catch (error) {
      setStoryError(error instanceof Error ? error.message : 'Unable to delete story');
      await showToast('Unable to delete story', 'danger');
    } finally {
      setStoryActionLoadingId(null);
    }
  }

  function startEditSharedMap(sharedMap: SharedMap) {
    setEditingSharedMapId(sharedMap.id);
    setSharedMapError('');
    setSharedMapForm({
      title: sharedMap.title,
      description: sharedMap.description || '',
      isPublic: sharedMap.isPublic,
      expiresAt: sharedMap.expiresAt ? sharedMap.expiresAt.slice(0, 10) : '',
      filters: {
        countries: sharedMap.filters?.countries || [],
        categories: sharedMap.filters?.categories || [],
      },
    });
  }

  function resetSharedMapForm() {
    setEditingSharedMapId(null);
    setSharedMapError('');
    setSharedMapForm(createEmptySharedMapForm());
  }

  async function submitSharedMap() {
    if (!isSharedMapFormValid) {
      setSharedMapError('Title is required');
      return;
    }

    const payload: SharedMapInput = {
      title: sharedMapForm.title.trim(),
      description: sharedMapForm.description?.trim() || undefined,
      isPublic: sharedMapForm.isPublic,
      expiresAt: sharedMapForm.expiresAt ? new Date(sharedMapForm.expiresAt).toISOString() : undefined,
      filters: {
        countries: sharedMapForm.filters?.countries?.filter(Boolean) || [],
        categories: sharedMapForm.filters?.categories || [],
      },
    };

    setSharedMapError('');
    setSubmittingSharedMap(true);
    try {
      if (editingSharedMapId) {
        await sharingService.update(editingSharedMapId, payload);
        await showToast('Shared map updated');
      } else {
        await sharingService.create(payload);
        await showToast('Shared map created');
      }
      resetSharedMapForm();
      await loadData();
    } catch (error) {
      setSharedMapError(error instanceof Error ? error.message : 'Unable to save shared map');
      await showToast('Unable to save shared map', 'danger');
    } finally {
      setSubmittingSharedMap(false);
    }
  }

  async function confirmDeleteSharedMap(id: string) {
    if (window.confirm('Delete shared map? The shared link and its settings will be removed.')) {
      await deleteSharedMap(id);
    }
  }

  async function deleteSharedMap(id: string) {
    setSharedMapError('');
    setSharedMapActionLoadingId(id);
    try {
      await sharingService.remove(id);
      if (editingSharedMapId === id) resetSharedMapForm();
      await loadData();
      await showToast('Shared map deleted');
    } catch (error) {
      setSharedMapError(error instanceof Error ? error.message : 'Unable to delete shared map');
      await showToast('Unable to delete shared map', 'danger');
    } finally {
      setSharedMapActionLoadingId(null);
    }
  }

  async function copyShareLink(slug: string) {
    const url = `${window.location.origin}/shared/${slug}`;
    try {
      await navigator.clipboard.writeText(url);
      await showToast('Share link copied');
    } catch {
      await showToast('Unable to copy share link', 'warning');
    }
  }

  function handleLogout() {
    logout();
    history.replace('/login');
  }

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Profile</IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={() => void loadData()}>
              <IonIcon slot="start" icon={refreshOutline} />
              Refresh
            </IonButton>
            <IonButton color="dark" onClick={handleLogout}>
              <IonIcon slot="start" icon={logOutOutline} />
              Logout
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        <main className="page-shell">
          <p className="eyebrow">Traveler profile</p>
          <h1 className="page-title">{user?.displayName || 'Your passport'}</h1>
          <p>{user?.email}</p>

          <IonCard className="memory-card">
            <IonCardContent>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                <div>
                  <h2 style={{ marginBottom: 4 }}>Shared maps</h2>
                  <IonNote>Create and manage public map links for your memories.</IonNote>
                </div>
                <IonBadge color="primary">{sharedMaps.length} maps</IonBadge>
              </div>

              <IonInput
                label="Title"
                labelPlacement="stacked"
                placeholder="Summer food map"
                value={sharedMapForm.title}
                onIonInput={(e) => setSharedMapForm({ ...sharedMapForm, title: e.detail.value || '' })}
              />
              <IonTextarea
                label="Description"
                labelPlacement="stacked"
                autoGrow
                placeholder="Describe what this shared map contains"
                value={sharedMapForm.description}
                onIonInput={(e) => setSharedMapForm({ ...sharedMapForm, description: e.detail.value || '' })}
              />
              <IonInput
                label="Countries filter"
                labelPlacement="stacked"
                placeholder="Vietnam, Japan"
                helperText="Separate countries with commas"
                value={(sharedMapForm.filters?.countries || []).join(', ')}
                onIonInput={(e) => setSharedMapForm({
                  ...sharedMapForm,
                  filters: {
                    ...sharedMapForm.filters,
                    countries: (e.detail.value || '').split(',').map((item) => item.trim()).filter(Boolean),
                  },
                })}
              />
              <IonItem lines="none">
                <IonLabel>Category filter</IonLabel>
                <IonSelect
                  multiple
                  value={sharedMapForm.filters?.categories || []}
                  placeholder="Select categories"
                  onIonChange={(e) => setSharedMapForm({
                    ...sharedMapForm,
                    filters: { ...sharedMapForm.filters, categories: e.detail.value || [] },
                  })}
                >
                  {allCategories.map((item) => <IonSelectOption key={item} value={item}>{item}</IonSelectOption>)}
                </IonSelect>
              </IonItem>
              <IonInput
                label="Expire date"
                labelPlacement="stacked"
                type="date"
                value={sharedMapForm.expiresAt}
                onIonInput={(e) => setSharedMapForm({ ...sharedMapForm, expiresAt: e.detail.value || '' })}
              />
              <IonItem lines="none">
                <IonLabel>Public</IonLabel>
                <IonToggle checked={sharedMapForm.isPublic ?? true} onIonChange={(e) => setSharedMapForm({ ...sharedMapForm, isPublic: e.detail.checked })} />
              </IonItem>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
                {hasSharedMapFilters ? <IonBadge color="tertiary">Filters enabled</IonBadge> : <IonBadge color="medium">No filters</IonBadge>}
                {sharePreview?.slug ? <IonBadge color="success">Editing: {sharePreview.slug}</IonBadge> : <IonBadge color="light">New shared map</IonBadge>}
              </div>

              {sharedMapError && <IonText color="danger"><p>{sharedMapError}</p></IonText>}

              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 12 }}>
                <IonButton disabled={!isSharedMapFormValid || submittingSharedMap} onClick={submitSharedMap}>
                  <IonIcon slot="start" icon={editingSharedMapId ? createOutline : addOutline} />
                  {submittingSharedMap ? 'Saving...' : editingSharedMapId ? 'Update shared map' : 'Create shared map'}
                </IonButton>
                {editingSharedMapId && <IonButton fill="outline" onClick={resetSharedMapForm}>Cancel edit</IonButton>}
              </div>

              {sharedMapsLoading ? (
                <div style={{ display: 'grid', placeItems: 'center', padding: 24 }}><IonSpinner name="crescent" /></div>
              ) : sharedMaps.length === 0 ? (
                <IonText color="medium"><p style={{ marginTop: 16 }}>You have not created any shared maps yet.</p></IonText>
              ) : (
                <IonList>
                  {sharedMaps.map((item) => {
                    const busy = sharedMapActionLoadingId === item.id;
                    return (
                      <IonItem key={item.id}>
                        <IonLabel>
                          <h3>{item.title}</h3>
                          <p>Slug: {item.slug}</p>
                          <p>Views: {item.viewCount} | Updated: {formatDateTime(item.updatedAt || item.createdAt)}</p>
                          <p>{item.description || 'No description'}</p>
                        </IonLabel>
                        <IonButton fill="clear" onClick={() => void copyShareLink(item.slug)}>
                          <IonIcon slot="icon-only" icon={eyeOutline} />
                        </IonButton>
                        <IonButton fill="clear" disabled={busy} onClick={() => startEditSharedMap(item)}>
                          <IonIcon slot="icon-only" icon={createOutline} />
                        </IonButton>
                        <IonButton fill="clear" color="danger" disabled={busy} onClick={() => void confirmDeleteSharedMap(item.id)}>
                          <IonIcon slot="icon-only" icon={trashOutline} />
                        </IonButton>
                      </IonItem>
                    );
                  })}
                </IonList>
              )}
            </IonCardContent>
          </IonCard>

          <IonCard className="memory-card">
            <IonCardContent>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                <div>
                  <h2 style={{ marginBottom: 4 }}>AI stories</h2>
                  <IonNote>Review and delete generated stories from your trips.</IonNote>
                </div>
                <IonBadge color="secondary">{stories.length} stories</IonBadge>
              </div>

              {storyError && <IonText color="danger"><p>{storyError}</p></IonText>}

              {storyLoading ? (
                <div style={{ display: 'grid', placeItems: 'center', padding: 24 }}><IonSpinner name="crescent" /></div>
              ) : stories.length === 0 ? (
                <IonText color="medium"><p style={{ marginTop: 16 }}>No AI stories yet. Generate one from your travel memories.</p></IonText>
              ) : (
                <IonList>
                  {stories.map((story) => {
                    const busy = storyActionLoadingId === story.id;
                    const active = selectedStory?.id === story.id;
                    return (
                      <IonItem key={story.id}>
                        <IonLabel>
                          <h3>{story.title}</h3>
                          <p>{formatDateTime(story.createdAt)}</p>
                        </IonLabel>
                        {active && <IonBadge color="success">Opened</IonBadge>}
                        <IonButton fill="clear" disabled={busy} onClick={() => openStory(story.id)}>
                          <IonIcon slot="icon-only" icon={eyeOutline} />
                        </IonButton>
                        <IonButton fill="clear" color="danger" disabled={busy} onClick={() => void confirmDeleteStory(story.id)}>
                          <IonIcon slot="icon-only" icon={trashOutline} />
                        </IonButton>
                      </IonItem>
                    );
                  })}
                </IonList>
              )}

              {selectedStory && (
                <article style={{ marginTop: 16, borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 16 }}>
                  <h3>{selectedStory.title}</h3>
                  <p><strong>Prompt:</strong> {selectedStory.prompt}</p>
                  <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'inherit', lineHeight: 1.6 }}>{selectedStory.content}</pre>
                </article>
              )}
            </IonCardContent>
          </IonCard>
        </main>
      </IonContent>
    </IonPage>
  );
}
