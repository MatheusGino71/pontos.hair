import { createContext, useContext, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { Bookmark, Check, CheckCircle2, ChevronDown, CircleHelp, Clock3, Globe2, GraduationCap, LayoutDashboard, LogOut, Menu, Minus, Music2, Plus, Search, Settings2, ShieldCheck, Sparkles, Ticket, Users, Wallet, X } from 'lucide-react';
import { assets, categoryLabels, countries, countryLabels, experiences, featuredExperiences, featuredMentors, type Experience, type Language } from './data/experiences';
import { addPurchase, demoMemberId, makeInitialState, placesLeft, registerMember, requestRedemption, transitionRedemption, wallet, type ClubState, type Member, type RedemptionStatus } from './domain';
import { createRouteNavigation, routePath } from './navigation';
import MarketsSection from './MarketsSection';
import { Pause, Play } from 'lucide-react';
import { clubCopy } from './data/club-copy';
import { ExperienceCategories, GraceProTeam, JoinClubSection, MemberBenefitsSummary } from './ClubSections';
import { catalogueCountryFromRoute, graceMarkets } from './market-routing';

const STORAGE_KEY = 'hair-beauty-club-prototype-v1';
const go = (path: string) => { window.location.hash = path; };
const uid = () => crypto.randomUUID();
const today = () => new Date().toISOString();
type Translator = (en: string, pt: string) => string;
interface ClubContextValue { lang: Language; t: Translator; state: ClubState; update: (state: ClubState) => void; member?: Member; notify: (message: string) => void; }
const ClubContext = createContext<ClubContextValue>(null!);
const useClub = () => useContext(ClubContext);
function readState(): ClubState {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null') as ClubState | null;
    if (value?.version === 1 && Array.isArray(value.members) && Array.isArray(value.purchases) && Array.isArray(value.redemptions) && value.saved && typeof value.saved === 'object') return value;
  } catch { /* A clean session remains usable when browser storage is unavailable. */ }
  return makeInitialState();
}
function useRoute() {
  const [view, setView] = useState({ route: window.location.hash.slice(1) || '/', mode: 'fallback' });
  useEffect(() => {
    const navigation = createRouteNavigation({
      initialRoute: window.location.hash.slice(1) || '/',
      readRoute: () => window.location.hash.slice(1) || '/',
      reducedMotion: () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      commit: (route, mode) => {
        if (mode === 'native') flushSync(() => setView({ route, mode }));
        else setView(current => ({ route, mode: routePath(current.route) === routePath(route) ? current.mode : mode }));
      },
      startTransition: typeof document.startViewTransition === 'function'
        ? update => document.startViewTransition(update)
        : undefined,
    });
    window.addEventListener('hashchange', navigation.navigate);
    return () => { window.removeEventListener('hashchange', navigation.navigate); navigation.dispose(); };
  }, []);
  return view;
}
function count(value: number, lang: Language) { return new Intl.NumberFormat(lang === 'en' ? 'en-GB' : 'pt-BR').format(value); }
function dateLabel(value: string, lang: Language) { return new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'pt-BR', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(value)); }
function locationLabel(value: string, t: Translator) {
  const locations: Record<string, string> = { 'Barcelona, Spain': 'Barcelona, Espanha', 'London, United Kingdom': 'Londres, Reino Unido', 'Warsaw, Poland': 'Varsóvia, Polônia', 'Milan, Italy': 'Milão, Itália', 'São Paulo, Brazil': 'São Paulo, Brasil', Poland: 'Polônia', Slovakia: 'Eslováquia', 'Location to be confirmed': 'Local a confirmar' };
  return t(value, locations[value] || value);
}
function statusLabel(status: RedemptionStatus, t: Translator) {
  return ({ pending: t('Awaiting approval', 'Aguardando aprovação'), approved: t('Approved', 'Aprovado'), rejected: t('Declined', 'Recusado'), cancelled: t('Cancelled', 'Cancelado') })[status];
}
function Img({ src, alt, className = '', eager = false }: { src: string; alt: string; className?: string; eager?: boolean }) {
  return <img className={className} src={src} srcSet={`${src.replace('.webp', '-small.webp')} 600w, ${src} 1400w`} sizes="(max-width: 600px) 100vw, (max-width: 1000px) 50vw, 650px" alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" />;
}
function Link({ to, children, className = '', onClick, current = false }: { to: string; children: ReactNode; className?: string; onClick?: () => void; current?: boolean }) {
  return <a href={`#${to}`} className={className} onClick={onClick} aria-current={current ? 'page' : undefined}>{children}</a>;
}
function Logo({ light = false }: { light?: boolean }) {
  return <Link to="/" className={`logo ${light ? 'light' : ''}`}><span className="logo-symbol" aria-hidden="true">h<span>•</span></span><span>hair beauty club<small>BY GRACE PRO</small></span></Link>;
}
function Eyebrow({ children, light = false }: { children: ReactNode; light?: boolean }) { return <p className={`eyebrow ${light ? 'light' : ''}`}><span />{children}</p>; }
function Modal({ title, onClose, children, wide = false }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const { t } = useClub();
  useEffect(() => { ref.current?.showModal(); }, []);
  return <dialog className={`modal ${wide ? 'wide' : ''}`} ref={ref} aria-labelledby="modal-title" onCancel={onClose} onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
    <div className="modal-head"><h2 id="modal-title">{title}</h2><button className="icon-button" onClick={onClose} aria-label={t('Close dialog', 'Fechar janela')}><X size={22} /></button></div>{children}
  </dialog>;
}
function Header({ route, lang, setLang }: { route: string; lang: Language; setLang: (lang: Language) => void }) {
  const { t, member } = useClub();
  const [menu, setMenu] = useState(false);
  const header = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  useEffect(() => setMenu(false), [route]);
  useEffect(() => {
    if (!menu) return;
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setMenu(false); menuButton.current?.focus(); }
    };
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !header.current?.contains(event.target)) setMenu(false);
    };
    document.addEventListener('keydown', escape);
    document.addEventListener('pointerdown', outside);
    return () => { document.removeEventListener('keydown', escape); document.removeEventListener('pointerdown', outside); };
  }, [menu]);
  return <><div className="announcement"><span>{t('A little loyalty. A world of possibility.', 'Sua fidelidade abre um mundo de possibilidades.')}</span><span>{t('For the people behind great hair.', 'Para quem transforma a beleza dos cabelos.')}</span></div>
    <header ref={header} className="site-header"><div className="nav-wrap"><Logo />
      <nav id="primary-navigation" aria-label={t('Main navigation', 'Navegação principal')} className={menu ? 'main-nav open' : 'main-nav'}>
        {[['/', t('The club', 'O clube')], ['/experiences', t('Experiences', 'Experiências')], ['/benefits', t('Member benefits', 'Benefícios')], ['/about', t('About us', 'Sobre nós')]].map(([to, label]) => {
          const active = route === to || (to === '/experiences' && route.startsWith('/experience/'));
          return <Link key={to} to={to} current={active} className={active ? 'active' : ''} onClick={() => setMenu(false)}>{label}</Link>;
        })}
        <Link to={member ? '/dashboard' : '/login'} className="mobile-account" onClick={() => setMenu(false)}>{t('Member area', 'Área do profissional')}</Link>
        {!member && <Link to="/join" className="mobile-join" onClick={() => setMenu(false)}>{t('Join the club', 'Faça parte')}</Link>}
      </nav>
      <div className="nav-actions"><label className="language-select"><Globe2 size={16} /><span className="sr-only">{t('Language', 'Idioma')}</span><select aria-label={t('Language', 'Idioma')} value={lang} onChange={e => setLang(e.target.value as Language)}><option value="en">EN</option><option value="pt">PT</option></select><ChevronDown size={12} /></label>
        <Link to={member ? '/dashboard' : '/login'} className="login-link">{t('Member area', 'Área do profissional')}</Link><Link to={member ? '/dashboard' : '/join'} className="button small dark">{member ? t('My club', 'Meu clube') : t('Join the club', 'Faça parte')}</Link>
        <button ref={menuButton} className="menu-toggle icon-button" aria-label={t('Toggle menu', 'Abrir ou fechar menu')} aria-expanded={menu} aria-controls="primary-navigation" onClick={() => setMenu(!menu)}>{menu ? <X /> : <Menu />}</button></div>
    </div></header></>;
}
function Footer() {
  const { t } = useClub();
  return <footer><div className="container footer-top"><div><Logo light /><p>{t('Good things happen when hair people come together.', 'Coisas boas acontecem quando profissionais da beleza se conectam.')}</p></div>
    <div><h3>{t('Discover', 'Explore')}</h3><Link to="/about">{t('About the club', 'Sobre o clube')}</Link><Link to="/experiences">{t('Experiences', 'Experiências')}</Link><Link to="/benefits">{t('Member benefits', 'Benefícios')}</Link></div>
    <div><h3>{t('Your club', 'Seu clube')}</h3><Link to="/join">{t('Become a member', 'Faça parte')}</Link><Link to="/dashboard">{t('Member area', 'Área do profissional')}</Link><Link to="/about#team">{t('Your Grace Pro team', 'Sua equipe Grace Pro')}</Link></div>
    <div><h3>{t('Try the prototype', 'Explore o protótipo')}</h3><Link to="/login">{t('Open member demo', 'Abrir demonstração')}</Link><Link to="/admin">{t('Grace Pro team console', 'Painel da equipe Grace Pro')}</Link><Link to="/prototype">{t('About this preview', 'Sobre esta prévia')}</Link></div></div>
    <div className="container footer-bottom"><span>© {new Date().getFullYear()} Hair Beauty Club · Grace Pro</span><span>{t('Six markets. One creative community.', 'Seis mercados. Uma comunidade criativa.')}</span><Link to="/privacy">{t('Privacy & prototype information', 'Privacidade e informações do protótipo')}</Link></div>
  </footer>;
}
function ExperienceCard({ experience, index = 0, detailed = false }: { experience: Experience; index?: number; detailed?: boolean }) {
  const { t, lang, state, member, update, notify } = useClub();
  const saved = member ? (state.saved[member.id] || []).includes(experience.id) : false;
  function save() {
    if (!member) { go('/login'); return; }
    const current = state.saved[member.id] || [];
    update({ ...state, saved: { ...state.saved, [member.id]: saved ? current.filter(id => id !== experience.id) : [...current, experience.id] } });
    notify(saved ? t('Removed from your wishlist.', 'Removido dos seus favoritos.') : t('Saved to your wishlist.', 'Salvo nos seus favoritos.'));
  }
  return <article className={`experience-card card-tone-${index % 3} ${experience.mentor ? 'mentor-catalogue-card' : ''}`}>
    <div className={`card-image ${['dieslley', 'durim'].includes(experience.id) ? 'portrait-cover' : ''} ${experience.artwork ? 'artwork' : ''} ${experience.id === 'hair-trendy' ? 'magazine' : ''}`}><Link to={`/experience/${experience.id}`}><Img src={experience.cover} alt={experience.eyebrow[lang]} /></Link><span className="category-tag">{categoryLabels[experience.category][lang]}</span>{experience.mentor && <span className="mentor-card-badge"><Sparkles size={14} />{t("Featured mentor", "Mentor em destaque")}</span>}<button className={`save-button ${saved ? 'saved' : ''}`} onClick={save} aria-label={saved ? t('Remove from wishlist', 'Remover dos favoritos') : t('Save to wishlist', 'Salvar nos favoritos')} aria-pressed={saved}><Bookmark size={18} fill={saved ? 'currentColor' : 'none'} /></button></div>
    <div className="card-copy"><p className="location">{locationLabel(experience.location, t)}</p><h3><Link to={`/experience/${experience.id}`}>{experience.mentor?.name || experience.eyebrow[lang]}</Link></h3><p>{detailed ? experience.description[lang] : experience.title[lang]}</p><div className="card-bottom"><span>{experience.points ? `${count(experience.points, lang)} ${t('points', 'pontos')}` : t('Coming to the club', 'Em breve no clube')}</span><Link to={`/experience/${experience.id}`} className="round-link" aria-label={`${t('Explore', 'Explorar')} ${experience.eyebrow[lang]}`}><Plus size={21} /></Link></div></div>
  </article>;
}
function BrandStrip() {
  const { t } = useClub();
  const [paused, setPaused] = useState(false);
  const brands = <><li className="brand-item"><strong className="brand-brae">BRAÉ</strong></li><li className="brand-item"><strong className="brand-sorbie">Dr. Sorbie<small>PROFESSIONAL</small></strong></li><li className="brand-item"><strong className="brand-tempting">tempting<small>PROFESSIONAL</small></strong></li><li className="brand-item"><span className="grace-brand">grace<span>pro</span></span></li></>;
  return <section className="brand-strip" aria-label={t('Our brands', 'Nossas marcas')}><div className="container brand-strip-inner" data-paused={paused}>
    <span className="brand-strip-label">{t('ONE CLUB. THE BRANDS YOU KNOW.', 'UM CLUBE. AS MARCAS QUE VOCÊ CONHECE.')}</span>
    <div className="brand-marquee"><div className="brand-marquee-track"><ul className="brand-marquee-group" role="list">{brands}</ul><ul className="brand-marquee-group" aria-hidden="true">{brands}</ul></div></div>
    <button className="brand-motion-toggle" onClick={() => setPaused(value => !value)} aria-label={paused ? t('Resume brand animation', 'Retomar animação das marcas') : t('Pause brand animation', 'Pausar animação das marcas')} title={paused ? t('Resume animation', 'Retomar animação') : t('Pause animation', 'Pausar animação')}>{paused ? <Play size={17} aria-hidden="true" /> : <Pause size={17} aria-hidden="true" />}</button>
  </div></section>;
}
function MentorsSpotlight() {
  const { t, lang } = useClub();
  return <section id="featured-mentors" className="mentor-section" aria-labelledby="mentors-heading">
    <div className="container">
      <div className="mentor-section-heading">
        <Eyebrow light>{t('MENTORS IN THE SPOTLIGHT', 'MENTORES EM DESTAQUE')}</Eyebrow>
        <h2 id="mentors-heading">{t('Learn from the names', 'Aprenda com quem')}<br /><em>{t('that inspire you.', 'inspira sua carreira.')}</em></h2>
        <p>{t('Two creative perspectives. A chance to take your craft further with Yulia Litvinova and José Almendral.', 'Duas visões criativas. Uma oportunidade de ir além com Yulia Litvinova e José Almendral.')}</p>
      </div>
      <div className="mentor-grid">{featuredMentors.map(experience => <article className="mentor-feature" key={experience.id}>
        <Link to={'/experience/' + experience.id} className="mentor-portrait-link">
          <Img src={experience.cover} alt={experience.mentor!.name} />
          <span className="mentor-feature-label"><Sparkles size={15} />{t('FEATURED MENTOR', 'MENTOR EM DESTAQUE')}</span>
          <div className="mentor-portrait-caption"><span>{experience.mentor!.focus[lang]}</span><h3>{experience.mentor!.name}</h3></div>
        </Link>
        <div className="mentor-feature-copy">
          <h4>{experience.title[lang]}</h4>
          <p>{experience.id === 'yulia' ? t('Explore her approach to colour and the techniques she created that went viral.', 'Explore sua abordagem de coloração e as técnicas que criou e que viralizaram.') : t('Create a collection that expresses your identity with the co-founder of @xpresioncreativos.', 'Crie uma coleção que expresse sua identidade com o cofundador da @xpresioncreativos.')}</p>
          <div className="mentor-feature-meta"><span>{locationLabel(experience.location, t)} · {experience.date?.[lang]}</span><strong>{count(experience.points!, lang)} {t('points', 'pontos')}</strong></div>
          <Link to={'/experience/' + experience.id} className="button dark full">{t('Discover the mentoring', 'Conheça a mentoria')}<Plus size={18} /></Link>
        </div>
      </article>)}</div>
    </div>
  </section>;
}
function Home() {
  const { t, lang } = useClub();
  return <>
    <section className="hero container"><div className="hero-copy"><h1 className="hero-brand-title">HAIR BEAUTY CLUB<small>by Grace Pro</small></h1><div className="hero-about-copy"><h2>{t('About Us', 'Sobre nós')}</h2>{clubCopy.about.map(paragraph => <p key={paragraph.en}>{paragraph[lang]}</p>)}</div><div className="button-row"><Link to="/experiences" className="button dark">{t('Explore the experiences', 'Explore as experiências')}</Link><Link to="/join" className="text-link">{t('Become a member', 'Faça parte do clube')}<Plus size={17} /></Link></div><div className="hero-footnote"><div className="mini-portraits"><Img src={assets.dieslley[0]} alt="" /><Img src={assets.durim[0]} alt="" /><Img src={assets.content[0]} alt="" /></div><p>{t('A community built around', 'Uma comunidade feita para')}<strong>{t('people like you.', 'pessoas como você.')}</strong></p></div></div>
      <div className="hero-visual hero-brand-visual"><Img eager src="/images/hero-img-6428.webp" alt={t('Hair Beauty Club by Grace Pro on a brushed metal background', 'Hair Beauty Club by Grace Pro sobre fundo de metal escovado')} className="hero-main-image hero-brand-image" /><div className="hero-image-shade" /><div className="hero-image-caption"><span>{t('INSPIRATION WITHOUT LIMITS', 'INSPIRAÇÃO SEM LIMITES')}</span><strong>{t('Your next chapter', 'Seu próximo capítulo')}<br /><em>{t('looks good on you.', 'combina com você.')}</em></strong></div><div className="hero-stamp"><Sparkles size={24} /><span>{t('A world beyond', 'Um mundo além')}<br />{t('the salon', 'do salão')}</span></div><div className="floating-note"><span className="note-icon"><GraduationCap size={22} /></span><div><small>{t('LEARN FROM THE BEST', 'APRENDA COM GRANDES NOMES')}</small><strong>Barcelona. Milan. London.</strong></div></div></div>
    </section>
    <BrandStrip />
    <MentorsSpotlight />
    <MarketsSection language={lang} />
    <MemberBenefitsSummary language={lang} />
    <section className="how-section"><div className="container"><div className="section-heading"><div><Eyebrow>{t('YOUR NEXT GOOD THING STARTS HERE', 'SUA PRÓXIMA CONQUISTA COMEÇA AQUI')}</Eyebrow><h2>{t('Part of your routine.', 'Parte da sua rotina.')}<br /><em>{t('More for your world.', 'Mais para o seu mundo.')}</em></h2></div><p>{t('Make your everyday relationship with Grace Pro a little more rewarding.', 'Faça sua relação com a Grace Pro render novas possibilidades.')}</p></div><div className="how-grid">{[
      { Icon: Users, title: t('Find your people', 'Encontre sua comunidade'), body: clubCopy.steps[0][lang] },
      { Icon: Wallet, title: t('Build your possibilities', 'Acumule possibilidades'), body: clubCopy.steps[1][lang] },
      { Icon: Sparkles, title: t('Make it memorable', 'Viva algo memorável'), body: clubCopy.steps[2][lang] },
    ].map(({ Icon, title, body }) => <div key={title} className="how-item"><span className="line-icon"><Icon size={29} strokeWidth={1.4} /></span><h3>{title}</h3><p>{body}</p></div>)}</div></div></section>
    <section className="section container"><div className="section-heading"><div><Eyebrow>{t('GO SOMEWHERE NEW', 'VÁ ALÉM')}</Eyebrow><h2>{t('A little inspiration.', 'Um pouco de inspiração.')}<br /><em>{t('A lot to look forward to.', 'Muito para descobrir.')}</em></h2></div><div><p>{clubCopy.experiences[lang]}</p><Link to="/experiences" className="text-link">{t('See experiences in your region', 'Veja experiências na sua região')}<Plus size={18} /></Link></div></div><div className="experience-grid featured-grid">{featuredExperiences.map((experience, index) => <ExperienceCard key={experience.id} experience={experience} index={index} detailed />)}</div></section>
    <section className="spotlight-section"><div className="container spotlight-grid"><div className="spotlight-art"><span className="orbit orbit-one" /><span className="orbit orbit-two" /><Img src={assets['hair-trendy'][1]} alt={t('Hair Trendy magazine cover, inspiration for your sponsored website feature', 'Capa da revista Hair Trendy, inspiração para sua publicação patrocinada no site')} className="magazine-back" /><Img src="/images/hair-trendy-cover.webp" alt={t('Hair Trendy magazine', 'Revista Hair Trendy')} className="magazine-front" /><span className="spotlight-label"><Sparkles size={18} />{t('LET YOUR WORK BE SEEN', 'SEU TRABALHO EM DESTAQUE')}</span></div><div className="spotlight-copy"><Eyebrow light>HAIR BEAUTY CLUB SPOTLIGHT</Eyebrow><h2>{t('You create the work.', 'Você cria.')}<br /><em>{t('We help it shine.', 'Seu trabalho brilha.')}</em></h2><p>{clubCopy.spotlight[lang]}</p><div className="spotlight-reward"><span>{t('FEATURED REWARD', 'RECOMPENSA EM DESTAQUE')}</span><h3>{t('Your Work in Hair Trendy', 'Seu trabalho na Hair Trendy')}</h3><p>{clubCopy.hairTrendy[lang]}</p><p>{t('Sponsored website feature · Poland', 'Publicação patrocinada no site · Polônia')}</p><div><strong>{t('2,400 points', '2.400 pontos')}</strong><span>{t('3 places in the first release', '3 vagas na primeira edição')}</span></div></div><Link to="/experience/hair-trendy" className="button lime">{t('Discover the spotlight', 'Conheça o Spotlight')}</Link></div></div></section>
    <section className="section container local-section"><div className="section-heading"><div><Eyebrow>{t('LIFE BEYOND THE SALON', 'A VIDA ALÉM DO SALÃO')}</Eyebrow><h2>{t('For your craft.', 'Para sua carreira.')}<br /><em>{t('And for you.', 'E para você.')}</em></h2></div><p>{t('There’s inspiration in a new city, a beautiful performance or simply trying something different. Make space for it.', 'Há inspiração em uma nova cidade, em um espetáculo ou em experimentar algo diferente. Abra espaço para isso.')}</p></div><div className="local-grid">{['theatre', 'scent', 'content'].map(id => experiences.find(experience => experience.id === id)!).map(exp => <Link key={exp.id} to={`/experience/${exp.id}`} className="local-card"><Img src={exp.cover} alt={exp.eyebrow[lang]} /><div><span>{categoryLabels[exp.category][lang]}</span><h3>{exp.eyebrow[lang]}</h3><span className="local-plus"><Plus /></span></div></Link>)}</div></section>
    <JoinClubSection language={lang} /><ExperienceCategories language={lang} /><GraceProTeam language={lang} /><Faq />
  </>;
}
function JoinBanner() {
  const { t } = useClub();
  return <section className="join-banner container"><div><Eyebrow>{t('THERE’S A PLACE FOR YOU HERE', 'TEM UM LUGAR PARA VOCÊ AQUI')}</Eyebrow><h2>{t('Your talent.', 'Seu talento.')} <em>{t('Your next chapter.', 'Seu próximo capítulo.')}</em></h2><p>{t('Join the people behind great hair. Discover what comes next.', 'Junte-se a quem transforma a beleza. Descubra o que vem a seguir.')}</p></div><Link to="/join" className="button dark">{t('Become a member', 'Faça parte do clube')}</Link></section>;
}
function Faq() {
  const { t } = useClub();
  const questions = [
    [t('Who can join Hair Beauty Club?', 'Quem pode fazer parte do Hair Beauty Club?'), t('Hair professionals can register individually, including hairstylists, colourists and people working in salon teams. The initial programme is focused on six Grace Pro markets: Poland, Czechia, Slovakia, Lithuania, Latvia and Estonia.', 'Profissionais da beleza podem se cadastrar individualmente, incluindo cabeleireiros, coloristas e integrantes de equipes de salões. O programa inicial atende seis mercados Grace Pro: Polônia, Tchéquia, Eslováquia, Lituânia, Letônia e Estônia.')],
    [t('How do I earn points?', 'Como acumulo pontos?'), t('Points relate to eligible Grace Pro purchases and are recorded by the Grace Pro team. Conversion rates, eligible products, release timing and expiry rules are still being finalised. The prototype uses manually assigned demonstration points.', 'Os pontos são vinculados a compras elegíveis e registrados pela equipe Grace Pro. Conversão, produtos elegíveis, liberação e validade ainda estão em definição. O protótipo usa pontos demonstrativos atribuídos manualmente.')],
    [t('How does a reward request work?', 'Como funciona uma solicitação de resgate?'), t('When you request a reward, its points and a place are reserved while the team reviews it. Approval confirms the redemption. A declined or cancelled pending request releases both. In this preview, no real booking is made.', 'Ao solicitar uma recompensa, os pontos e uma vaga ficam reservados para análise da equipe. A aprovação confirma o resgate. A recusa ou o cancelamento de uma solicitação pendente libera ambos. Nesta prévia, nenhuma reserva real é feita.')],
    [t('Are the experiences available to book now?', 'Já posso reservar as experiências?'), t('The experience selection, dates and most point prices are being confirmed. The Hair Trendy website feature is set at 2,400 points, with three places in the first release. You can explore its request flow in the prototype.', 'As experiências, datas e a maioria dos valores em pontos ainda estão sendo confirmados. A publicação no site da Hair Trendy terá custo de 2.400 pontos e três vagas na primeira edição. Você pode explorar a solicitação no protótipo.')],
  ];
  return <section className="section container faq-section"><div><Eyebrow>{t('A FEW GOOD QUESTIONS', 'ALGUMAS BOAS PERGUNTAS')}</Eyebrow><h2>{t('Let’s make', 'Vamos deixar')}<br /><em>{t('things clear.', 'tudo claro.')}</em></h2></div><div>{questions.map(([question, answer]) => <details key={question}><summary>{question}<Plus size={19} className="faq-plus" /><Minus size={19} className="faq-minus" /></summary><p>{answer}</p></details>)}</div></section>;
}
const catalogueDestinations = [...new Set([...countries, ...experiences.map(experience => experience.country)])].filter(country => country !== 'TBC');
function Catalogue({ route }: { route: string }) {
  const { t, lang } = useClub();
  const routeCountry = catalogueCountryFromRoute(route, catalogueDestinations);
  const [category, setCategory] = useState('all');
  const [country, setCountry] = useState(routeCountry);
  const [search, setSearch] = useState('');
  useEffect(() => setCountry(routeCountry), [routeCountry]);
  const changeCountry = (value: string) => {
    setCountry(value);
    go(value === 'all' ? '/experiences' : `/experiences?${new URLSearchParams({ country: value })}`);
  };
  const pendingLocalCollection = category === 'all' && !search && graceMarkets.some(market => market.country === country) && !experiences.some(experience => experience.country === country);
  const filtered = experiences.filter(e => (category === 'all' || e.category === category) && (country === 'all' || e.country === country) && `${e.title[lang]} ${e.eyebrow[lang]} ${locationLabel(e.location, t)}`.toLowerCase().includes(search.toLowerCase()));
  return <><section className="page-intro container catalogue-intro"><div><Eyebrow>{t('THE EXPERIENCE COLLECTION', 'NOSSA COLEÇÃO DE EXPERIÊNCIAS')}</Eyebrow><h1>{t('Where will your', 'Aonde seu talento')}<br /><em>{t('talent take you?', 'vai levar você?')}</em></h1><p>{clubCopy.experiences[lang]}</p></div><Img src="/images/resgate1.webp" alt={t("Long layered brunette hair with highlights", "Cabelo castanho longo em camadas com mechas")} className="catalogue-intro-image" eager /></section><section className="container catalogue-section"><div className="filter-bar"><div className="filter-tabs" role="group" aria-label={t('Filter by category', 'Filtrar por categoria')}>{[['all', t('All experiences', 'Todas')], ...Object.entries(categoryLabels).map(([id, labels]) => [id, labels[lang]])].map(([id, label]) => <button key={id} className={category === id ? 'selected' : ''} aria-pressed={category === id} onClick={() => setCategory(id)}>{label}</button>)}</div><div className="filter-tools"><label className="search-field"><Search size={17} /><input aria-label={t('Search experiences', 'Buscar experiências')} placeholder={t('Find your inspiration', 'Encontre sua inspiração')} value={search} onChange={e => setSearch(e.target.value)} /></label><label className="select-wrap"><span className="sr-only">{t('Filter by destination', 'Filtrar por destino')}</span><select value={country} onChange={e => changeCountry(e.target.value)}><option value="all">{t('All destinations', 'Todos os destinos')}</option>{catalogueDestinations.map(destination => <option key={destination} value={destination}>{countryLabels[destination]?.[lang] || destination}</option>)}</select><ChevronDown size={16} /></label></div></div><div className="catalogue-meta"><span>{count(filtered.length, lang)} {t('experiences to discover', 'experiências para descobrir')}{country !== 'all' && ` · ${countryLabels[country]?.[lang] || country}`}</span><span><Clock3 size={14} />{t('Collection in preparation · details may follow', 'Coleção em preparação · detalhes em breve')}</span></div>{filtered.length ? <div className="experience-grid catalogue-grid">{filtered.map((exp, index) => <ExperienceCard key={exp.id} experience={exp} index={index} />)}</div> : <div className="empty-state"><Search size={32} /><h2>{pendingLocalCollection ? t('More experiences on the way.', 'Novas experiências a caminho.') : t('A little further afield?', 'Vamos explorar mais?')}</h2><p>{pendingLocalCollection ? t(`The local collection for ${countryLabels[country]?.en || country} is being prepared. Explore the club’s international experiences while we confirm the local programme.`, `A coleção local de ${countryLabels[country]?.pt || country} está sendo preparada. Explore as experiências internacionais enquanto confirmamos a programação local.`) : t('No experiences match those filters. Try a different destination or category.', 'Nenhuma experiência corresponde aos filtros. Tente outro destino ou categoria.')}</p><button className="button dark" onClick={() => { setSearch(''); changeCountry('all'); setCategory('all'); }}>{pendingLocalCollection ? t('Explore all experiences', 'Explorar todas as experiências') : t('Clear filters', 'Limpar filtros')}</button></div>}</section><ExperienceCategories language={lang} /><JoinBanner /></>;
}
function ExperienceDetail({ id }: { id: string }) {
  const { t, lang, state, update, member, notify } = useClub();
  const exp = experiences.find(e => e.id === id);
  const [gallery, setGallery] = useState<number | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState('');
  if (!exp) return <NotFound />;
  const left = exp.capacity !== undefined ? placesLeft(state, exp.id, exp.capacity) : Infinity;
  const balance = member ? wallet(state, member.id).available : 0;
  const active = member && state.redemptions.find(r => r.memberId === member.id && r.rewardId === exp.id && ['pending', 'approved'].includes(r.status));
  const saved = member && (state.saved[member.id] || []).includes(exp.id);
  function toggleSaved() {
    if (!member) { go('/login'); return; }
    const current = state.saved[member.id] || [];
    update({ ...state, saved: { ...state.saved, [member.id]: saved ? current.filter(x => x !== id) : [...current, id] } });
    notify(saved ? t('Removed from wishlist.', 'Removido dos favoritos.') : t('Saved to your wishlist.', 'Salvo nos seus favoritos.'));
  }
  function redeem() {
    if (!member || !exp) return;
    try { update(requestRedemption(state, member.id, exp, uid(), today())); setConfirm(false); notify(t('Request sent. Your points are reserved for review.', 'Solicitação enviada. Seus pontos estão reservados para análise.')); go('/dashboard/rewards'); }
    catch { setError(t('This request could not be completed. Check your balance and available places.', 'Não foi possível concluir. Verifique seu saldo e as vagas disponíveis.')); }
  }
  return <><section className="container detail-section"><Link to="/experiences" className="breadcrumb">{t('Experiences', 'Experiências')}<span>/</span>{exp.eyebrow[lang]}</Link><div className="detail-grid"><div><div className={`detail-main-image ${['dieslley', 'durim'].includes(exp.id) ? 'portrait-cover' : ''} ${exp.artwork ? 'artwork' : ''} ${exp.id === 'hair-trendy' ? 'magazine' : ''}`}><button onClick={() => setGallery(exp.images.indexOf(exp.cover))} aria-label={t('Open image gallery', 'Abrir galeria de imagens')}><Img src={exp.cover} alt={exp.eyebrow[lang]} eager /></button><span className="category-tag">{categoryLabels[exp.category][lang]}</span><button className="gallery-trigger" onClick={() => setGallery(0)}><Plus size={18} />{t('View gallery', 'Ver galeria')} ({exp.images.length})</button></div><div className="detail-thumbnails">{exp.images.map((src, index) => <button key={src} onClick={() => setGallery(index)} aria-label={`${t('View image', 'Ver imagem')} ${index + 1}`}><Img src={src} alt={`${exp.eyebrow[lang]} — ${index + 1}`} /></button>)}</div></div><div className="detail-copy"><Eyebrow>{locationLabel(exp.location, t)}</Eyebrow><p className="detail-subtitle">{exp.eyebrow[lang]}</p><h1>{exp.title[lang]}</h1><p className="detail-description">{exp.description[lang]}</p>{exp.date && <dl className="experience-facts"><div><dt>{t("When", "Quando")}</dt><dd>{exp.date[lang]}</dd></div><div><dt>{t("Where", "Onde")}</dt><dd>{locationLabel(exp.location, t)}</dd></div></dl>}<div className="included"><h2>{t('The experience', 'A experiência')}</h2>{exp.included.map(item => <p key={item.en}><Check size={18} />{item[lang]}</p>)}</div><div className="reward-box">{exp.points ? <><div className="reward-price"><strong>{count(exp.points, lang)} <small>{t('points', 'pontos')}</small></strong>{exp.capacity !== undefined && <span>{left} {t(`of ${exp.capacity} places available`, `de ${exp.capacity} vagas disponíveis`)}</span>}</div><p>{exp.id === 'hair-trendy' ? t('First release · sponsored website feature. The magazine covers shown are illustrative of the publication.', 'Primeira edição · publicação patrocinada no site. As capas de revista ilustram a publicação.') : t('Poland · date to be decided. Your request is subject to team approval.', 'Polônia · data a definir. Sua solicitação está sujeita à aprovação da equipe.')}</p>{member && <div className="your-balance"><span>{t('Your available points', 'Seus pontos disponíveis')}</span><strong>{count(balance, lang)}</strong></div>}{active ? <Link to="/dashboard/rewards" className="button dark full">{t('View your request', 'Ver sua solicitação')}</Link> : <button className="button dark full" disabled={!!member && (balance < exp.points || left < 1)} onClick={() => member ? setConfirm(true) : go('/login')}>{!member ? t('Sign in to try this reward', 'Entre para testar o resgate') : left < 1 ? t('All places reserved', 'Todas as vagas reservadas') : balance < exp.points ? t('More points needed', 'Você precisa de mais pontos') : t('Request this reward', 'Solicitar recompensa')}</button>}<small className="prototype-note">{t('Prototype request only. No real booking is made.', 'Solicitação demonstrativa. Nenhuma reserva real será feita.')}</small></> : <><span className="pill"><Clock3 size={15} />{t('Coming to the club', 'Em breve no clube')}</span><h3>{t('Good things are in the making.', 'Algo especial está sendo preparado.')}</h3><p>{t('Dates, point price and availability are being confirmed. Save this experience and find it in your member wishlist.', 'Datas, valor em pontos e disponibilidade estão sendo confirmados. Salve esta experiência nos seus favoritos.')}</p><button className="button dark full" onClick={toggleSaved}><Bookmark size={17} fill={saved ? 'currentColor' : 'none'} />{saved ? t('Saved to your wishlist', 'Salvo nos favoritos') : t('Save to my wishlist', 'Salvar nos favoritos')}</button></>}</div></div></div></section><section className="section container"><div className="section-heading"><h2>{t('Keep the', 'Continue')} <em>{t('inspiration going.', 'se inspirando.')}</em></h2><Link to="/experiences" className="text-link">{t('All experiences', 'Todas as experiências')}<Plus size={18} /></Link></div><div className="experience-grid">{experiences.filter(e => e.id !== id).slice(0, 3).map(e => <ExperienceCard key={e.id} experience={e} />)}</div></section>
    {gallery !== null && <Modal title={exp.eyebrow[lang]} onClose={() => setGallery(null)} wide><div className="lightbox-image"><Img src={exp.images[gallery]} alt={`${exp.eyebrow[lang]} ${gallery + 1}`} eager /></div><div className="lightbox-nav"><button className="button outline small" onClick={() => setGallery((gallery - 1 + exp.images.length) % exp.images.length)} disabled={exp.images.length < 2}>{t('Previous', 'Anterior')}</button><span>{gallery + 1} / {exp.images.length}</span><button className="button outline small" onClick={() => setGallery((gallery + 1) % exp.images.length)} disabled={exp.images.length < 2}>{t('Next', 'Próxima')}</button></div></Modal>}
    {confirm && <Modal title={t('A little closer to your next experience.', 'Mais perto da sua próxima experiência.')} onClose={() => setConfirm(false)}><p>{t(`Request ${exp.eyebrow.en} for ${count(exp.points || 0, 'en')} points?`, `Solicitar ${exp.eyebrow.pt} por ${count(exp.points || 0, 'pt')} pontos?`)}</p><div className="notice"><ShieldCheck size={24} /><p>{t(`We’ll reserve ${count(exp.points || 0, 'en')} points${exp.capacity !== undefined ? ' and one place' : ''} while the team reviews your request. If it is declined or you cancel before approval, the reservation is released.`, `Vamos reservar ${count(exp.points || 0, 'pt')} pontos${exp.capacity !== undefined ? ' e uma vaga' : ''} durante a análise. Se a solicitação for recusada ou você cancelar antes da aprovação, a reserva será liberada.`)}</p></div><p className="muted">{t('This is a demonstration. No request is sent to Grace Pro or Hair Trendy.', 'Esta é uma demonstração. Nada será enviado à Grace Pro ou à Hair Trendy.')}</p>{error && <p role="alert" className="form-error">{error}</p>}<div className="button-row"><button className="button dark" onClick={redeem}>{t('Confirm demo request', 'Confirmar solicitação demo')}</button><button className="button outline" onClick={() => setConfirm(false)}>{t('Keep exploring', 'Continuar explorando')}</button></div></Modal>}
  </>;
}
function Benefits() {
  const { t, lang } = useClub();
  const blocks = [
    { image: assets.durim[1], Icon: GraduationCap, label: t('EDUCATION & ACCESS', 'EDUCAÇÃO E ACESSO'), title: t('Keep your craft moving.', 'Sua técnica sempre evoluindo.'), body: t('Learn from leading hairstylists in international masterclasses. Explore fresh approaches, spend time inside working salons and get a new perspective on running your own business.', 'Aprenda com grandes profissionais em masterclasses internacionais. Explore técnicas, acompanhe a rotina de salões e descubra novas perspectivas para seu negócio.'), items: [t('Two-day masterclasses in Barcelona and Milan', 'Masterclasses de dois dias em Barcelona e Milão'), t('Business mentoring at The Six in London', 'Mentoria de negócios no The Six em Londres'), t('HAIR.LAB VIP access in São Paulo — details to follow', 'Acesso VIP ao HAIR.LAB em São Paulo — detalhes em breve')] },
    { image: assets.content[0], Icon: Sparkles, label: t('CONTENT & VISIBILITY', 'CONTEÚDO E VISIBILIDADE'), title: t('Let your talent be seen.', 'Dê visibilidade ao seu talento.'), body: t('Your work has a story. Create professional photography and video for your salon, or share your approach through sponsored features in the professional hairdressing press.', 'Seu trabalho tem uma história. Crie fotos e vídeos profissionais para seu salão ou compartilhe sua técnica em publicações patrocinadas na imprensa profissional.'), items: [t('Photography and filming for your social channels', 'Fotografia e filmagem para suas redes sociais'), t('Hair Beauty Club Spotlight', 'Hair Beauty Club Spotlight'), t('Your Work in Hair Trendy website feature', 'Seu trabalho em uma publicação no site da Hair Trendy')] },
    { image: assets.theatre[0], Icon: Music2, label: t('LIFE BEYOND THE SALON', 'A VIDA ALÉM DO SALÃO'), title: t('A little time for you.', 'Um tempo só para você.'), body: t('Inspiration happens everywhere. Discover live music, cultural evenings and creative local experiences that make time away from work feel special.', 'A inspiração está em toda parte. Descubra música ao vivo, noites culturais e experiências criativas que tornam especial seu tempo fora do trabalho.'), items: [t('Candlelight concerts in Warsaw', 'Concertos Candlelight em Varsóvia'), t('Theatre experiences in Slovakia', 'Experiências de teatro na Eslováquia'), t('Creative experiences, with full details coming soon', 'Experiências criativas, com detalhes em breve')] },
  ];
  return <><BrandStrip /><section className="benefits-intro section container" aria-labelledby="benefits-title">
    <Eyebrow>{t('MORE THAN A REWARDS CLUB', 'MUITO MAIS QUE UM CLUBE DE RECOMPENSAS')}</Eyebrow>
    <div className="intro-grid">
      <h1 id="benefits-title">{t('For the people', 'Para quem está')}<br />{t('behind ', 'por trás de ')}<em>{t('great hair.', 'grandes cabelos.')}</em></h1>
      <div>
        <p className="large-copy">{t('A new technique. A conversation that changes your thinking. A moment that’s just for you.', 'Uma nova técnica. Uma conversa que transforma seu olhar. Um momento só para você.')}</p>
        <p>{t('Hair Beauty Club brings hairstylists, colourists and salon teams together across the Grace Pro network. Turn your connection with the brands you love into opportunities to grow, create and enjoy more.', 'O Hair Beauty Club reúne cabeleireiros, coloristas e equipes de salões na rede Grace Pro. Transforme sua conexão com as marcas que você ama em oportunidades para crescer, criar e aproveitar mais.')}</p>
        <Link to="/about" className="text-link">{t('Get to know your club', 'Conheça o seu clube')}<Plus size={18} /></Link>
      </div>
    </div>
  </section><MemberBenefitsSummary language={lang} showLink={false} /><div className="container benefits-list">{blocks.map(({ image, Icon, label, title, body, items }, i) => <section className={`benefit-row ${i % 2 ? 'reverse' : ''}`} key={label}><div className="benefit-image"><Img src={image} alt={title} /></div><div><span className="line-icon"><Icon size={28} strokeWidth={1.4} /></span><Eyebrow>{label}</Eyebrow><h2>{title}</h2><p>{body}</p><ul className="check-list">{items.map(item => <li key={item}><Check size={17} />{item}</li>)}</ul><Link to="/experiences" className="text-link">{t('Explore the collection', 'Explore a coleção')}<Plus size={17} /></Link></div></section>)}</div><JoinBanner /><Faq /></>;
}
function About() {
  const { t, lang } = useClub();
  return <><section className="page-intro container"><Eyebrow>{t('A GRACE PRO COMMUNITY', 'UMA COMUNIDADE GRACE PRO')}</Eyebrow><h1>{t('Hair connects us.', 'A beleza nos conecta.')}<br /><em>{t('Possibility brings us together.', 'Possibilidades nos aproximam.')}</em></h1><p>{t('Hair Beauty Club is Grace Pro’s rewards and networking programme for hairstylists, colourists and salon teams.', 'O Hair Beauty Club é o programa de recompensas e relacionamento da Grace Pro para cabeleireiros, coloristas e equipes de salões.')}</p></section><MarketsSection language={lang} /><GraceProTeam language={lang} /><JoinBanner /></>;
}
function Auth({ join = false }: { join?: boolean }) {
  const { t, state, update, lang, notify } = useClub();
  const [error, setError] = useState('');
  function demo() { update({ ...state, sessionId: demoMemberId }); go('/dashboard'); }
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError(''); const data = new FormData(e.currentTarget);
    if (!join) {
      const found = state.members.find(m => m.email.toLowerCase() === String(data.get('email')).trim().toLowerCase());
      if (!found) { setError(t('No profile with this email exists on this device. Create one or explore the demo.', 'Nenhum perfil com este e-mail foi criado neste dispositivo. Cadastre-se ou explore a demonstração.')); return; }
      update({ ...state, sessionId: found.id }); go('/dashboard'); return;
    }
    try { update(registerMember(state, { id: uid(), name: String(data.get('name')).trim(), email: String(data.get('email')).trim(), salon: String(data.get('salon')).trim(), country: String(data.get('country')), city: String(data.get('city')).trim() })); notify(t('Welcome to your club. Your individual profile is ready.', 'Boas-vindas ao clube. Seu perfil individual está pronto.')); go('/dashboard'); }
    catch { setError(t('This email already has a profile on this device. Use the sign-in page.', 'Este e-mail já tem um perfil neste dispositivo. Use a página de acesso.')); }
  }
  return <>{join && <JoinClubSection language={lang} showLink={false} />}<section className="auth-section container"><div className="auth-visual"><Img src={assets.durim[7]} alt={t('Professional hair artistry by Durim', 'Trabalho profissional de Durim')} eager /><div><Eyebrow light>{t('YOUR CRAFT. YOUR COMMUNITY.', 'SUA TÉCNICA. SUA COMUNIDADE.')}</Eyebrow><h2>{t('Good to', 'É bom ter')}<br /><em>{t('have you here.', 'você aqui.')}</em></h2></div></div><div className="auth-form"><Eyebrow>{join ? t('BECOME A MEMBER', 'FAÇA PARTE DO CLUBE') : t('WELCOME BACK', 'BOAS-VINDAS DE VOLTA')}</Eyebrow><h1>{join ? t('Your next chapter.', 'Seu próximo capítulo.') : t('Back to your club.', 'De volta ao seu clube.')}</h1><p>{join ? t('A personal membership. A world to discover.', 'Um cadastro individual. Um mundo para descobrir.') : t('Open a profile created on this device, or take a look around with the demo account.', 'Abra um perfil criado neste dispositivo ou explore com a conta de demonstração.')}</p><div className="demo-notice"><CircleHelp size={18} /><p>{t('Interactive prototype. Profiles stay in this browser. This preview does not create a real Grace Pro account or use a password.', 'Protótipo interativo. Os perfis ficam neste navegador. Esta prévia não cria uma conta real Grace Pro nem usa senha.')}</p></div><form onSubmit={submit}>
    {join && <label>{t('Full name', 'Nome completo')}<input name="name" autoComplete="name" required maxLength={80} placeholder={t('Your name', 'Seu nome')} /></label>}
    <label>{t('Email address', 'E-mail')}<input name="email" type="email" autoComplete="email" required maxLength={150} placeholder="you@your-salon.com" /></label>
    {join && <><label>{t('Salon / professional name', 'Salão / nome profissional')}<input name="salon" required maxLength={100} autoComplete="organization" placeholder={t('Your salon or independent practice', 'Seu salão ou atuação independente')} /></label><div className="form-grid"><label>{t('Country', 'País')}<div className="select-wrap"><select name="country" defaultValue="" required><option value="" disabled>{t('Select your country', 'Selecione seu país')}</option>{countries.map(c => <option key={c} value={c}>{countryLabels[c][lang]}</option>)}<option value="Other">{t('Other country', 'Outro país')}</option></select><ChevronDown size={16} /></div></label><label>{t('City', 'Cidade')}<input name="city" autoComplete="address-level2" maxLength={80} required placeholder={t('Your city', 'Sua cidade')} /></label></div><label className="checkbox-label"><input type="checkbox" required /><span>{t('I understand this is a local prototype and have read the', 'Entendo que este é um protótipo local e li as')} <Link to="/privacy">{t('privacy information', 'informações de privacidade')}</Link>.</span></label></>}
    {error && <p role="alert" className="form-error">{error}</p>}<button className="button dark full" type="submit">{join ? t('Create my preview profile', 'Criar meu perfil de teste') : t('Open my preview profile', 'Abrir meu perfil de teste')}</button></form><div className="auth-divider"><span>{t('or take a first look', 'ou conheça primeiro')}</span></div><button className="button outline full" onClick={demo}><Sparkles size={17} />{t('Explore with a demo account', 'Explorar com conta demo')}</button><p className="auth-switch">{join ? t('Already created a profile?', 'Já criou seu perfil?') : t('New to the club?', 'Novo por aqui?')} <Link to={join ? '/login' : '/join'}>{join ? t('Open it here', 'Acesse aqui') : t('Become a member', 'Faça parte')}</Link></p></div></section></>;
}
function PrototypeNotice() {
  const { t } = useClub();
  return <div className="prototype-banner"><span className="pill"><Sparkles size={14} />{t('Interactive prototype', 'Protótipo interativo')}</span><p>{t('Demonstration data · saved on this device · no real transactions or bookings', 'Dados demonstrativos · salvos neste dispositivo · sem transações ou reservas reais')}</p></div>;
}
function Dashboard({ route }: { route: string }) {
  const { t, lang, member, state, update, notify } = useClub();
  if (!member) return <Auth />;
  const section = route.split('/')[2] || 'overview';
  const balance = wallet(state, member.id);
  const links = [
    { path: '/dashboard', label: t('Overview', 'Visão geral'), Icon: LayoutDashboard, id: 'overview' },
    { path: '/dashboard/points', label: t('My points', 'Meus pontos'), Icon: Wallet, id: 'points' },
    { path: '/dashboard/rewards', label: t('My rewards', 'Minhas recompensas'), Icon: Ticket, id: 'rewards' },
    { path: '/dashboard/wishlist', label: t('My wishlist', 'Meus favoritos'), Icon: Bookmark, id: 'wishlist' },
    { path: '/dashboard/profile', label: t('My profile', 'Meu perfil'), Icon: Settings2, id: 'profile' },
  ];
  return <div className="workspace container"><aside className="workspace-sidebar"><p className="eyebrow">{t('YOUR MEMBERSHIP', 'SEU CLUBE')}</p><div className="member-identity"><span>{member.name.split(' ').map(n => n[0]).slice(0, 2).join('')}</span><div><strong>{member.name}</strong><small>{member.salon}</small></div></div><nav aria-label={t('Member navigation', 'Navegação do profissional')}>{links.map(({ path, label, Icon, id }) => <Link key={path} to={path} className={section === id ? 'selected' : ''}><Icon size={19} />{label}</Link>)}</nav><div className="sidebar-bottom"><Link to="/experiences"><Sparkles size={18} />{t('Find an experience', 'Encontre uma experiência')}</Link><button onClick={() => { update({ ...state, sessionId: null }); go('/'); notify(t('You have signed out.', 'Você saiu da sua conta.')); }}><LogOut size={18} />{t('Sign out', 'Sair')}</button><Link to="/admin" className="team-demo-link">{t('Try the team console', 'Testar painel da equipe')}</Link></div></aside><main className="workspace-main"><PrototypeNotice />
    {section === 'overview' && <><div className="workspace-heading"><div><Eyebrow>{t('YOUR NEXT CHAPTER', 'SEU PRÓXIMO CAPÍTULO')}</Eyebrow><h1>{t('Hello,', 'Olá,')} <em>{member.name.split(' ')[0]}.</em></h1><p>{t('A little closer to your next good thing.', 'Um pouco mais perto da sua próxima conquista.')}</p></div><Link to="/experiences" className="button dark small">{t('Explore experiences', 'Explorar experiências')}</Link></div><div className="balance-grid"><div className="balance-card"><Wallet size={25} strokeWidth={1.4} /><span>{t('Available points', 'Pontos disponíveis')}</span><strong>{count(balance.available, lang)}</strong><Link to="/dashboard/points">{t('View your points history', 'Ver seu extrato')}<Plus size={16} /></Link></div><div className="stat-card"><span className="line-icon"><Clock3 size={23} /></span><span>{t('Reserved points', 'Pontos reservados')}</span><strong>{count(balance.reserved, lang)}</strong><p>{t('Held for requests awaiting approval.', 'Em solicitações aguardando aprovação.')}</p></div><div className="stat-card"><span className="line-icon"><Ticket size={23} /></span><span>{t('Points enjoyed', 'Pontos utilizados')}</span><strong>{count(balance.used, lang)}</strong><p>{t('Confirmed rewards, made yours.', 'Recompensas com resgate aprovado.')}</p></div></div><div className="dashboard-feature"><div><span className="eyebrow">HAIR BEAUTY CLUB SPOTLIGHT</span><h2>{t('Your work.', 'Seu trabalho.')}<br /><em>{t('A bigger audience.', 'Um novo público.')}</em></h2><p>{t('Your Work in Hair Trendy · 2,400 points', 'Seu trabalho na Hair Trendy · 2.400 pontos')}</p><Link to="/experience/hair-trendy" className="button dark small">{t('Discover this reward', 'Conheça a recompensa')}</Link></div><Img src={assets['hair-trendy'][0]} alt="Hair Trendy" /></div><div className="section-heading compact"><h2>{t('Recent activity', 'Atividade recente')}</h2><Link to="/dashboard/points" className="text-link">{t('View all', 'Ver tudo')}<Plus size={16} /></Link></div><PointsHistory limit={3} /></>}
    {section === 'points' && <><div className="workspace-heading"><div><Eyebrow>{t('EVERY LITTLE POSSIBILITY', 'CADA NOVA POSSIBILIDADE')}</Eyebrow><h1>{t('Your', 'Seus')} <em>{t('points.', 'pontos.')}</em></h1><p>{t('Follow your balance, reservations and manual credits.', 'Acompanhe seu saldo, reservas e créditos manuais.')}</p></div></div><div className="inline-balances"><span>{t('Available', 'Disponíveis')}<strong>{count(balance.available, lang)}</strong></span><span>{t('Reserved', 'Reservados')}<strong>{count(balance.reserved, lang)}</strong></span><span>{t('Used', 'Utilizados')}<strong>{count(balance.used, lang)}</strong></span><span>{t('Total earned', 'Total acumulado')}<strong>{count(balance.earned, lang)}</strong></span></div><div className="notice"><CircleHelp size={22} /><p>{t('Programme rules are pending. Points shown here are manually assigned for the prototype. No currency conversion or expiry rule is applied.', 'As regras do programa estão pendentes. Os pontos desta prévia são atribuídos manualmente. Nenhuma conversão de moeda ou regra de validade é aplicada.')}</p></div><PointsHistory /></>}
    {section === 'rewards' && <Rewards />}
    {section === 'wishlist' && <><div className="workspace-heading"><div><Eyebrow>{t('SAVE A LITTLE INSPIRATION', 'GUARDE UM POUCO DE INSPIRAÇÃO')}</Eyebrow><h1>{t('Your', 'Seus')} <em>{t('wishlist.', 'favoritos.')}</em></h1></div></div>{(state.saved[member.id] || []).length ? <div className="experience-grid dashboard-cards">{experiences.filter(e => (state.saved[member.id] || []).includes(e.id)).map(e => <ExperienceCard key={e.id} experience={e} />)}</div> : <Empty Icon={Bookmark} title={t('Something to look forward to.', 'Algo para esperar com alegria.')} body={t('Save the experiences you love and find them here.', 'Salve as experiências que você ama e encontre todas aqui.')} />}</>}
    {section === 'profile' && <Profile />}
    {!links.some(l => l.id === section) && <NotFound />}
  </main></div>;
}
function Empty({ Icon, title, body }: { Icon: typeof Bookmark; title: string; body: string }) {
  const { t } = useClub();
  return <div className="empty-state"><Icon size={35} strokeWidth={1.3} /><h2>{title}</h2><p>{body}</p><Link to="/experiences" className="button dark">{t('Explore experiences', 'Explorar experiências')}</Link></div>;
}
function PointsHistory({ limit }: { limit?: number }) {
  const { t, lang, state, member } = useClub();
  const rows = [
    ...state.purchases.filter(p => p.memberId === member?.id).map(p => ({ id: p.id, date: p.date, label: t('Manual purchase credit', 'Crédito manual de compra'), detail: p.reference, points: p.points, state: t('Credited', 'Creditado'), kind: 'credit' })),
    ...state.redemptions.filter(r => r.memberId === member?.id).map(r => ({ id: r.id, date: r.date, label: experiences.find(e => e.id === r.rewardId)?.eyebrow[lang] || r.rewardId, detail: statusLabel(r.status, t), points: ['pending', 'approved'].includes(r.status) ? -r.cost : 0, state: statusLabel(r.status, t), kind: r.status })),
  ].sort((a, b) => b.date.localeCompare(a.date));
  if (!rows.length) return <div className="empty-state small-empty"><Wallet size={28} /><h2>{t('A fresh start.', 'Um novo começo.')}</h2><p>{t('Your points activity will appear here after your first manual credit.', 'Sua movimentação aparecerá aqui após o primeiro crédito manual.')}</p><Link to="/admin" className="text-link">{t('Try a manual credit in the team console', 'Teste um crédito no painel da equipe')}<Plus size={16} /></Link></div>;
  return <div className="table-scroll"><table><thead><tr><th>{t('Activity', 'Atividade')}</th><th>{t('Date', 'Data')}</th><th>{t('Status', 'Status')}</th><th className="number">{t('Points', 'Pontos')}</th></tr></thead><tbody>{rows.slice(0, limit || rows.length).map(row => <tr key={row.id}><td><strong>{row.label}</strong><small>{row.detail}</small></td><td>{dateLabel(row.date, lang)}</td><td><span className={`status ${row.kind}`}>{row.state}</span></td><td className={`number ${row.points > 0 ? 'positive' : ''}`}>{row.points > 0 ? '+' : ''}{count(row.points, lang)}</td></tr>)}</tbody></table></div>;
}
function Rewards() {
  const { t, lang, state, update, member, notify } = useClub();
  const requests = state.redemptions.filter(r => r.memberId === member?.id).sort((a, b) => b.date.localeCompare(a.date));
  return <><div className="workspace-heading"><div><Eyebrow>{t('SOMETHING TO LOOK FORWARD TO', 'ALGO ESPECIAL PARA VOCÊ')}</Eyebrow><h1>{t('Your', 'Suas')} <em>{t('rewards.', 'recompensas.')}</em></h1><p>{t('Your requests, from first thought to final approval.', 'Suas solicitações, da escolha até a aprovação.')}</p></div></div>{!requests.length ? <Empty Icon={Ticket} title={t('Your next good thing is waiting.', 'Sua próxima conquista espera por você.')} body={t('Explore the collection and try the Hair Trendy request flow.', 'Explore a coleção e teste a solicitação de resgate Hair Trendy.')} /> : <div className="request-list">{requests.map(r => { const exp = experiences.find(e => e.id === r.rewardId)!; return <article className="request-card" key={r.id}><Img src={exp.cover} alt={exp.eyebrow[lang]} /><div><span className={`status ${r.status}`}>{statusLabel(r.status, t)}</span><h2>{exp.eyebrow[lang]}</h2><p>{count(r.cost, lang)} {t('points', 'pontos')} · {dateLabel(r.date, lang)}</p><p className="muted">{r.status === 'pending' ? t('Your points are reserved for review.', 'Seus pontos estão reservados para análise.') : r.status === 'approved' ? t('Demo redemption approved. No real booking has been made.', 'Resgate demonstrativo aprovado. Nenhuma reserva real foi feita.') : t('Your points and place have been released.', 'Seus pontos e sua vaga foram liberados.')}</p>{r.status === 'pending' && <button className="text-link" onClick={() => { update(transitionRedemption(state, r.id, 'cancelled')); notify(t('Request cancelled. Points and place released.', 'Solicitação cancelada. Pontos e vaga liberados.')); }}>{t('Cancel request', 'Cancelar solicitação')}<X size={15} /></button>}</div></article>; })}</div>}</>;
}
function Profile() {
  const { t, lang, member, state, update, notify } = useClub();
  if (!member) return null;
  function save(e: FormEvent<HTMLFormElement>) { e.preventDefault(); const data = new FormData(e.currentTarget); update({ ...state, members: state.members.map(m => m.id === member!.id ? { ...m, name: String(data.get('name')).trim(), salon: String(data.get('salon')).trim(), city: String(data.get('city')).trim(), country: String(data.get('country')) } : m) }); notify(t('Profile updated.', 'Perfil atualizado.')); }
  return <><div className="workspace-heading"><div><Eyebrow>{t('THE PERSON BEHIND THE WORK', 'A PESSOA POR TRÁS DO TRABALHO')}</Eyebrow><h1>{t('Your', 'Seu')} <em>{t('profile.', 'perfil.')}</em></h1></div></div><form className="profile-form" onSubmit={save}><div className="form-grid"><label>{t('Full name', 'Nome completo')}<input name="name" defaultValue={member.name} required maxLength={80} /></label><label>{t('Email address', 'E-mail')}<input value={member.email} readOnly /><small>{t('Profile identifier in this prototype.', 'Identificador do perfil neste protótipo.')}</small></label></div><label>{t('Salon / professional name', 'Salão / nome profissional')}<input name="salon" defaultValue={member.salon} required maxLength={100} /></label><div className="form-grid"><label>{t('Country', 'País')}<div className="select-wrap"><select name="country" defaultValue={member.country}>{countries.map(c => <option value={c} key={c}>{countryLabels[c][lang]}</option>)}<option value="Other">{t('Other country', 'Outro país')}</option></select><ChevronDown size={16} /></div></label><label>{t('City', 'Cidade')}<input name="city" defaultValue={member.city} required maxLength={80} /></label></div><p className="muted">{t('Your points belong to you individually, even when you work as part of a salon team.', 'Seus pontos pertencem a você individualmente, mesmo que faça parte da equipe de um salão.')}</p><button className="button dark">{t('Save my profile', 'Salvar meu perfil')}</button></form></>;
}
function Admin() {
  const { t, lang, state, update, notify } = useClub();
  const [tab, setTab] = useState('requests');
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const pending = state.redemptions.filter(r => r.status === 'pending').length;
  function credit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError(''); const data = new FormData(e.currentTarget);
    try { update(addPurchase(state, { id: uid(), memberId: String(data.get('member')), reference: String(data.get('reference')), amount: Number(data.get('amount')), currency: String(data.get('currency')), points: Number(data.get('points')), date: today() })); e.currentTarget.reset(); notify(t('Purchase recorded and manual points credited.', 'Compra registrada e pontos manuais creditados.')); }
    catch (err) { setError(err instanceof Error && err.message === 'reference' ? t('This purchase reference already exists. Use a unique reference.', 'Esta referência de compra já existe. Use uma referência única.') : t('Check the fields. Points must be a positive whole number.', 'Verifique os campos. Os pontos devem ser um número inteiro positivo.')); }
  }
  return <main className="container admin-section"><PrototypeNotice /><div className="workspace-heading"><div><Eyebrow>GRACE PRO · {t('TEAM CONSOLE', 'PAINEL DA EQUIPE')}</Eyebrow><h1>{t('Behind the', 'Nos bastidores do')} <em>{t('club.', 'clube.')}</em></h1><p>{t('Explore manual purchase credits and reward approvals.', 'Explore lançamentos manuais e aprovações de recompensas.')}</p></div><Link to="/dashboard" className="button outline small">{t('Open member area', 'Abrir área do profissional')}</Link></div><div className="admin-stats"><div><Users size={22} /><strong>{state.members.length}</strong><span>{t('preview profiles', 'perfis de teste')}</span></div><div><Clock3 size={22} /><strong>{pending}</strong><span>{t('requests to review', 'solicitações para analisar')}</span></div><div><Ticket size={22} /><strong>{placesLeft(state, 'hair-trendy', 3)} / 3</strong><span>{t('Hair Trendy places left', 'vagas Hair Trendy restantes')}</span></div></div><div className="demo-notice"><ShieldCheck size={21} /><p>{t('Open demonstration console. It only changes data in this browser. Real staff authentication and server permissions are outside this prototype.', 'Painel de demonstração aberto. Ele altera apenas dados deste navegador. Autenticação real da equipe e permissões no servidor não fazem parte deste protótipo.')}</p></div><div className="filter-tabs admin-tabs" role="group" aria-label={t('Team console sections', 'Seções do painel')}>
    {[['requests', t('Reward requests', 'Solicitações de resgate')], ['purchase', t('Record a purchase', 'Registrar compra')], ['members', t('Members', 'Profissionais')]].map(([id, label]) => <button key={id} aria-pressed={tab === id} onClick={() => { setTab(id); setError(''); }} className={tab === id ? 'selected' : ''}>{label}{id === 'requests' && pending > 0 && <span className="tab-count">{pending}</span>}</button>)}</div>
    {tab === 'requests' && <><div className="admin-list-heading"><h2>{t('Reward requests', 'Solicitações de resgate')}</h2><div className="select-wrap"><select aria-label={t('Filter request status', 'Filtrar status')} value={filter} onChange={e => setFilter(e.target.value)}><option value="all">{t('All statuses', 'Todos os status')}</option>{(['pending', 'approved', 'rejected', 'cancelled'] as const).map(s => <option key={s} value={s}>{statusLabel(s, t)}</option>)}</select><ChevronDown size={16} /></div></div>{state.redemptions.filter(r => filter === 'all' || r.status === filter).length ? <div className="table-scroll"><table><thead><tr><th>{t('Professional', 'Profissional')}</th><th>{t('Reward', 'Recompensa')}</th><th>{t('Points', 'Pontos')}</th><th>{t('Status', 'Status')}</th><th>{t('Review', 'Análise')}</th></tr></thead><tbody>{state.redemptions.filter(r => filter === 'all' || r.status === filter).slice().reverse().map(r => <tr key={r.id}><td><strong>{state.members.find(m => m.id === r.memberId)?.name}</strong><small>{dateLabel(r.date, lang)}</small></td><td>{experiences.find(experience => experience.id === r.rewardId)?.eyebrow[lang] || r.rewardId}</td><td>{count(r.cost, lang)}</td><td><span className={`status ${r.status}`}>{statusLabel(r.status, t)}</span></td><td>{r.status === 'pending' ? <div className="review-actions"><button className="button dark small" onClick={() => { update(transitionRedemption(state, r.id, 'approved')); notify(t('Demo request approved. Reserved points are now used.', 'Solicitação demo aprovada. Os pontos reservados foram utilizados.')); }}><Check size={15} />{t('Approve', 'Aprovar')}</button><button className="button outline small" onClick={() => { update(transitionRedemption(state, r.id, 'rejected')); notify(t('Request declined. Points and place released.', 'Solicitação recusada. Pontos e vaga liberados.')); }}>{t('Decline', 'Recusar')}</button></div> : '—'}</td></tr>)}</tbody></table></div> : <div className="empty-state small-empty"><CheckCircle2 size={32} /><h2>{t('All clear for now.', 'Tudo em dia por aqui.')}</h2><p>{t('No requests match this view. Try a Hair Trendy request from the member area.', 'Nenhuma solicitação nesta visualização. Teste uma solicitação Hair Trendy na área do profissional.')}</p><Link to="/experience/hair-trendy" className="button outline">{t('Explore the reward', 'Explorar recompensa')}</Link></div>}</>}
    {tab === 'purchase' && <div className="admin-purchase-grid"><form onSubmit={credit}><h2>{t('Record a purchase', 'Registrar uma compra')}</h2><p>{t('Assign points manually while programme rules are being defined.', 'Atribua pontos manualmente enquanto as regras são definidas.')}</p><label>{t('Professional', 'Profissional')}<div className="select-wrap"><select name="member" defaultValue={state.sessionId || demoMemberId} required>{state.members.map(m => <option key={m.id} value={m.id}>{m.name} · {m.email}</option>)}</select><ChevronDown size={16} /></div></label><label>{t('Unique purchase reference', 'Referência única da compra')}<input name="reference" required maxLength={100} placeholder="GP-2026-003" /></label><div className="form-grid"><label>{t('Purchase total', 'Valor da compra')}<input name="amount" type="number" min="0.01" step="0.01" required placeholder="0.00" /></label><label>{t('Currency', 'Moeda')}<div className="select-wrap"><select name="currency"><option>EUR</option><option>PLN</option><option>CZK</option><option>GBP</option><option>BRL</option></select><ChevronDown size={16} /></div></label></div><label>{t('Points to credit (manual)', 'Pontos a creditar (manual)')}<input name="points" type="number" min="1" max="10000000" step="1" required placeholder="250" /><small>{t('No automatic amount-to-points calculation is applied.', 'Nenhuma conversão automática do valor em pontos é aplicada.')}</small></label>{error && <p role="alert" className="form-error">{error}</p>}<button className="button dark" type="submit"><Plus size={17} />{t('Record & credit points', 'Registrar e creditar pontos')}</button></form><div className="admin-side-note"><Wallet size={35} strokeWidth={1.3} /><h3>{t('Every point has a record.', 'Cada ponto tem um registro.')}</h3><p>{t('Each purchase keeps its reference, original amount, currency and manually assigned points. New credits appear immediately in the professional’s points history.', 'Cada compra mantém sua referência, valor original, moeda e pontos atribuídos. Novos créditos aparecem imediatamente no extrato do profissional.')}</p><div className="notice"><Clock3 size={20} /><p>{t('Conversion, eligibility, expiry and release rules remain pending.', 'Conversão, elegibilidade, validade e liberação continuam pendentes.')}</p></div></div></div>}
    {tab === 'members' && <div className="table-scroll"><table><thead><tr><th>{t('Professional', 'Profissional')}</th><th>{t('Salon', 'Salão')}</th><th>{t('Market', 'Mercado')}</th><th className="number">{t('Available points', 'Pontos disponíveis')}</th></tr></thead><tbody>{state.members.map(m => <tr key={m.id}><td><strong>{m.name}</strong><small>{m.email}</small></td><td>{m.salon}</td><td>{countryLabels[m.country]?.[lang] || m.country}<small>{m.city}</small></td><td className="number">{count(wallet(state, m.id).available, lang)}</td></tr>)}</tbody></table></div>}
  </main>;
}
function Information({ privacy = false }: { privacy?: boolean }) {
  const { t, notify, update } = useClub();
  const [reset, setReset] = useState(false);
  return <section className="container information-page"><Eyebrow>{t('ABOUT THIS PREVIEW', 'SOBRE ESTA PRÉVIA')}</Eyebrow><h1>{privacy ? t('Your privacy.', 'Sua privacidade.') : t('A first look at your club.', 'Uma primeira visita ao seu clube.')}</h1><p className="large-copy">{t('A navigable prototype for exploring the Hair Beauty Club experience.', 'Um protótipo navegável para explorar a experiência Hair Beauty Club.')}</p><h2>{t('What works in this preview', 'O que funciona nesta prévia')}</h2><p>{t('Explore the website in English and Portuguese, browse experiences and all supplied galleries, create an individual preview profile, save a wishlist, record manual purchases and test reward requests and team approvals.', 'Explore o site em inglês e português, navegue pelas experiências e galerias, crie um perfil individual de teste, salve favoritos, registre compras manuais e teste solicitações de resgate e aprovações da equipe.')}</p><h2>{t('Where your information stays', 'Onde suas informações ficam')}</h2><p>{t('Profile details, purchases, points, wishlist and requests are stored in this browser’s local storage. They are not sent to Grace Pro or a server. Use fictitious details for testing. Anyone with access to this browser can open the demonstration console. There is no real authentication or password in this prototype.', 'Perfis, compras, pontos, favoritos e solicitações são armazenados localmente neste navegador. Eles não são enviados à Grace Pro nem a um servidor. Use dados fictícios nos testes. Qualquer pessoa com acesso a este navegador pode abrir o painel demonstrativo. Não há autenticação real nem senha neste protótipo.')}</p><h2>{t('What is still being defined', 'O que continua em definição')}</h2><p>{t('Point conversion and expiry, eligible purchases, experience dates and availability, and most reward prices remain pending. Hair Trendy is set at 2,400 points and three places for the first release. No real booking, purchase, publication or notification is created here.', 'Conversão e validade de pontos, compras elegíveis, datas e disponibilidade de experiências e a maioria dos preços continuam pendentes. Hair Trendy está definido em 2.400 pontos e três vagas na primeira edição. Nenhuma reserva, compra, publicação ou notificação real é criada aqui.')}</p><button className="button outline" onClick={() => setReset(true)}>{t('Reset prototype data on this device', 'Redefinir dados do protótipo neste dispositivo')}</button>{reset && <Modal title={t('Start fresh?', 'Começar de novo?')} onClose={() => setReset(false)}><p>{t('This clears preview profiles, purchases, wishlists and requests from this browser and restores the demo account.', 'Isso remove os perfis de teste, compras, favoritos e solicitações deste navegador e restaura a conta demo.')}</p><div className="button-row"><button className="button dark" onClick={() => { update(makeInitialState()); setReset(false); notify(t('Prototype data reset.', 'Dados do protótipo redefinidos.')); }}>{t('Reset preview', 'Redefinir prévia')}</button><button className="button outline" onClick={() => setReset(false)}>{t('Cancel', 'Cancelar')}</button></div></Modal>}</section>;
}
function NotFound() { const { t } = useClub(); return <section className="container empty-state"><Sparkles size={35} /><h1>{t('A different direction?', 'Um novo caminho?')}</h1><p>{t('We couldn’t find this page. Your next experience is still waiting.', 'Não encontramos esta página. Sua próxima experiência ainda espera por você.')}</p><Link to="/" className="button dark">{t('Back to the club', 'Voltar ao clube')}</Link></section>; }

