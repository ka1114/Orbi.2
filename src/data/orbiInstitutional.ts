export interface OrbiPillar {
  number: string;
  tag: string;
  title: string;
  description: string;
  highlights: string[];
  to: string;
  ctaLabel: string;
  artworkIndex: 1 | 2 | 3;
}

export interface LegalServiceCategory {
  id: string;
  title: string;
  audience: string;
  summary: string;
  deliverables: string[];
}

export interface DocumentTypeOption {
  id: string;
  title: string;
  area: string;
  description: string;
  suggestedFields: string[];
}

export interface CommunityFormat {
  id: string;
  title: string;
  description: string;
}

export interface InstitutionalFaqItem {
  question: string;
  answer: string;
}

export const ORBI_PILLARS: OrbiPillar[] = [
  {
    number: '01',
    tag: 'Aprender',
    title: 'Educación Jurídica',
    description:
      'Clases virtuales individuales y por módulos con abogados especializados, orientadas a reforzar teoría, práctica procesal y análisis normativo.',
    highlights: ['Clases individuales', 'Módulos temáticos', 'Aula con pizarra'],
    to: '/profesores',
    ctaLabel: 'Conocer profesores',
    artworkIndex: 1,
  },
  {
    number: '02',
    tag: 'Orientación',
    title: 'Servicios Jurídicos Especializados',
    description:
      'Espacios de asesoría puntual, acompañamiento entre colegas y elaboración estructurada de documentos y minutas jurídicas.',
    highlights: ['Asesorías jurídicas', 'Mentorías prácticas', 'Solicitud de documentos'],
    to: '/servicios-juridicos',
    ctaLabel: 'Ver servicios',
    artworkIndex: 2,
  },
  {
    number: '03',
    tag: 'Compartir',
    title: 'Comunidad Académica',
    description:
      'Círculos de estudio, clubes de lectura jurídica, talleres aplicados y seminarios diseñados para el diálogo riguroso del Derecho.',
    highlights: ['Círculos de estudio', 'Talleres prácticos', 'Seminarios'],
    to: '/comunidad',
    ctaLabel: 'Conocer comunidad',
    artworkIndex: 3,
  },
];

export const ORBI_INTERACTIVE_TOPICS: Array<{
  label: string;
  group: 'Área jurídica' | 'Formato';
  route: string;
}> = [
  { label: 'Derecho Constitucional', group: 'Área jurídica', route: '/servicios-juridicos?area=Derecho+Constitucional' },
  { label: 'Derecho Civil', group: 'Área jurídica', route: '/servicios-juridicos?area=Derecho+Civil' },
  { label: 'Derecho Penal', group: 'Área jurídica', route: '/servicios-juridicos?area=Derecho+Penal' },
  { label: 'Derecho Laboral', group: 'Área jurídica', route: '/servicios-juridicos?area=Derecho+Laboral' },
  { label: 'Derecho Comercial', group: 'Área jurídica', route: '/servicios-juridicos?area=Derecho+Comercial' },
  { label: 'Derecho Administrativo', group: 'Área jurídica', route: '/servicios-juridicos?area=Derecho+Administrativo' },
  { label: 'Clases individuales', group: 'Formato', route: '/profesores' },
  { label: 'Asesorías jurídicas', group: 'Formato', route: '/servicios-juridicos' },
  { label: 'Solicitud de documentos', group: 'Formato', route: '/solicitar-documento' },
  { label: 'Mentorías prácticas', group: 'Formato', route: '/profesores' },
  { label: 'Círculos de estudio', group: 'Formato', route: '/comunidad' },
  { label: 'Talleres y seminarios', group: 'Formato', route: '/comunidad' },
];

