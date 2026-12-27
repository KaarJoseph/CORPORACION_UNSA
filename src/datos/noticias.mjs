// Publicaciones reales de las cuentas de UNSA, BioShuar y YUSA. Revisadas el 26 de diciembre de 2026.
// Para añadir una: portada en src/assets/noticias/ y una línea aquí. Los avisos propios se publican desde el panel.
const ig = (c, tipo = 'reel') => `https://www.instagram.com/${c}/${tipo}/`;
export const cuentas = [
  ['UNSA', '@unsa_org', 'https://www.instagram.com/unsa_org/', 'La Corporación y sus inicios', 'The Corporation and its beginnings', 'Instagram'],
  ['BioShuar', '@bio_shuar', 'https://www.instagram.com/bio_shuar/', 'Saberes, cocina y visitas', 'Knowledge, food and visits', 'Instagram'],
  ['YUSA', '@yusa.ec', 'https://www.instagram.com/yusa.ec/', 'Aceites naturales y artesanía', 'Natural oils and crafts', 'Instagram'],
  ['UNSA', 'unsa.ec', 'https://www.facebook.com/unsa.ec', 'Todas las publicaciones', 'All posts', 'Facebook'],
  ['UNSA', 'Corporación UNSA', 'https://www.youtube.com/@corporacionunsa7895', 'Videos y programas', 'Videos and programmes', 'YouTube'],
];
export const publicaciones = [
  ['2026-12-22', 'YUSA', 'regalo', ig('yusa.ec') + 'DhQq_UPCVJQ/', 'Una Navidad con productos de la selva', 'A Christmas with products from the forest', 'YUSA envía sus productos naturales a todo el Ecuador.', 'YUSA ships its natural products throughout Ecuador.'],
  ['2026-12-21', 'BioShuar', 'kunkuk', ig('bio_shuar') + 'DhOeo-fTY6v/', 'Kunkuk, el aceite de ungurahua', 'Kunkuk, ungurahua oil', 'Un aceite shuar, presentado en video.', 'A Shuar oil, presented on video.'],
  ['2026-12-16', 'BioShuar', 'achu', ig('bio_shuar') + 'DhBG5-FuDaC/', 'Achu, el aceite de morete', 'Achu, morete oil', 'El fruto de la palma y el aceite que da.', 'The palm fruit and the oil it gives.'],
  ['2026-10-26', 'BioShuar', 'cosmovision', ig('bio_shuar') + 'De-UtXHO0w-/', 'Introducción a la espiritualidad shuar', 'An introduction to Shuar spirituality', 'Tomás Unkuch abre la conversación sobre la cosmovisión.', 'Tomás Unkuch opens the conversation about the Shuar worldview.'],
  ['2026-10-08', 'BioShuar', 'yunkurak', ig('bio_shuar') + 'DeQH4SaO1V6/', 'Yunkurak, el ayampaco shuar', 'Yunkurak, the Shuar ayampaco', 'Una delicia de la cocina shuar, envuelta en hojas.', 'A Shuar delicacy, wrapped in leaves.'],
  ['2026-07-22', 'BioShuar', 'selva', ig('bio_shuar') + 'DbGk4OVBKFO/', 'Por qué el pueblo shuar conservaba la selva', 'Why the Shuar people conserved the forest', 'Tomás Unkuch explica los principios fundamentales.', 'Tomás Unkuch explains the fundamental principles.'],
  ['2026-07-21', 'BioShuar', 'pinkui', ig('bio_shuar') + 'DbEMphCOfTt/', 'Pinkiui, la flauta shuar', 'Pinkiui, the Shuar flute', 'Su sonido, en medio del bosque.', 'Its sound, in the middle of the forest.'],
  ['2026-07-13', 'BioShuar', 'tawasap', ig('bio_shuar') + 'Dav4mvmPLzG/', 'El uso correcto del tawasap', 'The correct use of the tawasap', 'Una conversación abierta sobre la corona shuar.', 'An open conversation about the Shuar crown.'],
  ['2026-07-01', 'BioShuar', 'cacao', 'https://www.facebook.com/reel/959380363804115/', 'Mujeres que producen cacao fino de aroma', 'Women growing fine aroma cacao', 'Un cultivo que ayuda a conservar el bosque y a sostener a las familias.', 'A crop that helps conserve the forest and support families.'],
  ['2026-04-19', 'UNSA', 'testimonios', ig('unsa_org') + 'DXUdCankddj/', 'Los inicios de UNSA, en testimonios', 'UNSA’s beginnings, in testimonies', 'Una serie que recoge la voz de quienes estuvieron allí.', 'A series gathering the voices of those who were there.'],
  ['2026-04-12', 'UNSA', 'lidsay', ig('unsa_org') + 'DXDOeunDXi5/', 'La fuerza de las mujeres', 'The strength of women', 'Lidsay Unkuch habla de esfuerzo, dignidad y resistencia.', 'Lidsay Unkuch speaks of effort, dignity and resistance.'],
  ['2024-09-02', 'UNSA', 'historia', ig('unsa_org') + 'C_bfRlFJJlE/', 'Nuestra historia', 'Our story', 'Un tributo a los comienzos de la Corporación.', 'A tribute to the Corporation’s beginnings.'],
].map(([fecha, cuenta, img, url, es, en, textoEs, textoEn]) => ({ fecha, cuenta, img, url, es, en, textoEs, textoEn, red: url.includes('facebook') ? 'Facebook' : 'Instagram' }));
export const videos = [
  ['2021-12-21', 'yt-wee', 'atvXF5sRX6E', 'Mito shuar de Wee', 'The Shuar myth of Wee'],
  ['2021-04-25', 'yt-joven', 'etk6tBIhcMY', 'La joven shuar, ayer y hoy', 'Young Shuar women, past and present'],
  ['2021-04-25', 'yt-educacion', 'zjiGjojCic0', 'La educación shuar, ayer y hoy', 'Shuar education, past and present'],
];
const m = import.meta.glob('../assets/noticias/*.jpg', { eager: true });
export const portada = (n) => m[`../assets/noticias/${n}.jpg`].default;
export const fechaLarga = (f, l) => new Date(`${f}T12:00:00Z`).toLocaleDateString(l === 'en' ? 'en-GB' : 'es-EC', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
