export type CommunitySpaceSlug =
  | 'clubes-de-estudio'
  | 'clubes-de-lectura'
  | 'charlas-y-conversatorios'
  | 'talleres-practicos'
  | 'seminarios-especializados'
  | 'laboratorios-juridicos'
  | 'mesas-de-discusion'
  | 'mentorias-grupales';

export type CommunitySpaceIconKey =
  | 'book-open'
  | 'library'
  | 'mic'
  | 'hammer'
  | 'graduation-cap'
  | 'flask'
  | 'messages'
  | 'users';

export interface CommunityFilterOption {
  id: string;
  label: string;
}

export interface CommunityReferenceTrack {
  id: string;
  title: string;
  focus: string;
}

export interface CommunitySpaceDefinition {
  id: string;
  slug: CommunitySpaceSlug;
  number: string;
  title: string;
  shortTitle: string;
  icon: CommunitySpaceIconKey;
  description: string;
  purpose: string;
  layoutKind:
    | 'clubs'
    | 'reading'
    | 'talks'
    | 'workshops'
    | 'seminars'
    | 'labs'
    | 'tables'
    | 'mentoring';
  filterLabel: string;
  filterOptions: CommunityFilterOption[];
  tabs: CommunityFilterOption[];
  structureFields: Array<{ label: string; detail: string }>;
  emptyTitle: string;
  emptyDescription: string;
  referenceTracks?: CommunityReferenceTrack[];
  referenceTracksNote?: string;
}