export default function App() {
  const { route, mode } = useRoute();
  const [state, setState] = useState<ClubState>(readState);
  const [lang, setLang] = useState<Language>(() => { try { return localStorage.getItem('hbc-language') === 'pt' ? 'pt' : 'en'; } catch { return 'en'; } });
  const [toast, setToast] = useState('');
  const [storageError, setStorageError] = useState(false);
  const t: Translator = (en, pt) => lang === 'en' ? en : pt;
  const member = state.members.find(m => m.id === state.sessionId);
  function update(next: ClubState) { setState(next); try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); setStorageError(false); } catch { setStorageError(true); } }
  useEffect(() => { document.documentElement.lang = lang === 'en' ? 'en' : 'pt-BR'; try { localStorage.setItem('hbc-language', lang); } catch { /* Language still switches in memory. */ } }, [lang]);
  useEffect(() => { if (!toast) return; const timeout = window.setTimeout(() => setToast(''), 5000); return () => window.clearTimeout(timeout); }, [toast]);
  const path = routePath(route);
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [path]);
  useEffect(() => {
    const title = path.startsWith('/experience/') ? experiences.find(experience => experience.id === path.split('/')[2])?.eyebrow[lang]
      : ({ '/': t('About Us', 'Sobre nós'), '/experiences': t('Experiences', 'Experiências'), '/benefits': t('Member benefits', 'Benefícios'), '/about': t('About the club', 'Sobre o clube'), '/join': t('Become a member', 'Faça parte'), '/login': t('Member sign in', 'Acesso do profissional'), '/admin': t('Grace Pro team console', 'Painel da equipe Grace Pro') } as Record<string, string>)[path];
    document.title = (title || t('Your club', 'Seu clube')) + ' | Hair Beauty Club';
  }, [path, lang]);
  useEffect(() => {
    if (route.includes('#team')) {
      const frame = requestAnimationFrame(() => document.getElementById('team')?.scrollIntoView());
      return () => cancelAnimationFrame(frame);
    }
  }, [route]);
  let page: ReactNode;
  if (path === '/') page = <Home />;
  else if (path === '/experiences') page = <Catalogue route={route} />;
  else if (path.startsWith('/experience/')) page = <ExperienceDetail key={path} id={path.split('/')[2]} />;
  else if (path === '/benefits') page = <Benefits />;
  else if (path === '/about') page = <About />;
  else if (path === '/join' || path === '/login') page = <Auth key={path} join={path === '/join'} />;
  else if (path.startsWith('/dashboard')) page = <Dashboard route={path} />;
  else if (path === '/admin') page = <Admin />;
  else if (path === '/privacy' || path === '/prototype') page = <Information privacy={path === '/privacy'} />;
  else page = <NotFound />;
  return <ClubContext.Provider value={{ lang, t, state, update, member, notify: setToast }}><a href="#main-content" className="skip-link" onClick={e => { e.preventDefault(); document.getElementById('main-content')?.focus(); }}>{t('Skip to content', 'Pular para o conteúdo')}</a><Header route={path} lang={lang} setLang={setLang} /><div id="main-content" className="route-content" key={path} data-transition={mode} tabIndex={-1}>{page}</div><Footer />{toast && <div className="toast" role="status"><CheckCircle2 size={20} /><span>{toast}</span><button onClick={() => setToast('')} aria-label={t('Dismiss message', 'Fechar mensagem')}><X size={17} /></button></div>}{storageError && <div className="storage-warning" role="alert">{t('Browser storage is unavailable. Changes will last for this session only.', 'O armazenamento do navegador está indisponível. As alterações durarão apenas nesta sessão.')}</div>}</ClubContext.Provider>;
}