export const ORBI_LEGAL_SERVICE_CATEGORIES: LegalServiceCategory[] = [
  {
    id: 'asesorias-puntuales',
    title: 'Asesorías jurídicas virtuales',
    audience: 'Consultas y orientación',
    summary:
      'Resuelve dudas puntuales, analiza tu caso y define una ruta jurídica clara con un abogado.',
    deliverables: ['Análisis del caso', 'Ruta sugerida', 'Resumen escrito'],
  },
  {
    id: 'mentorias-practicas',
    title: 'Mentorías prácticas',
    audience: 'Litigio y formación aplicada',
    summary:
      'Acompañamiento en estrategia procesal, audiencias y transición al ejercicio profesional.',
    deliverables: ['Revisión de casos', 'Criterios jurisprudenciales', 'Guía directa'],
  },
  {
    id: 'documentos-minutas',
    title: 'Documentos y minutas jurídicas',
    audience: 'Redacción y revisión',
    summary:
      'Elaboración o revisión de derechos de petición, tutelas, contratos y conceptos escritos.',
    deliverables: ['Estructura formal', 'Sustento normativo', 'Archivo editable'],
  },
  {
    id: 'clases-personalizadas',
    title: 'Tutorías y preparatorios',
    audience: 'Estudiantes de Derecho',
    summary:
      'Refuerzo en materias clave, análisis de sentencias y preparación de exámenes preparatorios.',
    deliverables: ['Pizarra interactiva', 'Bibliografía guía', 'Notas descargables'],
  },
];

export const ORBI_DOCUMENT_TYPES: DocumentTypeOption[] = [
  {
    id: 'derecho-peticion',
    title: 'Derecho de petición',
    area: 'Derecho Constitucional',
    description:
      'Solicitud formal ante autoridades o particulares para requerir información, documentos o respuesta de fondo.',
    suggestedFields: ['Entidad destinataria', 'Hechos principales', 'Petición concreta'],
  },
  {
    id: 'accion-tutela',
    title: 'Acción de tutela',
    area: 'Derecho Constitucional',
    description:
      'Mecanismo de protección inmediata de derechos fundamentales cuando no existe otro medio judicial eficaz.',
    suggestedFields: ['Derecho vulnerado', 'Autoridad accionada', 'Medida solicitada'],
  },
  {
    id: 'contrato-privado',
    title: 'Minuta contractual',
    area: 'Derecho Civil',
    description:
      'Estructuración de acuerdos de prestación de servicios, arrendamiento, compraventa o confidencialidad.',
    suggestedFields: ['Partes intervinientes', 'Objeto del acuerdo', 'Plazo y obligaciones'],
  },
  {
    id: 'concepto-juridico',
    title: 'Concepto jurídico escrito',
    area: 'Derecho Administrativo',
    description:
      'Análisis normativo y jurisprudencial estructurado para responder una consulta jurídica o académica compleja.',
    suggestedFields: ['Problema jurídico', 'Normativa aplicable', 'Conclusiones'],
  },
];

export const ORBI_COMMUNITY_FORMATS: CommunityFormat[] = [
  {
    id: 'circulos',
    title: 'Clubes de estudio',
    description:
      'Grupos por rama del Derecho para profundizar mediante casos prácticos y debate guiado.',
  },
  {
    id: 'club-lectura',
    title: 'Clubes de lectura jurídica',
    description:
      'Análisis compartido de sentencias clave, doctrina y reformas normativas recientes.',
  },
  {
    id: 'conversatorios',
    title: 'Charlas y conversatorios',
    description:
      'Diálogos abiertos sobre actualidad jurídica, ética profesional y tecnología legal.',
  },
  {
    id: 'talleres',
    title: 'Talleres prácticos',
    description:
      'Entrenamiento en argumentación, redacción de demandas, contratos y audiencias.',
  },
  {
    id: 'seminarios',
    title: 'Seminarios especializados',
    description:
      'Ciclos académicos de varias sesiones sobre temas jurídicos de profundización.',
  },
  {
    id: 'laboratorios',
    title: 'Laboratorios jurídicos',
    description:
      'Resolución colaborativa de casos complejos aplicando metodología práctica.',
  },
  {
    id: 'mesas',
    title: 'Mesas de discusión',
    description:
      'Debates moderados entre estudiantes y abogados sobre criterios jurisprudenciales.',
  },
  {
    id: 'mentorias-grupales',
    title: 'Mentorías grupales',
    description:
      'Orientación colectiva sobre preparatorios, consultorio jurídico y futuro profesional.',
  },
];

