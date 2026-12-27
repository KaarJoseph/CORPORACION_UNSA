// Lista que muestra Transparencia cuando no hay base de datos. Es la misma que crea servidor/migraciones/0001_inicio.sql (una prueba lo comprueba).
const doc = (categoria, titulo_es, titulo_en, detalle_es = '', detalle_en = '') => ({ categoria, titulo_es, titulo_en, detalle_es, detalle_en, archivo_id: null });
export const expedientes = [
  doc('legal', 'Acuerdo Ministerial Nro. 274-MBS', 'Ministerial Agreement No. 274-MBS', 'Constitución de la Corporación UNSA. Ministerio de Bienestar Social, 30 de julio de 2004.', 'Incorporation of Corporación UNSA. Ministry of Social Welfare, 30 July 2004.'),
  doc('legal', 'Estatutos', 'Bylaws'),
  doc('legal', 'Registro Único de Contribuyentes (RUC)', 'Tax registration (RUC)'),
  doc('gobierno', 'Nombramiento de la directiva vigente', 'Current board appointment'),
  doc('informes', 'Informe anual de actividades', 'Annual activity report'),
  doc('finanzas', 'Estados financieros', 'Financial statements'),
];
