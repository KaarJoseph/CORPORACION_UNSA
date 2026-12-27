export const correo = 'corp.unsa@gmail.com';
export const redes = [
  ['Facebook', 'https://www.facebook.com/unsa.ec'],
  ['Instagram', 'https://www.instagram.com/unsa_org/'],
  ['YouTube', 'https://www.youtube.com/@corporacionunsa7895'],
];
// vista: [ruta en español, ruta en inglés, nombre en español, nombre en inglés, ¿en el menú?]
export const paginas = {
  Inicio: ['', 'en', 'Inicio', 'Home', true],
  Nosotros: ['quienes-somos', 'en/about', 'Quiénes somos', 'About us', true],
  Trabajo: ['que-hacemos', 'en/our-work', 'Qué hacemos', 'Our work', true],
  Emprendimientos: ['emprendimientos', 'en/enterprises', 'Emprendimientos', 'Enterprises', true],
  Transparencia: ['transparencia', 'en/transparency', 'Transparencia', 'Transparency', true],
  Galeria: ['galeria', 'en/gallery', 'Galería', 'Gallery', true],
  Noticias: ['noticias', 'en/news', 'Noticias', 'News', true],
  Contacto: ['contacto', 'en/contact', 'Contacto', 'Contact', true],
  Kevin: ['kevin', 'en/kevin', 'Kevin Unkuch Saant', 'Kevin Unkuch Saant'],
  Donar: ['donar', 'en/donate', 'Donar', 'Donate'],
  Comprobante: ['donar/comprobante', 'en/donate/receipt', 'Tu donación', 'Your gift'],
  Privacidad: ['privacidad', 'en/privacy', 'Privacidad', 'Privacy'],
  NoExiste: ['404', 'en/404', 'Página no encontrada', 'Page not found'],
};
export const ruta = (vista, l) => { const r = paginas[vista][l === 'en' ? 1 : 0]; return r ? `/${r}/` : '/'; };

