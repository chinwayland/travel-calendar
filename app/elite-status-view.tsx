import { useState } from 'react';
import status from './elite-status.json';

type Membership = {
  id: string;
  program: string;
  tier: string;
  tone: string;
  allianceTier?: string;
  alliance?: string;
};

const categories = [
  { id: 'hotels', label: 'Hotels', description: 'Hotel elite statuses', items: status.hotels },
  { id: 'airlines', label: 'Airlines', description: 'Airline elite statuses', items: status.airlines },
  { id: 'rentals', label: 'Car rentals', description: 'Car rental elite statuses', items: status.rentals },
] as const;

const alliances = [
  { id: 'star', name: 'Star Alliance' },
  { id: 'oneworld', name: 'oneworld' },
  { id: 'skyteam', name: 'SkyTeam' },
];

function MembershipCard({ membership }: { membership: Membership }) {
  const alliance = alliances.find((item) => item.id === membership.alliance);
  return (
    <article className={'elite-card elite-tone-' + membership.tone}>
      <p className="elite-card-program">{membership.program}</p>
      <div className="elite-card-details">
        <h3>{membership.tier}</h3>
        {alliance && <p>{alliance.name} · {membership.allianceTier}</p>}
      </div>
    </article>
  );
}

export function EliteStatusView() {
  const [filter, setFilter] = useState('all');
  const covered = alliances.filter((alliance) =>
    status.airlines.some((airline) => airline.alliance === alliance.id),
  ).length;
  const total = categories.reduce((sum, category) => sum + category.items.length, 0);

  return (
    <div className="elite-view">
      <div className="elite-content">
        <section className="elite-intro" aria-labelledby="elite-heading">
          <div>
            <h2 id="elite-heading">Elite Status Collection</h2>
            <p>My travel loyalty status across hotels, airlines and car rentals.</p>
          </div>
          <span className="elite-updated">Updated <time dateTime={status.updated}>{new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(status.updated + 'T00:00:00Z'))}</time></span>
        </section>

        <div className="elite-stats" aria-label={total + ' elite statuses'}>
          {categories.map((category) => (
            <div key={category.id} className="elite-stat">
              <strong>{category.items.length}</strong>
              <span>{category.description}</span>
            </div>
          ))}
          <div className="elite-stat">
            <strong>{covered}<small> / {alliances.length}</small></strong>
            <span>Airline alliances</span>
          </div>
        </div>

        <section className="elite-section" aria-labelledby="alliances-heading">
          <h2 id="alliances-heading">Airline alliance coverage</h2>
          <div className="elite-alliance-grid">
            {alliances.map((alliance) => {
              const members = status.airlines.filter((airline) => airline.alliance === alliance.id);
              const best = [...members].sort((a, b) => b.allianceRank - a.allianceRank)[0];
              return (
                <article key={alliance.id} className="elite-alliance">
                  <h3>{alliance.name}</h3>
                  <p className={best ? 'elite-alliance-tier' : 'elite-muted'}>{best?.allianceTier ?? 'Not yet held'}</p>
                  <span>{members.length ? members.length + (members.length === 1 ? ' airline program' : ' airline programs') : 'No current elite status'}</span>
                </article>
              );
            })}
          </div>
        </section>

        <fieldset className="elite-filters trips-tabs">
          <legend className="sr-only">Filter membership collection</legend>
          {[{ id: 'all', label: 'All (' + total + ')' }, ...categories.map((category) => ({ id: category.id, label: category.label + ' (' + category.items.length + ')' }))].map((item) => (
            <button key={item.id} type="button" aria-pressed={filter === item.id} onClick={() => setFilter(item.id)}>{item.label}</button>
          ))}
        </fieldset>

        {categories.filter((category) => filter === 'all' || category.id === filter).map((category) => (
          <section className="elite-section" key={category.id} aria-labelledby={'elite-' + category.id}>
            <h2 id={'elite-' + category.id}>{category.label}</h2>
            <div className="elite-card-grid">
              {category.items.map((membership) => <MembershipCard key={membership.id} membership={membership} />)}
            </div>
          </section>
        ))}

        {(filter === 'all' || filter === 'hotels') && status.otherHotels.length > 0 && (
          <details className="elite-other">
            <summary>Other hotel memberships ({status.otherHotels.length})</summary>
            <dl>
              {status.otherHotels.map((membership) => (
                <div key={membership.program}><dt>{membership.program}</dt><dd>{membership.tier}</dd></div>
              ))}
            </dl>
          </details>
        )}
        <section className="elite-section elite-history" aria-labelledby="elite-history-heading">
          <h2 id="elite-history-heading">Status history</h2>
          <p className="elite-muted">Selected past tiers and recorded milestones.</p>
          <ol>
            {status.history.map((entry) => (
              <li key={entry.period + entry.program}>
                <span>{entry.period}</span>
                <div><h3>{entry.program}</h3><p>{entry.detail}</p></div>
              </li>
            ))}
          </ol>
        </section>
        <footer className="elite-footer">Personal status showcase. Illustrative cards, not official membership credentials.</footer>
      </div>
    </div>
  );
}
