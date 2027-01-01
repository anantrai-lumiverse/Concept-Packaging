import { Users } from 'lucide-react';
import { LEADERS, TEAM_PHOTO } from '../data/leadership';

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

        <div className="cp-people cp-people--leaders">
          {LEADERS.map((p, i) => <Person key={i} person={p} variant="founder" />)}
        </div>

        <figure className="cp-team-photo">
          <div className="cp-team-photo__frame">
            {TEAM_PHOTO.src ? (
              <img src={TEAM_PHOTO.src} alt={TEAM_PHOTO.alt} loading="lazy" />
            ) : (
              <div className="cp-team-photo__placeholder" role="img" aria-label={TEAM_PHOTO.alt}>
                <Users size={48} strokeWidth={1.4} aria-hidden="true" />
                <strong>{TEAM_PHOTO.label}</strong>
                <span>Group photo to be added</span>
              </div>
            )}
          </div>
          {TEAM_PHOTO.caption && (
            <figcaption className="cp-team-photo__caption">{TEAM_PHOTO.caption}</figcaption>
          )}
        </figure>
      </div>
    </section>
  );
}