// Áreas y subáreas según el documento institucional «1. UNSA.docx».
export const areas = [
  { id: 'cultura', icono: 'tambor', amplia: 'anfitriones', es: 'Cultura', en: 'Culture', foto: 'abuelo', pos: '62% 20%',
    textoEs: 'Investigamos y documentamos los conocimientos tradicionales, y fomentamos un cine hecho desde la mirada amazónica.', textoEn: 'We research and document traditional knowledge, and foster cinema made from an Amazonian point of view.',
    subEs: 'Saberes ancestrales, literatura, música, danza, teatro y cine', subEn: 'Ancestral knowledge, literature, music, dance, theatre and film' },
  { id: 'talento', icono: 'libro', amplia: 'academico', es: 'Talento humano', en: 'Education and talent', foto: 'academico', pos: '48% 40%',
    textoEs: 'Abrimos caminos de cooperación para la formación académica, científica y técnica de jóvenes de pueblos y nacionalidades.', textoEn: 'We open paths of cooperation for the academic, scientific and technical training of young Indigenous people.',
    subEs: 'Capacitación, intercambios, pasantías y becas', subEn: 'Training, exchanges, internships and scholarships' },
  { id: 'emprendimiento', icono: 'telar', amplia: 'manos', es: 'Emprendimiento', en: 'Enterprise', foto: 'manos', pos: '45% 50%',
    textoEs: 'Promovemos emprendimientos éticos, con valor agregado, que afirman el conocimiento tradicional y el talento local.', textoEn: 'We promote ethical, value-added enterprises that build on traditional knowledge and local talent.',
    subEs: 'Artesanía, turismo, agroecología, piscicultura, pecuaria y tecnología', subEn: 'Crafts, tourism, agroecology, fish farming, livestock and technology' },
  { id: 'biodiversidad', icono: 'hoja', amplia: 'huerta', es: 'Biodiversidad', en: 'Biodiversity', foto: 'valle', pos: '45% 50%',
    textoEs: 'Investigamos, conservamos y recuperamos la biodiversidad nativa mediante alianzas públicas y privadas.', textoEn: 'We research, conserve and restore native biodiversity through public and private partnerships.',
    subEs: 'Investigación, conservación, recuperación, uso sostenible y educación ambiental', subEn: 'Research, conservation, restoration, sustainable use and environmental education' },
];
export const ejecutados = [
  { es: 'Restaurante típico Yawi', en: 'Yawi traditional restaurant', de: 'ECORAE', monto: 12000 },
  { es: 'Museo de Arte y Cultura Shuar', en: 'Museum of Shuar Art and Culture', de: 'Consejo Provincial de Morona Santiago', monto: 9200 },
  { es: 'Auditorio Arutam, para investigar y enseñar arte y cultura shuar', en: 'Arutam Auditorium, for researching and teaching Shuar art and culture', de: 'Ministerio de Cultura', monto: 5000 },
];
export const historia = [
  ['2004', 'Nace la Corporación UNSA', 'Corporación UNSA is born', 'El 30 de julio, el Acuerdo Ministerial Nro. 274-MBS la constituye como persona jurídica sin fines de lucro, con domicilio en Bomboiza.', 'On 30 July, Ministerial Agreement No. 274-MBS incorporates it as a non-profit legal entity based in Bomboiza.'],
  ['2008', 'Jóvenes shuar llegan a la universidad', 'Young Shuar people reach university', 'Comienzan estudios en la Universidad San Francisco de Quito, en un programa cofinanciado con la ONG alemana EarthLink.', 'They begin studies at Universidad San Francisco de Quito, in a programme co-funded with the German NGO EarthLink.', 'https://www.earthlink.de/unsere-arbeit/projekte/projekte/shuar-indianer-ecuador/'],
  ['2015', 'UNSA en una tesis de cine', 'UNSA in a film thesis', 'Kenia Unkuch Saant ambienta aquí parte de «Estructura de la mujer Shuar».', 'Kenia Unkuch Saant sets part of “Estructura de la mujer Shuar” here.', 'https://repositorio.usfq.edu.ec/bitstream/23000/5669/1/122803.pdf'],
  ['2020', 'Nace YUSA', 'YUSA is born', 'Una tienda de artesanías y aceites naturales hechos por artesanas y productores shuar.', 'A shop of crafts and natural oils made by Shuar artisans and producers.', 'https://yusaecology.com/nosotros'],
  ['2022', 'Se une la Asociación de Arrieros', 'The Muleteers’ Association comes together', 'Con PADF, UNSA apoya la creación de una asociación de 21 emprendimientos en Gualaquiza.', 'With PADF, UNSA supports the creation of an association of 21 enterprises in Gualaquiza.', 'https://www.padf.org/ecuador-2/promoting-sustainable-livelihoods-for-indigenous-communities/'],
  ['2026', 'La familia continúa', 'The family carries on', 'BioShuar y YUSA se presentan como la continuidad del trabajo de UNSA.', 'BioShuar and YUSA present themselves as the continuation of UNSA’s work.', 'https://www.instagram.com/bio_shuar/p/DWhJvqRjtx8/'],
];
export const enLaWeb = [
  ['PADF', 'https://www.padf.org/ecuador-2/promoting-sustainable-livelihoods-for-indigenous-communities/', 'Apoyó con UNSA la creación de la Asociación de Arrieros de Gualaquiza, con 21 emprendimientos.', 'Supported, with UNSA, the creation of the Gualaquiza muleteers’ association, with 21 enterprises.'],
  ['EarthLink e.V.', 'https://www.bayern-einewelt.de/partnership/164', 'Organización de Múnich, socia de UNSA para financiar estudios de jóvenes shuar.', 'Munich-based organisation, UNSA’s partner in funding studies for young Shuar people.'],
  ['ViajandoX', 'https://ec.viajandox.com/gualaquiza/unsa-centro-shuar-A1058', 'Describe el UNSA Centro Shuar y sus casas tradicionales.', 'Describes the UNSA Shuar Centre and its traditional houses.'],
  ['YouTube', 'https://www.youtube.com/watch?v=1AA_HsF1GUQ', 'Video de presentación de la Corporación.', 'The Corporation’s introductory video.'],
];
const m = import.meta.glob('../assets/fotos/*.jpg', { eager: true });
export const foto = (n) => m[`../assets/fotos/${n}.jpg`].default;

const r = import.meta.glob('../assets/socios/*.jpg', { eager: true });
export const retrato = (n) => r[`../assets/socios/${n}.jpg`].default;

