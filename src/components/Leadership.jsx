import { FOUNDERS, VICE_PRESIDENTS, MANAGEMENT } from '../data/leadership';

function Photo({ person }) {
  return (
    <div className="cp-person__photo">
      {person.photo ? (
        <img src={person.photo} alt={person.name} loading="lazy" />
      ) : (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-label="Photo to be added" role="img">
          <circle cx="12" cy="8.5" r="4.5" />
          <path d="M3 22c0-5 4-7.5 9-7.5s9 2.5 9 7.5z" />
        </svg>
      )}
    </div>
  );
}

function Person({ person, variant }) {
  return (
    <article className={`cp-person cp-person--${variant}`}>
      <Photo person={person} />
      <div className="cp-person__body">
        <h4>{person.name}</h4>
        <span className="cp-person__role">{person.role}</span>
        {person.bio && <p className="cp-card__desc">{person.bio}</p>}
        {person.experience && (
          <dl className="cp-person__facts">
            <div><dt>Experience</dt><dd>{person.experience}</dd></div>
            <div><dt>Expertise</dt><dd>{person.expertise}</dd></div>
          </dl>
        )}
        {person.linkedin && (
          <a href={person.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn profile</a>
        )}
      </div>
    </article>
  );
}

export default function Leadership() {
  return (
    <section className="cp-section cp-section--navy cp-surface-dark cp-leadership" id="leadership" aria-labelledby="people-h">
      <div className="cp-container cp-stack-lg">
        <div className="cp-section-head cp-section-head--split">
          <div className="cp-stack-sm">
            <span className="cp-eyebrow">Leadership</span>
            <h2 id="people-h">The people behind every line.</h2>
          </div>
          <p className="cp-card__desc" style={{ maxWidth: 420 }}>
            Our founders still lead the engineering decisions, supported by a team that has grown with the company.
          </p>
        </div>

        <h3 className="cp-people__label">Founders</h3>
        <div className="cp-people cp-people--founders">
          {FOUNDERS.map((p) => <Person key={p.name} person={p} variant="founder" />)}
        </div>

        <h3 className="cp-people__label">Vice Presidents</h3>
        <div className="cp-people cp-people--vps">
          {VICE_PRESIDENTS.map((p) => <Person key={p.role} person={p} variant="vp" />)}
        </div>

        <h3 className="cp-people__label">Management team</h3>
        <div className="cp-people cp-people--team">
          {MANAGEMENT.map((p) => <Person key={p.role} person={p} variant="team" />)}
        </div>
      </div>
    </section>
  );
}
