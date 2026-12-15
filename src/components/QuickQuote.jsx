import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import catalogue from '../data/catalogue.json';

/**
 * Short start to a quote: what is typed here arrives already filled in on the quote page.
 * The name travels in navigation state, so it never appears in the address bar.
 */
export default function QuickQuote({ to, label, industry, chooseIndustry = false }) {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [picked, setPicked] = useState(industry || '');
  const showIndustry = chooseIndustry || Boolean(industry);

  const onSubmit = (e) => {
    e.preventDefault();
    const [path, query] = to.split('?');
    const params = new URLSearchParams(query);
    if (showIndustry && picked) params.set('industry', picked);
    else params.delete('industry');
    navigate(`${path}?${params}`, { state: { fullName: name.trim() } });
  };

  return (
    <form className="cp-quick" onSubmit={onSubmit}>
      <label className="cp-quick__field">
        <span>Your name</span>
        <input className="cp-input" type="text" autoComplete="name" maxLength={100} value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      {showIndustry && (
        <label className="cp-quick__field">
          <span>Industry</span>
          <select className="cp-select" value={picked} onChange={(e) => setPicked(e.target.value)}>
            <option value="">Select industry</option>
            {catalogue.industries.map((i) => (
              <option key={i.slug} value={i.slug}>{i.name}</option>
            ))}
          </select>
        </label>
      )}
      <button type="submit" className="cp-btn cp-btn--light">{label}</button>
    </form>
  );
}