// Datos del documento institucional «1. UNSA.docx» (2020). Los cargos de directiva vencieron en 2023: no se publican como vigentes.
export const socios = [
  { id: 'tomas-unkuch', foto: 'tomas', nombre: 'Tomás Unkuch Ipiak', es: 'Fundador, investigador de la cosmovisión shuar', en: 'Founder, researcher of the Shuar worldview',
    bioEs: 'Educador y dirigente social. Enseñó Pedagogía Intercultural en el Instituto de Bomboiza y dirigió su Departamento de Práctica Docente.', bioEn: 'Educator and community leader. He taught Intercultural Pedagogy at the Bomboiza Institute and headed its Teaching Practice Department.' },
  { id: 'veronica-saant', foto: 'veronica', nombre: 'Verónica Saant Marian', es: 'Fundadora, educadora y artesana', en: 'Founder, educator and artisan',
    bioEs: 'Licenciada en Ciencias de la Educación. Desde la docencia impulsa la participación de mujeres, niños y jóvenes.', bioEn: 'She holds a degree in Education. Through teaching she champions the participation of women, children and young people.' },
  { id: 'lidsay-unkuch', foto: 'lidsay', nombre: 'Lidsay Unkuch Saant', es: 'Gestión administrativa y cultural', en: 'Administration and cultural management',
    bioEs: 'Licenciada en Contabilidad y Auditoría, especialista en Gestión Pública y gestora cultural. Fue tesorera y secretaria de la Corporación.', bioEn: 'Degree in Accounting and Auditing, specialist in Public Management and cultural manager. She has been treasurer and secretary of the Corporation.' },
  { id: 'sayda-unkuch', foto: 'sayda', nombre: 'Sayda Unkuch Saant', es: 'Turismo y políticas públicas', en: 'Tourism and public policy',
    bioEs: 'Dirigió el Departamento de Turismo y Cultura de UNSA entre 2004 y 2013, y fue analista de políticas públicas en SENPLADES.', bioEn: 'She led UNSA’s Tourism and Culture Department from 2004 to 2013, and was a public policy analyst at SENPLADES.' },
  { id: 'kevin-unkuch', foto: 'kevin', memoria: true, nombre: 'Kevin Unkuch Saant', es: 'En memoria', en: 'In memory',
    bioEs: 'Contador y diplomático. Fue tesorero de UNSA y, entre 2015 y 2018, tercer secretario de la Embajada del Ecuador en Egipto.', bioEn: 'Accountant and diplomat. He was UNSA’s treasurer and, from 2015 to 2018, third secretary at the Embassy of Ecuador in Egypt.' },
  { id: 'kenia-unkuch', nombre: 'Kenia Unkuch Saant', es: 'Cine y documental amazónico', en: 'Amazonian film and documentary',
    bioEs: 'Licenciada en Cine y Video por la Universidad San Francisco de Quito. Ganó fondos del CNCINE con proyectos como «Manos que tejen sueños».', bioEn: 'Degree in Film and Video from Universidad San Francisco de Quito. She won CNCINE funding with projects such as “Manos que tejen sueños”.' },
  { id: 'chitup-unkuch', foto: 'chitup', nombre: 'Chitup Unkuch Saant', es: 'Gestión ambiental y proyectos', en: 'Environmental management and projects',
    bioEs: 'Estudió Gestión Ambiental en la UTPL. Participó en el Parlamento Universal de la Juventud, en Salamanca, en 2019.', bioEn: 'He studied Environmental Management at UTPL and took part in the Universal Youth Parliament in Salamanca in 2019.' },
  { id: 'meset-mashingashi', foto: 'meset', nombre: 'Meset Mashingashi Unkuch', es: 'Investigación cultural y comunicación', en: 'Cultural research and communication',
    bioEs: 'Estudió Comunicación en la Universidad Politécnica Salesiana. Escribe e investiga sobre la nacionalidad shuar.', bioEn: 'He studied Communication at Universidad Politécnica Salesiana, and writes and researches about the Shuar nationality.' },
];
export const apoyos = [
  ['ECORAE', 'Restaurante típico Yawi', 'Yawi traditional restaurant'],
  ['Consejo Provincial de Morona Santiago', 'Museo de Arte y Cultura Shuar', 'Museum of Shuar Art and Culture'],
  ['Ministerio de Cultura', 'Auditorio Arutam', 'Arutam Auditorium'],
  ['EarthLink e.V.', 'Estudios universitarios de jóvenes shuar', 'University studies for young Shuar people', 'https://www.bayern-einewelt.de/partnership/164'],
  ['PADF', 'Asociación de Arrieros y campaña de YUSA', 'Muleteers’ Association and YUSA campaign', 'https://www.padf.org/ecuador-2/promoting-sustainable-livelihoods-for-indigenous-communities/'],
  ['USAID', 'Campaña de YUSA', 'YUSA campaign'],
];

