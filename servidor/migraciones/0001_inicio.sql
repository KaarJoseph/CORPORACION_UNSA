CREATE TABLE usuarios (
  id SERIAL PRIMARY KEY,
  correo TEXT NOT NULL UNIQUE,
  nombre TEXT NOT NULL,
  rol TEXT NOT NULL CHECK (rol IN ('propietario','editor')),
  hash TEXT NOT NULL,
  version INT NOT NULL DEFAULT 1,
  creado TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE intentos (clave TEXT NOT NULL, creado TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE INDEX intentos_clave ON intentos (clave, creado);
CREATE TABLE auditoria (
  id SERIAL PRIMARY KEY, usuario TEXT NOT NULL, accion TEXT NOT NULL, detalle TEXT NOT NULL DEFAULT '',
  creado TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE ajustes (clave TEXT PRIMARY KEY, valor TEXT NOT NULL);

-- Archivos subidos desde el panel. Solo se sirven si algo público los usa.
CREATE TABLE archivos (
  id SERIAL PRIMARY KEY, nombre TEXT NOT NULL, tipo TEXT NOT NULL, tamano INT NOT NULL, datos BYTEA NOT NULL,
  creado TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE destinos (
  id SERIAL PRIMARY KEY, orden INT NOT NULL DEFAULT 100,
  titulo_es TEXT NOT NULL, titulo_en TEXT NOT NULL DEFAULT '',
  texto_es TEXT NOT NULL DEFAULT '', texto_en TEXT NOT NULL DEFAULT '',
  meta NUMERIC(12,2), activo BOOLEAN NOT NULL DEFAULT true
);
INSERT INTO destinos (orden, titulo_es, titulo_en, texto_es, texto_en) VALUES
 (1,'Donde más se necesite','Where it is needed most','La Corporación lo asigna a la necesidad más urgente.','The Corporation assigns it to the most urgent need.'),
 (2,'Cultura','Culture','Saberes ancestrales, idioma shuar, música, danza y cine.','Ancestral knowledge, the Shuar language, music, dance and film.'),
 (3,'Talento humano','Education and talent','Becas, pasantías, intercambios y capacitación.','Scholarships, internships, exchanges and training.'),
 (4,'Emprendimiento','Enterprise','Artesanía, turismo, agroecología y productos con valor agregado.','Crafts, tourism, agroecology and value-added products.'),
 (5,'Biodiversidad','Biodiversity','Investigación, conservación y educación ambiental.','Research, conservation and environmental education.');

CREATE TABLE donaciones (
  id SERIAL PRIMARY KEY,
  codigo TEXT NOT NULL UNIQUE,
  llave TEXT NOT NULL UNIQUE,
  destino_id INT NOT NULL REFERENCES destinos(id),
  monto NUMERIC(12,2) NOT NULL CHECK (monto > 0),
  nombre TEXT NOT NULL, correo TEXT NOT NULL, pais TEXT NOT NULL DEFAULT '', mensaje TEXT NOT NULL DEFAULT '',
  anonima BOOLEAN NOT NULL DEFAULT false,
  idioma TEXT NOT NULL DEFAULT 'es',
  metodo TEXT NOT NULL CHECK (metodo IN ('prueba','transferencia')),
  estado TEXT NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente','confirmada','rechazada','devuelta')),
  prueba BOOLEAN NOT NULL,
  nota TEXT NOT NULL DEFAULT '',
  creado TIMESTAMPTZ NOT NULL DEFAULT now(), actualizado TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE documentos (
  id SERIAL PRIMARY KEY, orden INT NOT NULL DEFAULT 100,
  categoria TEXT NOT NULL CHECK (categoria IN ('legal','gobierno','informes','finanzas','proyectos')),
  titulo_es TEXT NOT NULL, titulo_en TEXT NOT NULL DEFAULT '',
  detalle_es TEXT NOT NULL DEFAULT '', detalle_en TEXT NOT NULL DEFAULT '',
  anio INT, archivo_id INT REFERENCES archivos(id), publico BOOLEAN NOT NULL DEFAULT false
);
-- "publico" muestra la ficha. Sin archivo aparece como pendiente.
INSERT INTO documentos (orden, categoria, titulo_es, titulo_en, detalle_es, detalle_en, anio, publico) VALUES
 (1,'legal','Acuerdo Ministerial Nro. 274-MBS','Ministerial Agreement No. 274-MBS','Constitución de la Corporación UNSA. Ministerio de Bienestar Social, 30 de julio de 2004.','Incorporation of Corporación UNSA. Ministry of Social Welfare, 30 July 2004.',2004,true),
 (2,'legal','Estatutos','Bylaws','','',NULL,true),
 (3,'legal','Registro Único de Contribuyentes (RUC)','Tax registration (RUC)','','',NULL,true),
 (4,'gobierno','Nombramiento de la directiva vigente','Current board appointment','','',NULL,true),
 (5,'informes','Informe anual de actividades','Annual activity report','','',NULL,true),
 (6,'finanzas','Estados financieros','Financial statements','','',NULL,true);

CREATE TABLE noticias (
  id SERIAL PRIMARY KEY, fecha DATE NOT NULL,
  titulo_es TEXT NOT NULL, titulo_en TEXT NOT NULL DEFAULT '',
  texto_es TEXT NOT NULL, texto_en TEXT NOT NULL DEFAULT '',
  archivo_id INT REFERENCES archivos(id), publico BOOLEAN NOT NULL DEFAULT false
);
CREATE TABLE fotos (
  id SERIAL PRIMARY KEY, orden INT NOT NULL DEFAULT 100,
  pie_es TEXT NOT NULL, pie_en TEXT NOT NULL DEFAULT '',
  archivo_id INT NOT NULL REFERENCES archivos(id), publico BOOLEAN NOT NULL DEFAULT true
);
CREATE TABLE mensajes (
  id SERIAL PRIMARY KEY, motivo TEXT NOT NULL, nombre TEXT NOT NULL, correo TEXT NOT NULL,
  texto TEXT NOT NULL, atendido BOOLEAN NOT NULL DEFAULT false, creado TIMESTAMPTZ NOT NULL DEFAULT now()
);