export const ORBI_HOW_IT_WORKS_STEPS = {
  students: [
    {
      step: '01',
      title: 'Crea tu cuenta y define tus áreas de interés',
      description:
        'Indica tu universidad, semestre o áreas jurídicas prioritarias para adaptar tu panel de estudiante.',
    },
    {
      step: '02',
      title: 'Explora la oferta cuando se incorporen profesionales',
      description:
        'Podrás filtrar por rama del Derecho, modalidad de clase o tipo de asesoría jurídica.',
    },
    {
      step: '03',
      title: 'Conéctate al Aula Virtual ORBI',
      description:
        'Utiliza la pizarra jurídica interactiva, notas de sesión y gestor de documentos en un entorno pensado para estudiar Derecho.',
    },
  ],
  lawyers: [
    {
      step: '01',
      title: 'Postula y estructura tu perfil profesional',
      description:
        'Registra tus áreas de especialidad, formación académica, experiencia y número de tarjeta profesional.',
    },
    {
      step: '02',
      title: 'Define tus horarios, clases y servicios',
      description:
        'Configura franjas de disponibilidad, tarifas con total autonomía y modalidades virtuales de atención.',
    },
    {
      step: '03',
      title: 'Gestiona solicitudes desde tu panel',
      description:
        'Atiende reservas de clases, mentorías o solicitudes de documentos jurídicos en un flujo claro y ordenado.',
    },
  ],
};

export const ORBI_LAWYER_BENEFITS = [
  {
    title: 'Autonomía total sobre tarifas y agenda',
    description:
      'Tú decides el valor de tus clases, asesorías o minutas y defines únicamente los horarios en los que deseas atender.',
  },
  {
    title: 'Entorno virtual pensado para enseñar Derecho',
    description:
      'Trabaja con pizarra interactiva, notas estructuradas y bandeja documental sin depender de herramientas dispersas.',
  },
  {
    title: 'Proyección académica y comunitaria',
    description:
      'Lidera círculos de estudio, talleres y seminarios para compartir tu criterio jurídico con nuevas generaciones.',
  },
];

export const ORBI_FAQ: InstitutionalFaqItem[] = [
  {
    question: '¿Cómo funciona actualmente la plataforma ORBI?',
    answer:
      'ORBI está en fase de preparación y apertura inicial. Ya puedes explorar la arquitectura completa de la plataforma, recorrer los paneles de estudiante y abogado, probar el aula virtual y enviar solicitudes de documentos o configurar tu borrador de perfil.',
  },
  {
    question: '¿Ya hay abogados o profesores disponibles para reservar?',
    answer:
      'Todavía no publicamos perfiles ni estadísticas de profesionales porque estamos en proceso de incorporación y verificación. No mostramos información ficticia: a medida que se vinculen abogados reales aparecerán en el directorio.',
  },
  {
    question: '¿Qué puedo ofrecer como abogado en ORBI?',
    answer:
      'Podrás impartir clases virtuales individuales o grupales, brindar mentorías a estudiantes o colegas, atender asesorías jurídicas y redactar o revisar documentos y minutas.',
  },
  {
    question: '¿Necesito experiencia previa dictando clases?',
    answer:
      'No es obligatorio haber sido docente universitario. Valoramos el ejercicio profesional riguroso, la claridad pedagógica y la verificación de tu tarjeta profesional vigente.',
  },
];

export const ORBI_LAWYER_FAQ: InstitutionalFaqItem[] = [
  {
    question: '¿Cómo funciona la autonomía de tarifas y horarios?',
    answer:
      'En tu panel defines libremente tus días y franjas de atención, el valor orientativo por hora y el alcance de cada clase o servicio jurídico.',
  },
  {
    question: '¿Qué documentos se requieren para la verificación profesional?',
    answer:
      'Al habilitar el directorio público se validará tu identidad, formación académica y número de tarjeta profesional vigente antes de publicar tu ficha.',
  },
  {
    question: '¿Qué modalidades puedo preparar desde ahora en el panel?',
    answer:
      'Puedes estructurar borradores de clases individuales o grupales, servicios de asesoría o mentoría, líneas de redacción documental y tu agenda semanal.',
  },
  {
    question: '¿Necesito experiencia previa como docente universitario?',
    answer:
      'No. Valoramos la práctica jurídica rigurosa, la capacidad de explicar casos reales y el acompañamiento ético a estudiantes y colegas.',
  },
];