export const fuentePadf = 'https://www.padf.org/ecuador-2/promoting-sustainable-livelihoods-for-indigenous-communities/';
// Fuentes: Catálogo YUSA (2022), «Fotos Socios Aliados Colaboradores.docx» (2021), «1. UNSA.docx» (2020) y certificado de la Asociación Augusto Perón (2026).
export const emprendimientos = [
  { id: 'yusa', nombre: 'YUSA', logo: ['/logos/yusa.svg', 1630, 981], url: 'https://yusaecology.com', foto: 'artesana', pos: 'top', altEs: 'Artesana de YUSA sonríe con aretes rojos', altEn: 'YUSA artisan smiling with red earrings', es: 'Moda ecológica con identidad shuar', en: 'Ecological fashion with Shuar identity',
    textoEs: 'Chitup Unkuch imaginó una marca de «manos que tejen sueños». Hoy ofrece bisutería de semillas nativas y fibra de kumai, hecha por artesanos shuar de Morona Santiago y Zamora Chinchipe.', textoEn: 'Chitup Unkuch imagined a brand of “hands that weave dreams”. Today it offers jewellery made from native seeds and kumai fibre by Shuar artisans from Morona Santiago and Zamora Chinchipe.' },
  { id: 'bioshuar', nombre: 'BioShuar', logo: ['/logos/bioshuar.svg', 590, 345], url: 'https://bioshuar.netlify.app/', foto: 'casa', pos: 'top', altEs: 'Dos mujeres shuar conversan en una casa tradicional', altEn: 'Two Shuar women talking in a traditional house', es: 'Centro cultural y turístico', en: 'Cultural and tourism centre',
    textoEs: 'En Chumpias, parroquia Bomboiza, recibe visitantes con recorridos, camping cultural y rutas académicas.', textoEn: 'In Chumpias, Bomboiza, it welcomes visitors with tours, cultural camping and academic routes.' },
  { id: 'yaji', nombre: 'Yaji', logo: ['/logos/yaji.png', 700, 607], foto: 'maritza', pos: 'top', altEs: 'Maritza Kajekai, emprendedora de Yaji, abraza un árbol', altEn: 'Maritza Kajekai, the entrepreneur behind Yaji, embracing a tree', es: 'Salud shuar', en: 'Shuar health',
    textoEs: 'Es el proyecto de Maritza Kajekai, emprendedora y colaboradora de la Corporación.', textoEn: 'The project of Maritza Kajekai, entrepreneur and collaborator of the Corporation.' },
  { id: 'yawi', nombre: 'Yawi', foto: 'chicha', pos: 'top', altEs: 'Mujer shuar trabaja con una vasija de barro', altEn: 'Shuar woman working with a clay pot', es: 'Restaurante típico', en: 'Traditional restaurant',
    textoEs: 'UNSA lo implementó con un aporte de 12.000 dólares del ECORAE para compartir la cocina shuar.', textoEn: 'UNSA set it up with a contribution of 12,000 dollars from ECORAE to share Shuar cooking.' },
  { id: 'augusto-peron', nombre: 'Asociación Augusto Perón', foto: 'cordillera', altEs: 'Campos y cordillera de Gualaquiza', altEn: 'Fields and mountains of Gualaquiza', es: 'Asociación agrícola y ganadera', en: 'Farming and livestock association',
    textoEs: 'UNSA acompañó a esta asociación de Gualaquiza con comunicación, fotografía, identidad visual y promoción de rutas agroturísticas.', textoEn: 'UNSA supported this Gualaquiza association with communication, photography, visual identity and the promotion of agrotourism routes.' },
];
