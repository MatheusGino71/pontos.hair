import { useId, useState } from 'react';
import { Check, Globe2, MapPin, Plus } from 'lucide-react';
import { countryLabels, experiences, type Language } from './data/experiences';
import geometry from './data/market-map.json';
import { graceMarkets, marketExperiencesRoute, type MarketCode } from './market-routing';

export default function MarketsSection({ language }: { language: Language }) {
  const [selected, setSelected] = useState<MarketCode>('PL');
  const instance = useId();
  const t = (en: string, pt: string) => language === 'en' ? en : pt;
  const current = graceMarkets.find(market => market.code === selected)!;
  const label = countryLabels[current.country][language];
  const local = experiences.filter(experience => experience.country === current.country);
  const activeShapes = geometry.shapes.filter(shape => shape.active);

  return <section id="our-markets" className="section container network-section" aria-labelledby={`${instance}-heading`}>
    <div className="network-copy">
      <p className="eyebrow"><span />{t('CENTRAL EUROPE & THE BALTICS', 'EUROPA CENTRAL E PAÍSES BÁLTICOS')}</p>
      <h2 id={`${instance}-heading`}>{t('About Hair Beauty Club', 'Sobre o Hair Beauty Club')}</h2>
      <p>{t('Hair Beauty Club is Grace Pro’s rewards and networking programme for hairstylists, colourists and salon teams. We connect the people behind great hair with opportunities to learn, create and get their work seen.', 'O Hair Beauty Club é o programa de recompensas e relacionamento da Grace Pro para cabeleireiros, coloristas e equipes de salões. Conectamos os profissionais por trás de grandes trabalhos a oportunidades para aprender, criar e ganhar visibilidade.')}</p>
      <p>{t('From international masterclasses and time inside working salons to professional content and local cultural experiences, the club brings your professional growth and your time off together.', 'De masterclasses internacionais e vivências em salões à produção de conteúdo profissional e experiências culturais locais, o clube une seu desenvolvimento profissional ao seu tempo livre.')}</p>
      <p>{t('Across Poland, Czechia, Slovakia, Lithuania, Latvia and Estonia, we’re building a community where hair professionals can learn from one another and discover what comes next.', 'Na Polônia, Tchéquia, Eslováquia, Lituânia, Letônia e Estônia, estamos construindo uma comunidade em que profissionais da beleza aprendem uns com os outros e descobrem novas possibilidades.')}</p>
      <ul className="network-facts">
        <li><Check size={18} /><span><strong>{t('6 Grace Pro markets', '6 mercados Grace Pro')}</strong> {t('across Central Europe and the Baltics.', 'na Europa Central e nos países bálticos.')}</span></li>
        <li><Check size={18} /><span><strong>{t('3 featured professional haircare brands', '3 marcas profissionais em destaque')}</strong> · BRAÉ, Dr. Sorbie {t('and', 'e')} Tempting Professional.</span></li>
        <li><Check size={18} /><span><strong>{t('Individual membership', 'Cadastro individual')}</strong> {t('for hairstylists, colourists and salon professionals.', 'para cabeleireiros, coloristas e profissionais de salões.')}</span></li>
      </ul>
      <div className="network-map-hint"><MapPin size={19} /><p>{t('Select a country on the map to get to know your market and explore its local experiences.', 'Selecione um país no mapa para conhecer seu mercado e explorar as experiências locais.')}</p></div>
    </div>
    <div className="network-map-column">
      <div className="market-map-stage">
        <div className="map-stage-heading"><Globe2 size={17} /><span>{t('SIX MARKETS. ONE COMMUNITY.', 'SEIS MERCADOS. UMA COMUNIDADE.')}</span></div>
        <svg className="market-map" viewBox={`0 0 ${geometry.width} ${geometry.height}`} role="group" aria-labelledby={`${instance}-map-title ${instance}-map-description`}>
          <title id={`${instance}-map-title`}>{t('Hair Beauty Club markets in Europe', 'Mercados Hair Beauty Club na Europa')}</title>
          <desc id={`${instance}-map-description`}>{t('Select Poland, Czechia, Slovakia, Lithuania, Latvia or Estonia. You can also use the country buttons below the map.', 'Selecione Polônia, Tchéquia, Eslováquia, Lituânia, Letônia ou Estônia. Você também pode usar os botões de países abaixo do mapa.')}</desc>
          <g className="map-context" aria-hidden="true">{geometry.shapes.filter(shape => !shape.active).map(shape => <path key={shape.code} d={shape.d} fillRule="evenodd" />)}</g>
          {activeShapes.map(shape => {
            const market = graceMarkets.find(item => item.code === shape.code)!;
            const selectedShape = selected === market.code;
            return <g key={shape.code} role="button" tabIndex={0} className={`map-country${selectedShape ? ' selected' : ''}`} aria-label={`${t('Select', 'Selecionar')} ${countryLabels[market.country][language]}`} aria-pressed={selectedShape} aria-controls={`${instance}-details`} onClick={() => setSelected(market.code)} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setSelected(market.code); } }}>
              <title>{countryLabels[market.country][language]}</title><path d={shape.d} fillRule="evenodd" />
              {shape.centre && <text x={shape.centre[0]} y={shape.centre[1]} textAnchor="middle" dominantBaseline="central" aria-hidden="true">{shape.code}</text>}
            </g>;
          })}
        </svg>
        <div className="map-legend"><span><i className="legend-market" />{t('Grace Pro markets', 'Mercados Grace Pro')}</span><span><i className="legend-selected" />{t('Selected country', 'País selecionado')}</span><a href="https://www.naturalearthdata.com/about/terms-of-use/" target="_blank" rel="noreferrer">Natural Earth</a></div>
      </div>
      <div className="market-picker" role="group" aria-label={t('Choose a Grace Pro market', 'Escolha um mercado Grace Pro')}>{graceMarkets.map(market => <button key={market.code} onClick={() => setSelected(market.code)} className={selected === market.code ? 'selected' : ''} aria-pressed={selected === market.code} aria-controls={`${instance}-details`}>{countryLabels[market.country][language]}</button>)}</div>
      <div id={`${instance}-details`} className="market-details" aria-live="polite" aria-atomic="true"><div key={selected} className="market-details-content"><div className="market-details-heading"><div><span>{t('YOUR GRACE PRO MARKET', 'SEU MERCADO GRACE PRO')}</span><h3>{label}</h3></div><span className="market-code" aria-hidden="true">{selected}</span></div>
        {local.length ? <><p>{t('Discover the local experiences in this collection:', 'Conheça as experiências locais desta coleção:')}</p><ul>{local.map(experience => <li key={experience.id}><a href={`#/experience/${experience.id}`}>{experience.eyebrow[language]}<Plus size={16} /></a></li>)}</ul></> : <p>{t('Your local collection is being prepared. You can already explore the club’s international education and experience collection.', 'Sua coleção local está sendo preparada. Você já pode explorar as experiências internacionais e de educação do clube.')}</p>}
        <div className="market-actions"><a className="button dark small" href={`#${marketExperiencesRoute(current.country)}`}>{t('Explore local experiences', 'Explorar experiências locais')}</a><a className="text-link" href="#/experiences">{t('All experiences', 'Todas as experiências')}<Plus size={16} /></a></div>
      </div></div>
    </div>
  </section>;
}
