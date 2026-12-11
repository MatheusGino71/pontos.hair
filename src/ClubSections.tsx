import { useId, useState } from 'react';
import { Check, ChevronDown, GraduationCap, Plus, Users } from 'lucide-react';
import { clubCopy } from './data/club-copy';
import { countries, countryLabels, type Language } from './data/experiences';

export function MemberBenefitsSummary({ language, showLink = true }: { language: Language; showLink?: boolean }) {
  return <section className="section container document-benefits" aria-labelledby="member-benefits-heading">
    <div><p className="eyebrow"><span />{language === 'en' ? 'MEMBER BENEFITS' : 'BENEFÍCIOS PARA MEMBROS'}</p><h2 id="member-benefits-heading">{language === 'en' ? 'Member benefits' : 'Benefícios para membros'}</h2>{showLink && <a className="text-link" href="#/benefits">{language === 'en' ? 'Explore all member benefits' : 'Explore todos os benefícios'}<Plus size={18} /></a>}<img className="benefits-editorial-image" src="/images/bnt.webp" srcSet="/images/bnt-small.webp 600w, /images/bnt.webp 1400w" sizes="(max-width: 760px) 100vw, 420px" alt={language === 'en' ? 'Brunette hair styled in soft waves' : 'Cabelo castanho com ondas suaves'} loading="lazy" width="1087" height="1446" /></div>
    <ul className="document-benefits-list">{clubCopy.benefits.map(item => <li key={item.en}><Check size={20} /><span>{item[language]}</span></li>)}</ul>
  </section>;
}

export function JoinClubSection({ language, showLink = true }: { language: Language; showLink?: boolean }) {
  return <section className="section container document-join"><div><p className="eyebrow"><span />{language === 'en' ? 'JOIN THE CLUB' : 'FAÇA PARTE DO CLUBE'}</p><h2>{clubCopy.joinHeading[language]}</h2>{showLink && <a className="button dark" href="#/join">{language === 'en' ? 'Join the club' : 'Faça parte do clube'}</a>}</div><div className="document-prose">{clubCopy.join.map(item => <p key={item.en}>{item[language]}</p>)}</div></section>;
}

export function ExperienceCategories({ language }: { language: Language }) {
  return <section className="section container document-categories"><h2>{language === 'en' ? 'Experiences worth saving your points for' : 'Experiências para as quais vale a pena juntar pontos'}</h2><div className="document-category-grid">{clubCopy.categories.map((category, index) => <article key={category.title.en}><span className="line-icon"><GraduationCap size={26} strokeWidth={1.4} /></span><h3>{category.title[language]}</h3><p>{category.body[language]}</p><a className="text-link" href={index === 0 ? '#/experience/dieslley' : '#/experience/marcos'}>{language === 'en' ? 'Explore the experience' : 'Explore a experiência'}<Plus size={18} /></a></article>)}</div></section>;
}

export function GraceProTeam({ language }: { language: Language }) {
  const [country, setCountry] = useState('Poland');
  const [city, setCity] = useState('');
  const id = useId();
  const t = (en: string, pt: string) => language === 'en' ? en : pt;
  return <section id="team" className="section container team-section"><div><p className="eyebrow"><span />{t('YOUR GRACE PRO TEAM', 'SUA EQUIPE GRACE PRO')}</p><h2>{t('Your Grace Pro team', 'Sua equipe Grace Pro')}</h2><p>{clubCopy.team[language]}</p><ul className="check-list document-support">{clubCopy.support.map(item => <li key={item.en}><Check size={18} /><span>{item[language]}</span></li>)}</ul></div><div className="team-panel">
    <label htmlFor={`${id}-country`}>{t('Select your country', 'Selecione seu país')}</label><div className="select-wrap"><select id={`${id}-country`} value={country} onChange={event => { setCountry(event.target.value); setCity(''); }}>{countries.map(item => <option key={item} value={item}>{countryLabels[item][language]}</option>)}</select><ChevronDown size={17} /></div>
    <label className="team-city-label" htmlFor={`${id}-city`}>{t('Select your city', 'Selecione sua cidade')}</label><input id={`${id}-city`} className="team-city" type="text" autoComplete="address-level2" maxLength={80} value={city} onChange={event => setCity(event.target.value)} placeholder={t('Enter your city', 'Digite sua cidade')} />
    <div className="team-avatar"><Users size={30} /></div><div aria-live="polite"><h3>Grace Pro · {countryLabels[country][language]}{city.trim() && ` · ${city.trim()}`}</h3><p>{t('Local representative details are being prepared. Already a Grace Pro customer? Speak to your usual representative about the club.', 'Os contatos locais estão sendo preparados. Já é cliente Grace Pro? Converse com seu representante habitual sobre o clube.')}</p></div><a href="#/join" className="button dark full">{t('Start with your membership', 'Comece pelo seu cadastro')}</a>
  </div></section>;
}
