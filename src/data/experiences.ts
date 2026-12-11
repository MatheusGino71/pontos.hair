import assets from './assets.json';
import { clubCopy } from './club-copy';

export type Language = 'en' | 'pt';
export type Bilingual = { en: string; pt: string };
export type Category = 'education' | 'lifestyle' | 'spotlight';
export interface Experience {
  id: string;
  title: Bilingual;
  location: string;
  country: string;
  category: Category;
  eyebrow: Bilingual;
  description: Bilingual;
  included: Bilingual[];
  date?: Bilingual;
  images: string[];
  cover: string;
  points?: number;
  capacity?: number;
  artwork?: boolean;
  mentor?: { name: string; focus: Bilingual };
}
export const countries = ['Poland', 'Czechia', 'Slovakia', 'Lithuania', 'Latvia', 'Estonia'];
export const countryLabels: Record<string, Bilingual> = {
  Poland: { en: 'Poland', pt: 'Polônia' }, Czechia: { en: 'Czechia', pt: 'Tchéquia' },
  Slovakia: { en: 'Slovakia', pt: 'Eslováquia' }, Lithuania: { en: 'Lithuania', pt: 'Lituânia' },
  Latvia: { en: 'Latvia', pt: 'Letônia' }, Estonia: { en: 'Estonia', pt: 'Estônia' },
  Spain: { en: 'Spain', pt: 'Espanha' }, Italy: { en: 'Italy', pt: 'Itália' },
  'United Kingdom': { en: 'United Kingdom', pt: 'Reino Unido' }, Brazil: { en: 'Brazil', pt: 'Brasil' },
};
export const categoryLabels: Record<Category, Bilingual> = {
  education: { en: 'Education & Mentoring', pt: 'Educação e mentoria' },
  lifestyle: { en: 'Life beyond the salon', pt: 'Além do salão' },
  spotlight: { en: 'Content & visibility', pt: 'Conteúdo e visibilidade' },
};
export const experiences: Experience[] = [
  {
    id: 'yulia', title: { en: 'Colour mentoring with Yulia Litvinova', pt: 'Mentoria de coloração com Yulia Litvinova' },
    mentor: { name: 'Yulia Litvinova', focus: { en: 'Colour & technique', pt: 'Coloração e técnica' } },
    eyebrow: { en: 'Colour Mentoring with Yulia Litvinova', pt: 'Mentoria de coloração com Yulia Litvinova' },
    location: 'Poland', country: 'Poland', category: 'education',
    date: { en: 'To be decided', pt: 'A definir' },
    description: { en: 'Join Yulia Litvinova, an accomplished colourist and hairdresser, for a mentoring session. Drawing on years of teaching and leading workshops, Yulia shares her approach to colour and the techniques she created that went viral.', pt: 'Participe de uma sessão de mentoria com Yulia Litvinova, uma experiente colorista e cabeleireira. Com anos de ensino e condução de workshops, Yulia compartilha sua abordagem de coloração e as técnicas que criou e que viralizaram.' },
    included: [{ en: 'Colour mentoring with Yulia Litvinova', pt: 'Mentoria de coloração com Yulia Litvinova' }, { en: 'Her approach to colour and the techniques she created that went viral', pt: 'Sua abordagem de coloração e as técnicas que criou e que viralizaram' }],
    images: ['/images/yuliaimg.webp', '/images/resgate1.webp'], cover: '/images/yuliaimg.webp', points: 10000,
  },
  {
    id: 'jose', title: { en: 'Build your personal brand through a hair collection', pt: 'Construa sua marca pessoal por meio de uma coleção de cabelos' },
    mentor: { name: 'José Almendral', focus: { en: 'Creative identity & personal brand', pt: 'Identidade criativa e marca pessoal' } },
    eyebrow: { en: 'Build Your Personal Brand Through a Hair Collection · José Almendral', pt: 'Construa sua marca pessoal com uma coleção · José Almendral' },
    location: 'Poland', country: 'Poland', category: 'education',
    date: { en: 'To be decided', pt: 'A definir' },
    description: { en: 'Learn how to create a hair collection that expresses your creative identity. José Almendral will guide you from the initial concept to presenting your work in a way that reflects who you are as a hair professional.', pt: 'Aprenda a criar uma coleção de cabelos que expresse sua identidade criativa. José Almendral vai guiar você do conceito inicial à apresentação do seu trabalho de uma forma que reflita quem você é como profissional da beleza.' },
    included: [{ en: 'Led by José Almendral, co-founder of @xpresioncreativos, winner of eight AIPP Awards, three Fígaro Awards and ‘Best International of the Year’ at the International Hairdressing Awards.', pt: 'Conduzido por José Almendral, cofundador da @xpresioncreativos, vencedor de oito AIPP Awards, três Fígaro Awards e do prêmio ‘Best International of the Year’ no International Hairdressing Awards.' }],
    images: ['/images/jose.webp'], cover: '/images/jose.webp', points: 10000,
  },
  {
    id: 'dieslley', title: { en: 'Two days. A whole new perspective.', pt: 'Dois dias. Uma nova perspectiva.' },
    eyebrow: { en: 'Masterclass with Dieslley Braz', pt: 'Masterclass com Dieslley Braz' },
    location: 'Barcelona, Spain', country: 'Spain', category: 'education',
    description: { en: 'Take your craft somewhere new. Spend two days learning with Dieslley Braz in Barcelona, exploring techniques and bringing fresh inspiration back to your salon.', pt: 'Leve sua técnica a um novo destino. Aprenda por dois dias com Dieslley Braz em Barcelona e volte ao salão com novas técnicas e inspiração.' },
    included: [{ en: 'Two-day masterclass', pt: 'Masterclass de dois dias' }, { en: 'Flights and accommodation included in the package', pt: 'Voos e hospedagem incluídos no pacote' }],
    images: ['/images/dieslley-cover.webp', ...assets.dieslley], cover: '/images/dieslley-cover.webp',
  },
  {
    id: 'marcos', title: { en: 'A day on the inside.', pt: 'Um dia nos bastidores.' },
    eyebrow: { en: 'A Day at The Six with Marcos Veríssimo', pt: 'Um dia no The Six com Marcos Veríssimo' },
    location: 'London, United Kingdom', country: 'United Kingdom', category: 'education',
    description: { en: 'Join Marcos Veríssimo for business mentoring at The Six in London and spend a day seeing how the salon and its team work first-hand.', pt: 'Participe de uma mentoria de negócios com Marcos Veríssimo no The Six, em Londres, e passe um dia acompanhando de perto o trabalho do salão e de sua equipe.' },
    included: [{ en: 'Business mentoring with Marcos Veríssimo', pt: 'Mentoria de negócios com Marcos Veríssimo' }, { en: 'A day inside a working London salon', pt: 'Um dia dentro de um salão em Londres' }],
    images: assets.marcos, cover: assets.marcos[0], artwork: true,
  },
  {
    id: 'candlelight', title: { en: 'An evening in a different light.', pt: 'Uma noite sob uma nova luz.' },
    eyebrow: { en: 'Candlelight in Warsaw', pt: 'Candlelight em Varsóvia' },
    location: 'Warsaw, Poland', country: 'Poland', category: 'lifestyle',
    description: { en: 'Hear classical favourites, film scores and tributes to iconic artists performed live by candlelight. Choose the programme that suits you and settle in for an intimate evening of music in Warsaw.', pt: 'Ouça clássicos, trilhas de cinema e tributos a grandes artistas ao vivo à luz de velas. Escolha sua programação e aproveite uma noite intimista de música em Varsóvia.' },
    included: [{ en: 'A live music experience by candlelight', pt: 'Uma experiência de música ao vivo à luz de velas' }, { en: 'Programme and dates to be confirmed', pt: 'Programação e datas a confirmar' }],
    images: ['/images/candlelight-landscape.webp', ...assets.candlelight], cover: '/images/candlelight-landscape.webp',
  },
  {
    id: 'durim', title: { en: 'New techniques. Milan energy.', pt: 'Novas técnicas. A energia de Milão.' },
    eyebrow: { en: 'Two-Day Masterclass with Durim in Milan', pt: 'Masterclass de dois dias com Durim em Milão' },
    location: 'Milan, Italy', country: 'Italy', category: 'education',
    description: { en: 'Spend two days learning with Durim in Milan and take new techniques back to your salon. Your reward includes admission to both days, flights and accommodation.', pt: 'Aprenda por dois dias com Durim em Milão e leve novas técnicas para seu salão. A recompensa inclui acesso aos dois dias, voos e hospedagem.' },
    included: [{ en: 'Admission to both masterclass days', pt: 'Acesso aos dois dias de masterclass' }, { en: 'Flights and accommodation included in the package', pt: 'Voos e hospedagem incluídos no pacote' }],
    images: assets.durim, cover: assets.durim[0],
  },
  {
    id: 'hair-trendy', title: { en: 'Your work deserves the spotlight.', pt: 'Seu trabalho merece destaque.' },
    eyebrow: { en: 'Your Work in Hair Trendy', pt: 'Seu trabalho na Hair Trendy' },
    location: 'Poland', country: 'Poland', category: 'spotlight',
    description: clubCopy.hairTrendy,
    included: [{ en: 'Sponsored website feature with a photo gallery', pt: 'Publicação patrocinada no site com galeria de fotos' }, { en: 'Professional credits and a shareable link', pt: 'Créditos profissionais e um link para compartilhar' }],
    images: ['/images/hair-trendy-cover.webp', ...assets['hair-trendy']], cover: '/images/hair-trendy-cover.webp', points: 2400, capacity: 3,
  },
  {
    id: 'content', title: { en: 'Your salon. Beautifully captured.', pt: 'Seu salão. Em sua melhor imagem.' },
    eyebrow: { en: 'Photography & content day', pt: 'Dia de fotografia e conteúdo' },
    location: 'Location to be confirmed', country: 'TBC', category: 'spotlight',
    description: { en: 'Give your salon’s story a visual voice. A day of photography and filming to create professional content for your social channels.', pt: 'Dê uma voz visual à história do seu salão. Um dia de fotografia e filmagem para criar conteúdo profissional para suas redes sociais.' },
    included: [{ en: 'A day of photography and filming', pt: 'Um dia de fotografia e filmagem' }, { en: 'Content for your salon’s social channels', pt: 'Conteúdo para as redes sociais do seu salão' }],
    images: ['/images/content-cover.webp', ...assets.content], cover: '/images/content-cover.webp',
  },
  {
    id: 'theatre', title: { en: 'Make room for a little culture.', pt: 'Abra espaço para a cultura.' },
    eyebrow: { en: 'Slovak Theatre', pt: 'Teatro na Eslováquia' },
    location: 'Slovakia', country: 'Slovakia', category: 'lifestyle',
    description: { en: 'Leave the everyday behind for an evening at the theatre. This local experience is being curated for Hair Beauty Club members. Programme and booking details will follow.', pt: 'Saia da rotina para uma noite no teatro. Esta experiência local está sendo preparada para os membros do Hair Beauty Club. Programação e reservas serão divulgadas em breve.' },
    included: [{ en: 'A local cultural experience', pt: 'Uma experiência cultural local' }, { en: 'Programme and venue to be confirmed', pt: 'Programação e local a confirmar' }],
    images: assets.theatre, cover: assets.theatre[0],
  },
  {
    id: 'scent', title: { en: 'Something uniquely you.', pt: 'Algo que é só seu.' },
    eyebrow: { en: 'Your Own Scent', pt: 'Sua própria fragrância' },
    location: 'Location to be confirmed', country: 'TBC', category: 'lifestyle',
    description: { en: 'A creative experience to explore beyond the salon. Your Own Scent is part of our upcoming local selection; the full format, location and inclusions are being confirmed.', pt: 'Uma experiência criativa para explorar além do salão. Your Own Scent faz parte da nossa seleção local em preparação; formato, local e itens incluídos estão sendo confirmados.' },
    included: [{ en: 'Part of the upcoming local experience selection', pt: 'Parte da seleção de experiências locais em preparação' }, { en: 'Full details to be announced', pt: 'Detalhes completos em breve' }],
    images: assets.scent, cover: assets.scent[0],
  },
  {
    id: 'hair-lab', title: { en: 'A day with Brazil’s leading hair artists.', pt: 'Um dia com grandes nomes da beleza brasileira.' },
    eyebrow: { en: 'HAIR.LAB VIP in São Paulo', pt: 'HAIR.LAB VIP em São Paulo' },
    location: 'São Paulo, Brazil', country: 'Brazil', category: 'education',
    description: { en: 'Get VIP access to HAIR.LAB and spend a day learning from leading Brazilian hairstylists, including Romeu Felipe, Washington Nunes and Danilo Herbert.', pt: 'Tenha acesso VIP ao HAIR.LAB e passe um dia aprendendo com grandes cabeleireiros brasileiros, incluindo Romeu Felipe, Washington Nunes e Danilo Herbert.' },
    included: [{ en: 'VIP access to HAIR.LAB in São Paulo', pt: 'Acesso VIP ao HAIR.LAB em São Paulo' }, { en: 'A day learning from leading Brazilian hairstylists', pt: 'Um dia de aprendizado com grandes cabeleireiros brasileiros' }],
    images: ['/images/hair-lab-cover.webp'], cover: '/images/hair-lab-cover.webp',
  },
];

export const featuredMentors = experiences.filter(experience => experience.mentor);
export const featuredExperiences = ['hair-lab', 'marcos', 'candlelight', 'durim']
  .map(id => experiences.find(experience => experience.id === id)!);
export { assets };