export const COMMUNITY_SPACES: CommunitySpaceDefinition[] = [
  {
    id: 'circulos',
    slug: 'clubes-de-estudio',
    number: '01',
    title: 'Clubes de estudio',
    shortTitle: 'Clubes de estudio',
    icon: 'book-open',
    description:
      'Grupos organizados por rama del Derecho para profundizar mediante estudio guiado y actividades colaborativas.',
    purpose:
      'Organiza grupos temáticos por área jurídica donde estudiantes pueden consultar el detalle de cada club, sus actividades, sus integrantes cuando estén disponibles y enviar una solicitud de ingreso.',
    layoutKind: 'clubs',
    filterLabel: 'Área del Derecho',
    filterOptions: [
      { id: 'todas', label: 'Todas' },
      { id: 'constitucional', label: 'Constitucional' },
      { id: 'civil', label: 'Civil' },
      { id: 'penal', label: 'Penal' },
      { id: 'laboral', label: 'Laboral' },
      { id: 'comercial', label: 'Comercial' },
      { id: 'administrativo', label: 'Administrativo' },
    ],
    tabs: [
      { id: 'clubes', label: 'Clubes' },
      { id: 'actividades', label: 'Actividades' },
      { id: 'solicitudes', label: 'Mis solicitudes' },
    ],
    structureFields: [
      { label: 'Área jurídica', detail: 'Clasificación por rama del Derecho' },
      { label: 'Actividades', detail: 'Sesiones de estudio y guías asignadas' },
      { label: 'Integrantes', detail: 'Visible únicamente con miembros reales' },
      { label: 'Ingreso', detail: 'Solicitud directa al grupo activo' },
    ],
    emptyTitle: 'Todavía no hay clubes de estudio disponibles',
    emptyDescription:
      'Cuando se habiliten grupos reales por área del Derecho, podrás consultar su detalle, revisar sus actividades y solicitar tu ingreso aquí.',
  },
  {
    id: 'club-lectura',
    slug: 'clubes-de-lectura',
    number: '02',
    title: 'Clubes de lectura jurídica',
    shortTitle: 'Lectura jurídica',
    icon: 'library',
    description:
      'Espacio dedicado al análisis compartido de libros, sentencias, doctrina y reformas legislativas.',
    purpose:
      'Reúne materiales de lectura estructurados por tipología jurídica para acompañar sesiones de comentario crítico y seguimiento de actividades.',
    layoutKind: 'reading',
    filterLabel: 'Tipo de material',
    filterOptions: [
      { id: 'todos', label: 'Todos' },
      { id: 'libros', label: 'Libros' },
      { id: 'sentencias', label: 'Sentencias' },
      { id: 'doctrina', label: 'Doctrina' },
      { id: 'reformas', label: 'Reformas legislativas' },
    ],
    tabs: [
      { id: 'clubes', label: 'Clubes activos' },
      { id: 'materiales', label: 'Materiales' },
      { id: 'actividades', label: 'Actividades' },
    ],
    structureFields: [
      { label: 'Fuente', detail: 'Libros, fallos, doctrina o reformas' },
      { label: 'Guía de lectura', detail: 'Ejes y preguntas orientadoras' },
      { label: 'Calendario', detail: 'Fechas reales cuando se publiquen' },
      { label: 'Comentarios', detail: 'Aportes vinculados a cada sesión' },
    ],
    emptyTitle: 'Todavía no hay clubes de lectura jurídica disponibles',
    emptyDescription:
      'Próximamente se publicarán lecturas de libros, sentencias, doctrina y reformas legislativas junto con sus materiales y actividades.',
  },
  {
    id: 'conversatorios',
    slug: 'charlas-y-conversatorios',
    number: '03',
    title: 'Charlas y conversatorios',
    shortTitle: 'Charlas y conversatorios',
    icon: 'mic',
    description:
      'Encuentros abiertos sobre actualidad jurídica, ética profesional y práctica contemporánea.',
    purpose:
      'Centraliza eventos publicados con su fecha, modalidad, participantes confirmados y registro cuando el evento esté habilitado.',
    layoutKind: 'talks',
    filterLabel: 'Modalidad',
    filterOptions: [
      { id: 'todas', label: 'Todas' },
      { id: 'virtual', label: 'Virtual en vivo' },
      { id: 'presencial', label: 'Presencial' },
      { id: 'hibrida', label: 'Híbrida' },
    ],
    tabs: [
      { id: 'proximas', label: 'Próximas' },
      { id: 'inscripciones', label: 'Mis inscripciones' },
      { id: 'archivo', label: 'Realizadas' },
    ],
    structureFields: [
      { label: 'Fecha y hora', detail: 'Programación oficial del encuentro' },
      { label: 'Modalidad', detail: 'Virtual, presencial o híbrida' },
      { label: 'Participantes', detail: 'Ponentes y cupos reales' },
      { label: 'Registro', detail: 'Inscripción habilitada por evento' },
    ],
    emptyTitle: 'Todavía no hay charlas ni conversatorios programados',
    emptyDescription:
      'Cuando se publiquen eventos reales, aquí encontrarás sus detalles, fecha, modalidad y opción de registro.',
  },
  {
    id: 'talleres',
    slug: 'talleres-practicos',
    number: '04',
    title: 'Talleres prácticos',
    shortTitle: 'Talleres prácticos',
    icon: 'hammer',
    description:
      'Entrenamiento aplicado en habilidades esenciales para el ejercicio jurídico y procesal.',
    purpose:
      'Presenta únicamente categorías de referencia temática para futuros talleres prácticos. Cada taller real aparecerá aquí únicamente cuando sea programado.',
    layoutKind: 'workshops',
    filterLabel: 'Categoría temática de referencia',
    filterOptions: [
      { id: 'todas', label: 'Todas las categorías' },
      { id: 'argumentacion', label: 'Argumentación jurídica' },
      { id: 'demandas', label: 'Redacción de demandas' },
      { id: 'contratos', label: 'Elaboración de contratos' },
      { id: 'audiencias', label: 'Audiencias y simulaciones' },
      { id: 'casos', label: 'Resolución de casos prácticos' },
    ],
    tabs: [
      { id: 'programados', label: 'Talleres programados' },
      { id: 'referencias', label: 'Categorías de referencia' },
    ],
    structureFields: [
      { label: 'Enfoque práctico', detail: 'Categoría temática del entrenamiento' },
      { label: 'Sesiones', detail: 'Ejercicios y entregas aplicadas' },
      { label: 'Docente', detail: 'Abogado verificable al publicarse' },
      { label: 'Cupos', detail: 'Habilitados solo con fechas reales' },
    ],
    referenceTracksNote:
      'Las siguientes áreas son categorías temáticas de referencia para organizar futuros talleres. No corresponden a talleres activos ni tienen fechas programadas.',
    referenceTracks: [
      {
        id: 'argumentacion',
        title: 'Argumentación jurídica',
        focus: 'Construcción de tesis, premisas normativas y refutación estructurada.',
      },
      {
        id: 'demandas',
        title: 'Redacción de demandas',
        focus: 'Hechos, pretensiones, fundamentos de derecho y técnica de escritos.',
      },
      {
        id: 'contratos',
        title: 'Elaboración de contratos',
        focus: 'Cláusulas esenciales, riesgos contractuales y revisión formal.',
      },
      {
        id: 'audiencias',
        title: 'Audiencias y simulaciones',
        focus: 'Oralidad, interrogatorios, alegatos y dinámica en sala.',
      },
      {
        id: 'casos',
        title: 'Resolución de casos prácticos',
        focus: 'Metodología de análisis fáctico, normativo y jurisprudencial.',
      },
    ],
    emptyTitle: 'Todavía no hay talleres prácticos programados',
    emptyDescription:
      'Las categorías mostradas funcionan únicamente como referencia temática. Cuando se publiquen talleres reales, aparecerán con fecha, detalle e inscripción.',
  },
  {
    id: 'seminarios',
    slug: 'seminarios-especializados',
    number: '05',
    title: 'Seminarios especializados',
    shortTitle: 'Seminarios',
    icon: 'graduation-cap',
    description:
      'Ciclos académicos estructurados en varias sesiones sobre materias de profundización.',
    purpose:
      'Organiza el tema central, el programa de sesiones, las fechas previstas, los participantes y el registro para cada seminario.',
    layoutKind: 'seminars',
    filterLabel: 'Estado del ciclo',
    filterOptions: [
      { id: 'todos', label: 'Todos' },
      { id: 'proximos', label: 'Próximos' },
      { id: 'en-curso', label: 'En curso' },
      { id: 'finalizados', label: 'Finalizados' },
    ],
    tabs: [
      { id: 'informacion', label: 'Seminarios' },
      { id: 'programa', label: 'Programa y sesiones' },
      { id: 'registro', label: 'Inscripciones' },
    ],
    structureFields: [
      { label: 'Tema central', detail: 'Alcance y objetivos de formación' },
      { label: 'Programa', detail: 'Sesiones ordenadas por módulo' },
      { label: 'Fechas', detail: 'Calendario real del ciclo completo' },
      { label: 'Participantes', detail: 'Registro y cupos confirmados' },
    ],
    emptyTitle: 'Todavía no hay seminarios especializados disponibles',
    emptyDescription:
      'Cuando se publiquen ciclos académicos, podrás revisar su tema, programa de sesiones, fechas y realizar tu registro.',
  },
  {
    id: 'laboratorios',
    slug: 'laboratorios-juridicos',
    number: '06',
    title: 'Laboratorios jurídicos',
    shortTitle: 'Laboratorios',
    icon: 'flask',
    description:
      'Espacios de análisis colaborativo de casos complejos mediante metodología práctica.',
    purpose:
      'Concentra los casos de estudio, materiales de trabajo y actividades colaborativas definidas para cada laboratorio.',
    layoutKind: 'labs',
    filterLabel: 'Vista de trabajo',
    filterOptions: [
      { id: 'todos', label: 'Todo' },
      { id: 'casos', label: 'Casos' },
      { id: 'materiales', label: 'Materiales' },
      { id: 'actividades', label: 'Actividades' },
    ],
    tabs: [
      { id: 'laboratorios', label: 'Laboratorios' },
      { id: 'casos', label: 'Casos y materiales' },
      { id: 'colaboracion', label: 'Actividades colaborativas' },
    ],
    structureFields: [
      { label: 'Caso base', detail: 'Expediente o problema jurídico guiado' },
      { label: 'Materiales', detail: 'Normas, jurisprudencia y anexos' },
      { label: 'Metodología', detail: 'Trabajo por roles o equipos' },
      { label: 'Entregables', detail: 'Conclusiones compartidas del grupo' },
    ],
    emptyTitle: 'Todavía no hay laboratorios jurídicos activos',
    emptyDescription:
      'En este espacio aparecerán los casos de análisis, materiales de apoyo y actividades colaborativas una vez se habiliten.',
  },
  {
    id: 'mesas',
    slug: 'mesas-de-discusion',
    number: '07',
    title: 'Mesas de discusión',
    shortTitle: 'Mesas de discusión',
    icon: 'messages',
    description:
      'Debates moderados entre estudiantes y abogados sobre criterios jurisprudenciales y actualidad normativa.',
    purpose:
      'Estructura temas de debate, participación entre estudiantes y profesionales, y los encuentros o actividades de cada mesa.',
    layoutKind: 'tables',
    filterLabel: 'Eje temático',
    filterOptions: [
      { id: 'todos', label: 'Todos' },
      { id: 'jurisprudencia', label: 'Jurisprudencia' },
      { id: 'reformas', label: 'Actualidad normativa' },
      { id: 'etica', label: 'Ética y ejercicio' },
    ],
    tabs: [
      { id: 'mesas', label: 'Mesas' },
      { id: 'temas', label: 'Temas de debate' },
      { id: 'encuentros', label: 'Encuentros' },
    ],
    structureFields: [
      { label: 'Tema', detail: 'Pregunta central o fallo a debatir' },
      { label: 'Participantes', detail: 'Estudiantes y abogados inscritos' },
      { label: 'Moderación', detail: 'Reglas de intervención y tiempos' },
      { label: 'Encuentros', detail: 'Fechas reales cuando se programen' },
    ],
    emptyTitle: 'Todavía no hay mesas de discusión abiertas',
    emptyDescription:
      'Cuando se habiliten debates moderados, podrás consultar los temas, participantes y encuentros programados.',
  },
  {
    id: 'mentorias-grupales',
    slug: 'mentorias-grupales',
    number: '08',
    title: 'Mentorías grupales',
    shortTitle: 'Mentorías grupales',
    icon: 'users',
    description:
      'Sesiones de orientación colectiva dirigidas por abogados sobre preparatorios, consultorio y práctica.',
    purpose:
      'Muestra información real del mentor o abogado responsable, fechas, horarios y detalles de cada mentoría colectiva disponible.',
    layoutKind: 'mentoring',
    filterLabel: 'Enfoque de orientación',
    filterOptions: [
      { id: 'todos', label: 'Todos' },
      { id: 'preparatorios', label: 'Preparatorios' },
      { id: 'consultorio', label: 'Consultorio jurídico' },
      { id: 'practica', label: 'Práctica profesional' },
    ],
    tabs: [
      { id: 'sesiones', label: 'Mentorías' },
      { id: 'mentores', label: 'Mentores' },
      { id: 'horarios', label: 'Fechas y horarios' },
    ],
    structureFields: [
      { label: 'Mentor', detail: 'Abogado o profesor responsable' },
      { label: 'Fecha y horario', detail: 'Franjas reales de la sesión grupal' },
      { label: 'Enfoque', detail: 'Tema y objetivos de orientación' },
      { label: 'Detalle', detail: 'Requisitos y formato de participación' },
    ],
    emptyTitle: 'Todavía no hay mentorías grupales programadas',
    emptyDescription:
      'Aquí se mostrarán las mentorías colectivas con información del abogado mentor, fechas, horarios y detalles de acceso.',
  },
];

export function getCommunitySpaceBySlug(slug: string): CommunitySpaceDefinition | undefined {
  return COMMUNITY_SPACES.find((space) => space.slug === slug);
}

export function getCommunitySpaceById(id: string): CommunitySpaceDefinition | undefined {
  return COMMUNITY_SPACES.find((space) => space.id === id);
}
