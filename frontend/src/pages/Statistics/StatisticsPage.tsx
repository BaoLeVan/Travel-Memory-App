import { IonContent, IonHeader, IonPage, IonToolbar } from '@ionic/react';
import { useEffect, useState } from 'react';
import { statisticsService } from '../../services/travel.service';

export function StatisticsPage() {
  const [overview, setOverview] = useState<Record<string, unknown>>({});
  const [countries, setCountries] = useState<Array<Record<string, unknown>>>([]);

  useEffect(() => {
    statisticsService.overview().then(setOverview).catch(console.error);
    statisticsService.countries().then(setCountries).catch(console.error);
  }, []);

  return (
    <IonPage>
      <IonHeader><IonToolbar /></IonHeader>
      <IonContent>
        <main className="page-shell">
          <p className="eyebrow">Compass math</p>
          <h1 className="page-title">The shape of your wandering.</h1>
          <section className="stat-grid">
            <div className="stat-tile"><span className="stat-value">{String(overview.totalLocations || 0)}</span>Locations</div>
            <div className="stat-tile"><span className="stat-value">{String(overview.totalCountries || 0)}</span>Countries</div>
            <div className="stat-tile"><span className="stat-value">{String(overview.totalMedia || 0)}</span>Media</div>
          </section>
          <h2>Top countries</h2>
          {countries.map((item, index) => <p key={index}>{String(item.country || 'Unknown')} - {JSON.stringify(item._count)}</p>)}
        </main>
      </IonContent>
    </IonPage>
  );
}
