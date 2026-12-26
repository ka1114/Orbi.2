import { count, eq } from 'drizzle-orm';
import { db } from './index.ts';
import {
  availabilitySlots,
  communityComments,
  communityPosts,
  courseModules,
  courses,
  lawyerProfiles,
  legalDocumentTemplates,
  lessons,
  services,
  users,
} from './schema.ts';

let seedPromise: Promise<void> | null = null;

export async function ensureSeeded(): Promise<void> {
  if (seedPromise) return seedPromise;
  seedPromise = runSeed().catch((err) => {
    seedPromise = null;
    console.error('Seed check error:', err);
  });
  return seedPromise;
}

async function runSeed(): Promise<void> {
  const existingCourses = await db.select({ value: count() }).from(courses);
  if ((existingCourses[0]?.value ?? 0) > 0) {
    return;
  }

  // 1. Seed Demo Verified Colombian Lawyers (clearly tagged as sample mentors)
  const demoLawyers = [
    {
      uid: 'seed-lawyer-catalina-01',
      email: 'catalina.restrepo@orbi.demo.co',
      fullName: 'Dra. Catalina Restrepo Vélez',
      role: 'lawyer',
      avatarUrl: '/src/assets/images/lawyer_portrait_catalina_1797450209938.jpg',
      profile: {
        slug: 'catalina-restrepo-velez',
        headline: 'Especialista en Derecho Constitucional, Tutelas y Litigio Estratégico',
        bio: 'Abogada de la Universidad de los Andes con Maestría en Derecho Constitucional. Más de 11 años acompañando a estudiantes en preparatorios de Derecho Público, clínica jurídica de acciones de tutela y técnica de argumentación ante altas cortes.',
        specialties: ['Derecho Constitucional', 'Derecho Administrativo', 'Derecho Procesal'],
        experienceYears: 11,
        education: 'Universidad de los Andes · Maestría en Derecho Público, Externado',
        languages: ['Español', 'Inglés'],
        professionalCardNumber: 'TP-248910 CSJ (Demo)',
        verificationStatus: 'verified',
        hourlyRateCop: 135000,
      },
      services: [
        {
          title: 'Mentoría en Acción de Tutela y Precedente Constitucional',
          category: 'Mentoría profesional',
          specialty: 'Derecho Constitucional',
          description: 'Revisión práctica de requisitos de procedibilidad, subsidiariedad, perjuicio irremediable y redacción de tutelas bajo jurisprudencia de la Corte Constitucional.',
          durationMinutes: 60,
          priceCop: 135000,
        },
        {
          title: 'Preparatorio Intensivo de Derecho Público',
          category: 'Clase particular',
          specialty: 'Derecho Constitucional',
          description: 'Simulacro oral y mapa conceptual de control de constitucionalidad, acciones públicas y estructura del Estado colombiano.',
          durationMinutes: 60,
          priceCop: 120000,
        },
        {
          title: 'Asesoría y Revisión de Derecho de Petición',
          category: 'Elaboración de documento',
          specialty: 'Derecho Administrativo',
          description: 'Acompañamiento para estructurar peticiones de interés general, particular o información conforme a la Ley 1755 de 2015.',
          durationMinutes: 45,
          priceCop: 95000,
        },
      ],
    },
    {
      uid: 'seed-lawyer-mateo-02',
      email: 'mateo.salazar@orbi.demo.co',
      fullName: 'Dr. Mateo Salazar Córdoba',
      role: 'lawyer',
      avatarUrl: '/src/assets/images/lawyer_portrait_mateo_1797450210256.jpg',
      profile: {
        slug: 'mateo-salazar-cordoba',
        headline: 'Abogado Penalista y Docente de Sistema Penal Acusatorio (Ley 906)',
        bio: 'Litigante en audiencias preliminares y juicio oral, egresado de la Universidad Nacional de Colombia. Enfocado en teoría del delito, técnica de interrogatorio y análisis práctico del Código Penal y Procedimiento Penal colombiano.',
        specialties: ['Derecho Penal', 'Derecho Procesal'],
        experienceYears: 9,
        education: 'Universidad Nacional de Colombia · Esp. Ciencias Penales y Criminológicas',
        languages: ['Español'],
        professionalCardNumber: 'TP-281442 CSJ (Demo)',
        verificationStatus: 'verified',
        hourlyRateCop: 145000,
      },
      services: [
        {
          title: 'Taller Práctico de Audiencias Preliminares (Ley 906)',
          category: 'Clase particular',
          specialty: 'Derecho Penal',
          description: 'Simulación de legalización de captura, formulación de imputación e imposición de medida de aseguramiento con retroalimentación directa.',
          durationMinutes: 60,
          priceCop: 145000,
        },
        {
          title: 'Mentoría en Teoría del Delito y Tipicidad',
          category: 'Mentoría profesional',
          specialty: 'Derecho Penal',
          description: 'Resolución de casos complejos sobre dolo eventual, autoría y participación, y causales de ausencia de responsabilidad.',
          durationMinutes: 60,
          priceCop: 130000,
        },
      ],
    },
    {
      uid: 'seed-lawyer-valeria-03',
      email: 'valeria.mendoza@orbi.demo.co',
      fullName: 'Dra. Valeria Mendoza Parra',
      role: 'lawyer',
      avatarUrl: '/src/assets/images/lawyer_portrait_valeria_1797450210292.jpg',
      profile: {
        slug: 'valeria-mendoza-parra',
        headline: 'Especialista en Derecho Laboral, Contratos y Derecho Comercial',
        bio: 'Consultora empresarial y docente universitaria de la Pontificia Universidad Javeriana. Acompaña a estudiantes y jóvenes abogados en contratación civil, laboral y estructuración de minutas societarias.',
        specialties: ['Derecho Laboral', 'Derecho Comercial', 'Derecho Civil'],
        experienceYears: 8,
        education: 'Pontificia Universidad Javeriana · Esp. Derecho Laboral y Seguridad Social',
        languages: ['Español', 'Inglés'],
        professionalCardNumber: 'TP-309115 CSJ (Demo)',
        verificationStatus: 'verified',
        hourlyRateCop: 115000,
      },
      services: [
        {
          title: 'Redacción y Revisión de Contratos Civiles y Laborales',
          category: 'Elaboración de documento',
          specialty: 'Derecho Laboral',
          description: 'Análisis de cláusulas esenciales, prevención de contrato realidad y liquidación de prestaciones sociales según el CST.',
          durationMinutes: 60,
          priceCop: 115000,
        },
        {
          title: 'Asesoría en Constitución de SAS y Contratos Comerciales',
          category: 'Asesoría jurídica',
          specialty: 'Derecho Comercial',
          description: 'Guía práctica sobre estatutos de Sociedades por Acciones Simplificadas (Ley 1258) y pactos entre socios.',
          durationMinutes: 60,
          priceCop: 125000,
        },
      ],
    },
  ];

  const insertedLawyers: Record<string, number> = {};

  for (const l of demoLawyers) {
    const existing = await db.select().from(users).where(eq(users.uid, l.uid)).limit(1);
    let userId = existing[0]?.id;
    if (!userId) {
      const [created] = await db
        .insert(users)
        .values({
          uid: l.uid,
          email: l.email,
          fullName: l.fullName,
          role: 'lawyer',
          avatarUrl: l.avatarUrl,
        })
        .returning();
      userId = created.id;

      await db.insert(lawyerProfiles).values({
        userId,
        slug: l.profile.slug,
        headline: l.profile.headline,
        bio: l.profile.bio,
        specialties: l.profile.specialties,
        experienceYears: l.profile.experienceYears,
        education: l.profile.education,
        languages: l.profile.languages,
        professionalCardNumber: l.profile.professionalCardNumber,
        verificationStatus: l.profile.verificationStatus,
        hourlyRateCop: l.profile.hourlyRateCop,
        isPublic: true,
      });

      for (const svc of l.services) {
        await db.insert(services).values({
          lawyerId: userId,
          title: svc.title,
          category: svc.category,
          specialty: svc.specialty,
          description: svc.description,
          durationMinutes: svc.durationMinutes,
          priceCop: svc.priceCop,
          modality: 'Virtual (Classroom ORBI)',
          isActive: true,
        });
      }

      // Weekly Mon-Fri availability slots
      for (const day of [1, 2, 3, 4, 5]) {
        await db.insert(availabilitySlots).values([
          { lawyerId: userId, dayOfWeek: day, startTime: '09:00', endTime: '12:00', isBlocked: false },
          { lawyerId: userId, dayOfWeek: day, startTime: '14:00', endTime: '18:00', isBlocked: false },
        ]);
      }
    }
    insertedLawyers[l.profile.slug] = userId;
  }

  // 2. Seed Courses with Modules and Lessons
  const seedCoursesData = [
    {
      slug: 'accion-de-tutela-y-derecho-constitucional',
      title: 'Acción de Tutela y Litigio Constitucional en Colombia',
      description: 'Domina la estructura argumentativa, los requisitos de procedibilidad y el análisis de precedentes de la Corte Constitucional para litigar y aprobar preparatorios de Derecho Público.',
      area: 'Derecho Constitucional',
      level: 'Intermedio',
      durationLabel: '6 horas · 3 módulos',
      priceCop: 0,
      coverUrl: '/src/assets/images/course_constitutional_cover_1797450211782.jpg',
      instructorId: insertedLawyers['catalina-restrepo-velez'],
      instructorName: 'Dra. Catalina Restrepo Vélez',
      syllabus: [
        'Fundamentos del Art. 86 C.P. y Decreto 2591 de 1991',
        'Test de inmediatez y subsidiariedad frente a otros medios judiciales',
        'Tutela contra providencias judiciales: causales genéricas y específicas',
        'Redacción efectiva de hechos, pretensiones y medida provisional',
      ],
      modules: [
        {
          title: 'Módulo 1. Procedibilidad y Marco Normativo',
          description: 'Criterios constitucionales de legitimación, inmediatez y subsidiariedad.',
          lessons: [
            {
              title: '1.1 Naturaleza residual y derechos fundamentales',
              durationMinutes: 25,
              contentMarkdown: `La acción de tutela consagrada en el artículo 86 de la Constitución Política de 1991 constituye un mecanismo preferente y sumario para la protección inmediata de los derechos constitucionales fundamentales.\n\n### Puntos clave de análisis\n- **Legitimación por activa**: Titular del derecho, representante legal, apoderado judicial o agente oficioso cuando el titular no esté en condiciones de promover su propia defensa.\n- **Legitimación por pasiva**: Autoridades públicas y particulares en los casos del artículo 42 del Decreto 2591 de 1991 (prestación de servicios públicos, subordinación o indefensión).\n- **Subsidiariedad**: Procede cuando no existe otro medio de defensa judicial idóneo y eficaz, o como mecanismo transitorio para evitar un perjuicio irremediable (inminente, urgente, grave e impostergable).`,
              resourceTitle: 'Guía rápida Decreto 2591 de 1991',
              resourceSummary: 'Checklist de verificación de legitimación, inmediatez y subsidiariedad antes de radicar tutela.',
            },
            {
              title: '1.2 Medida provisional y competencia territorial',
              durationMinutes: 20,
              contentMarkdown: `El artículo 7 del Decreto 2591 de 1991 faculta al juez constitucional para decretar medidas provisionales desde la presentación de la solicitud cuando resulte necesario y urgente proteger el derecho.\n\n### Reglas de reparto (Decreto 333 de 2021)\n- Factor territorial a prevención: lugar donde ocurrió la vulneración o donde se producen sus efectos.\n- Las reglas del Decreto 333 de 2021 son reglas administrativas de reparto y no alteran la competencia constitucional a prevención.`,
              resourceTitle: 'Cuadro comparativo Decreto 333 de 2021',
              resourceSummary: 'Resumen de autoridades competentes por tipo de entidad accionada.',
            },
          ],
        },
        {
          title: 'Módulo 2. Redacción Práctica y Precedente',
          description: 'Construcción sólida de escritos de tutela e impugnación.',
          lessons: [
            {
              title: '2.1 Estructura de hechos, pretensiones y pruebas',
              durationMinutes: 30,
              contentMarkdown: `Un escrito de tutela claro evita que el juez niegue el amparo por falta de soporte fáctico.\n\n### Orden recomendado\n1. Identificación precisa de accionante y accionado.\n2. Relato cronológico numerado de hechos relevantes.\n3. Derechos fundamentales vulnerados o amenazados.\n4. Justificación concreta de inmediatez y subsidiariedad.\n5. Juramento de no haber presentado otra tutela por los mismos hechos (Art. 37 D. 2591/91).`,
              resourceTitle: 'Esquema de demanda de tutela anotado',
              resourceSummary: 'Estructura comentada sección por sección para casos de salud y petición.',
            },
          ],
        },
      ],
    },
    {
      slug: 'contratos-civiles-y-comerciales-practicos',
      title: 'Teoría y Práctica de Contratos Civiles y Comerciales',
      description: 'Aprende a redactar, interpretar y auditar cláusulas esenciales en contratos de arrendamiento, prestación de servicios, compraventa y mandatos bajo el Código Civil y Código de Comercio.',
      area: 'Derecho Civil',
      level: 'Básico',
      durationLabel: '5 horas · 2 módulos',
      priceCop: 0,
      coverUrl: '/src/assets/images/course_civil_contracts_cover_1797450212021.jpg',
      instructorId: insertedLawyers['valeria-mendoza-parra'],
      instructorName: 'Dra. Valeria Mendoza Parra',
      syllabus: [
        'Elementos esenciales, naturales y accidentales (Art. 1501 C.C.)',
        'Cláusula penal, arras y condición resolutoria tácita',
        'Arrendamiento de vivienda urbana (Ley 820 de 2003) vs. local comercial',
        'Errores frecuentes en contratos de prestación de servicios',
      ],
      modules: [
        {
          title: 'Módulo 1. Arquitectura Contractual Colombiana',
          description: 'Requisitos de existencia y validez del negocio jurídico.',
          lessons: [
            {
              title: '1.1 Capacidad, consentimiento, objeto y causa lícita',
              durationMinutes: 25,
              contentMarkdown: `Todo contrato legalmente celebrado es una ley para los contratantes (Art. 1602 del Código Civil).\n\n### Verificación previa a la firma\n- **Existencia**: Consentimiento, objeto y solemnidades ad substantiam actus cuando la ley las exige.\n- **Validez**: Capacidad legal (Ley 1996 de 2019), consentimiento libre de vicios (error, fuerza, dolo), objeto lícito y causa lícita.\n- **Cláusulas accidentales clave**: Cláusula penal (Art. 1592 C.C.), mérito ejecutivo y cláusula compromisoria.`,
              resourceTitle: 'Matriz de revisión de contratos',
              resourceSummary: 'Lista de verificación de 12 cláusulas indispensables en minutas civiles.',
            },
            {
              title: '1.2 Arrendamiento de vivienda urbana vs. comercial',
              durationMinutes: 25,
              contentMarkdown: `Diferencias prácticas entre la Ley 820 de 2003 y los artículos 518 a 524 del Código de Comercio.\n\n- En vivienda urbana el reajuste anual del canon está limitado al IPC del año calendario inmediatamente anterior.\n- En locales comerciales opera el derecho de renovación después de dos años consecutivos con el mismo establecimiento de comercio.`,
              resourceTitle: 'Comparativo Ley 820 vs. Código de Comercio',
              resourceSummary: 'Tabla comparativa de plazos de desahucio, renovación e incrementos.',
            },
          ],
        },
      ],
    },
    {
      slug: 'audiencias-sistema-penal-acusatorio',
      title: 'Litigación en Audiencias del Sistema Penal Acusatorio',
      description: 'Recorrido técnico por la Ley 906 de 2004: desde los actos urgentes y audiencias preliminares ante juez de control de garantías hasta la teoría del caso en juicio oral.',
      area: 'Derecho Penal',
      level: 'Avanzado',
      durationLabel: '7 horas · 2 módulos',
      priceCop: 89000,
      coverUrl: null,
      instructorId: insertedLawyers['mateo-salazar-cordoba'],
      instructorName: 'Dr. Mateo Salazar Córdoba',
      syllabus: [
        'Control de legalidad de captura y registro',
        'Formulación de imputación y aceptación de cargos',
        'Requisitos de la medida de aseguramiento (Art. 308 CPP)',
        'Descubrimiento probatorio en audiencia preparatoria',
      ],
      modules: [
        {
          title: 'Módulo 1. Audiencias Preliminares ante Control de Garantías',
          description: 'Control constitucional y legal de la investigación penal.',
          lessons: [
            {
              title: '1.1 Legalización de captura y formulación de imputación',
              durationMinutes: 35,
              contentMarkdown: `En las audiencias preliminares concentradas, la defensa verifica el cumplimiento estricto de las 36 horas constitucionales y los derechos del capturado (Art. 303 CPP).\n\n### Estándar de la imputación\n- Relación clara y sucinta de los hechos jurídicamente relevantes (no transcripción de denuncias o entrevistas).\n- Individualización plena del indiciado.\n- Posibilidad de allanamiento con rebaja punitiva (Art. 351 CPP).`,
              resourceTitle: 'Guión de intervención defensiva en captura',
              resourceSummary: 'Preguntas clave para auditar cadena de custodia y trato digno.',
            },
          ],
        },
      ],
    },
    {
      slug: 'contratacion-laboral-y-prestaciones',
      title: 'Derecho Laboral Individual y Liquidación de Prestaciones',
      description: 'Aprende a diferenciar contrato laboral y prestación de servicios, calcular cesantías, intereses, prima y vacaciones, y prevenir riesgos de contrato realidad.',
      area: 'Derecho Laboral',
      level: 'Básico',
      durationLabel: '4 horas · 2 módulos',
      priceCop: 0,
      coverUrl: null,
      instructorId: insertedLawyers['valeria-mendoza-parra'],
      instructorName: 'Dra. Valeria Mendoza Parra',
      syllabus: [
        'Los 3 elementos del contrato de trabajo (Art. 23 CST)',
        'Contratos a término fijo, indefinido y obra o labor',
        'Fórmulas de liquidación de prestaciones sociales',
        'Justas causas de terminación y debido proceso disciplinario',
      ],
      modules: [
        {
          title: 'Módulo 1. Contrato Realidad y Modalidades',
          description: 'Principio de primacía de la realidad sobre las formas.',
          lessons: [
            {
              title: '1.1 Subordinación jurídica y contrato de trabajo',
              durationMinutes: 25,
              contentMarkdown: `Conforme al artículo 23 del Código Sustantivo del Trabajo y al artículo 53 de la Constitución, siempre que concurran actividad personal, subordinación continuada y salario, existe contrato de trabajo sin importar el nombre que las partes le asignen.`,
              resourceTitle: 'Calculadora de fórmulas CST',
              resourceSummary: 'Fórmulas legales vigentes para prima, cesantías, intereses y vacaciones.',
            },
          ],
        },
      ],
    },
  ];

  for (const c of seedCoursesData) {
    const [createdCourse] = await db
      .insert(courses)
      .values({
        slug: c.slug,
        title: c.title,
        description: c.description,
        area: c.area,
        level: c.level,
        durationLabel: c.durationLabel,
        priceCop: c.priceCop,
        coverUrl: c.coverUrl,
        instructorId: c.instructorId,
        instructorName: c.instructorName,
        syllabus: c.syllabus,
      })
      .returning();

    for (let mIdx = 0; mIdx < c.modules.length; mIdx++) {
      const m = c.modules[mIdx];
      const [createdModule] = await db
        .insert(courseModules)
        .values({
          courseId: createdCourse.id,
          orderIndex: mIdx + 1,
          title: m.title,
          description: m.description,
        })
        .returning();

      for (let lIdx = 0; lIdx < m.lessons.length; lIdx++) {
        const ls = m.lessons[lIdx];
        await db.insert(lessons).values({
          moduleId: createdModule.id,
          orderIndex: lIdx + 1,
          title: ls.title,
          durationMinutes: ls.durationMinutes,
          contentMarkdown: ls.contentMarkdown,
          resourceTitle: ls.resourceTitle,
          resourceSummary: ls.resourceSummary,
        });
      }
    }
  }

  // 3. Seed Colombian Legal Document Templates (4 Categories)
  const templates: Array<typeof legalDocumentTemplates.$inferInsert> = [
    {
      slug: 'derecho-peticion-interes-particular',
      title: 'Derecho de Petición en Interés Particular',
      category: 'Derechos de petición',
      docType: 'Solicitud formal (Art. 23 C.P. · Ley 1755/2015)',
      description: 'Modelo estructurado para elevar solicitudes respetuosas ante autoridades públicas o particulares que presten servicios públicos, con término legal de 15 días hábiles.',
      reviewedBy: 'Dra. Catalina Restrepo Vélez · TP-248910',
      updatedLabel: 'Actualizado 2026',
      disclaimer: 'Modelo orientativo redactado conforme a la Ley 1755 de 2015 en Colombia. No sustituye asesoría jurídica personalizada para casos litigiosos o plazos perentorios.',
      fieldsSchema: [
        { key: 'ciudad', label: 'Ciudad y fecha', placeholder: 'Bogotá D.C., 16 de diciembre de 2026', type: 'text', required: true },
        { key: 'destinatario', label: 'Entidad o destinatario', placeholder: 'Secretaría Distrital de Movilidad / EPS Sanitas', type: 'text', required: true },
        { key: 'solicitante', label: 'Nombre completo del peticionario', placeholder: 'Nombre y apellidos completos', type: 'text', required: true },
        { key: 'cedula', label: 'Número de cédula de ciudadanía', placeholder: 'C.C. 1.020.000.000 de Bogotá', type: 'text', required: true },
        { key: 'hechos', label: 'Hechos que motivan la petición', placeholder: 'Relate de manera cronológica los hechos concretos...', type: 'textarea', required: true },
        { key: 'peticion', label: 'Petición concreta', placeholder: 'Solicito respetuosamente que se sirva...', type: 'textarea', required: true },
        { key: 'correo', label: 'Correo electrónico de notificación', placeholder: 'usuario@correo.com', type: 'text', required: true },
      ],
      templateBody: `{{ciudad}}\n\nSeñores:\n{{destinatario}}\nE. S. D.\n\nRef.: Derecho de Petición en Interés Particular (Art. 23 C.P. y Ley 1755 de 2015)\n\nYo, {{solicitante}}, mayor de edad, identificado(a) con {{cedula}}, actuando en nombre propio y en ejercicio del derecho fundamental de petición consagrado en el artículo 23 de la Constitución Política de Colombia y regulado por la Ley 1755 de 2015, me dirijo respetuosamente a su despacho con fundamento en los siguientes:\n\nI. HECHOS\n{{hechos}}\n\nII. PETICIÓN\nCon base en lo anterior, solicito respetuosamente:\n{{peticion}}\n\nIII. FUNDAMENTOS DE DERECHO\nSustento la presente solicitud en el artículo 23 de la Constitución Política de Colombia y en los artículos 13 y siguientes de la Ley 1437 de 2011 (CPACA), sustituidos por la Ley 1755 de 2015, recordando el término legal de quince (15) días hábiles para dar respuesta de fondo, clara, precisa y congruente.\n\nIV. NOTIFICACIONES\nAutorizo recibir respuesta y notificaciones al correo electrónico: {{correo}}.\n\nAtentamente,\n\n_______________________________\n{{solicitante}}\n{{cedula}}`,
    },
    {
      slug: 'derecho-peticion-informacion-documentos',
      title: 'Derecho de Petición de Información y Copias',
      category: 'Derechos de petición',
      docType: 'Solicitud documental (Término 10 días hábiles)',
      description: 'Formato para requerir documentos, certificaciones o expedientes administrativos conforme al artículo 14 numeral 1 de la Ley 1755 de 2015.',
      reviewedBy: 'Dra. Catalina Restrepo Vélez · TP-248910',
      updatedLabel: 'Actualizado 2026',
      disclaimer: 'Modelo orientativo según el término de 10 días hábiles del Art. 14 de la Ley 1755 de 2015. Verifique si la información solicitada está sujeta a reserva legal.',
      fieldsSchema: [
        { key: 'ciudad', label: 'Ciudad y fecha', placeholder: 'Medellín, 16 de diciembre de 2026', type: 'text', required: true },
        { key: 'destinatario', label: 'Entidad o archivo destinatario', placeholder: 'Alcaldía / Ministerio / Entidad obligada', type: 'text', required: true },
        { key: 'solicitante', label: 'Nombre del solicitante', placeholder: 'Nombre completo', type: 'text', required: true },
        { key: 'cedula', label: 'Documento de identidad', placeholder: 'C.C. ...', type: 'text', required: true },
        { key: 'documentos', label: 'Documentos o información solicitada', placeholder: 'Copia del expediente, resolución o certificación...', type: 'textarea', required: true },
        { key: 'correo', label: 'Correo electrónico de envío', placeholder: 'correo@ejemplo.com', type: 'text', required: true },
      ],
      templateBody: `{{ciudad}}\n\nSeñores:\n{{destinatario}}\nAtención: Oficina de Atención al Ciudadano / Archivo\n\nRef.: Petición de Documentos e Información Pública (Art. 14 num. 1 Ley 1755 de 2015)\n\nYo, {{solicitante}}, identificado(a) con {{cedula}}, con fundamento en los artículos 23 y 74 de la Constitución Política, la Ley 1712 de 2014 y el artículo 14 numeral 1 de la Ley 1755 de 2015, solicito respetuosamente copia digital de la siguiente documentación:\n\n{{documentos}}\n\nDe conformidad con el artículo 14 numeral 1 de la Ley 1755 de 2015, el término legal para resolver las peticiones de documentos e información es de diez (10) días hábiles siguientes a su recepción.\n\nSolicito envío en formato digital al correo: {{correo}}.\n\nAtentamente,\n\n_______________________________\n{{solicitante}}\n{{cedula}}`,
    },
    {
      slug: 'derecho-peticion-consulta',
      title: 'Derecho de Petición de Consulta',
      category: 'Derechos de petición',
      docType: 'Consulta normativa o técnica (Término 30 días hábiles)',
      description: 'Dirigido a autoridades públicas para obtener conceptos jurídicos o técnicos sobre materias a su cargo (Art. 14 num. 2 y Art. 28 Ley 1755 de 2015).',
      reviewedBy: 'Dra. Catalina Restrepo Vélez · TP-248910',
      updatedLabel: 'Actualizado 2026',
      disclaimer: 'Los conceptos emitidos en respuesta a peticiones de consulta no son de obligatorio cumplimiento o ejecución salvo disposición legal expresa (Art. 28 CPACA).',
      fieldsSchema: [
        { key: 'ciudad', label: 'Ciudad y fecha', placeholder: 'Bogotá D.C., 16 de diciembre de 2026', type: 'text', required: true },
        { key: 'entidad', label: 'Autoridad competente', placeholder: 'Ministerio del Trabajo / Superintendencia de Sociedades', type: 'text', required: true },
        { key: 'solicitante', label: 'Nombre del consultante', placeholder: 'Nombre completo', type: 'text', required: true },
        { key: 'cedula', label: 'Identificación', placeholder: 'C.C. ...', type: 'text', required: true },
        { key: 'problema', label: 'Problema jurídico o consulta planteada', placeholder: 'Describa la duda normativa o interpretativa...', type: 'textarea', required: true },
        { key: 'correo', label: 'Correo de notificación', placeholder: 'correo@ejemplo.com', type: 'text', required: true },
      ],
      templateBody: `{{ciudad}}\n\nSeñores:\n{{entidad}}\nOficina Asesora Jurídica\n\nRef.: Derecho de Petición en Modalidad de Consulta (Art. 14 num. 2 Ley 1755 de 2015)\n\n{{solicitante}}, identificado(a) con {{cedula}}, me dirijo respetuosamente a ustedes para formular consulta jurídica sobre las materias de su competencia:\n\nOBJETO DE LA CONSULTA\n{{problema}}\n\nAgradezco que el concepto sea remitido dentro del término legal de treinta (30) días hábiles al correo electrónico {{correo}}.\n\nAtentamente,\n\n_______________________________\n{{solicitante}}\n{{cedula}}`,
    },
    {
      slug: 'accion-de-tutela-salud',
      title: 'Acción de Tutela por Derecho Fundamental a la Salud',
      category: 'Acciones de tutela',
      docType: 'Acción constitucional (Art. 86 C.P. · Ley 1751/2015)',
      description: 'Modelo para exigir autorización de medicamentos, procedimientos, citas prioritarias o continuidad en tratamientos médicos frente a EPS.',
      reviewedBy: 'Dra. Catalina Restrepo Vélez · TP-248910',
      updatedLabel: 'Actualizado 2026',
      disclaimer: 'Modelo orientativo de Acción de Tutela en Colombia. Adjunte historia clínica, orden médica vigente y negación o silencio de la EPS. Se recomienda revisión previa por profesional.',
      fieldsSchema: [
        { key: 'ciudad', label: 'Ciudad de radicación', placeholder: 'Bogotá D.C.', type: 'text', required: true },
        { key: 'accionante', label: 'Nombre del accionante / paciente', placeholder: 'Nombre completo', type: 'text', required: true },
        { key: 'cedula', label: 'Cédula del accionante', placeholder: 'C.C. ...', type: 'text', required: true },
        { key: 'eps', label: 'EPS o entidad accionada', placeholder: 'EPS Sura / Nueva EPS / Sanitas', type: 'text', required: true },
        { key: 'diagnostico', label: 'Diagnóstico y servicio médico ordenado', placeholder: 'Diagnóstico médico y procedimiento o medicamento prescrito...', type: 'textarea', required: true },
        { key: 'hechos', label: 'Hechos y barreras de acceso', placeholder: 'Fechas de orden médica, solicitud ante EPS y falta de autorización...', type: 'textarea', required: true },
        { key: 'correo', label: 'Correo electrónico de notificaciones', placeholder: 'correo@ejemplo.com', type: 'text', required: true },
      ],
      templateBody: `Señor(a)\nJUEZ CONSTITUCIONAL DE {{ciudad}} (REPARTO)\nE. S. D.\n\nRef.: Acción de Tutela con Medida Provisional\nAccionante: {{accionante}}\nAccionada: {{eps}}\n\n{{accionante}}, mayor de edad, identificado(a) con {{cedula}}, interpongo ACCIÓN DE TUTELA en contra de {{eps}} por la vulneración de mis derechos fundamentales a la salud (Ley Estatutaria 1751 de 2015), a la vida digna y a la seguridad social.\n\nI. HECHOS\n1. Diagnóstico y prescripción médica: {{diagnostico}}.\n2. Barreras administrativas presentadas: {{hechos}}.\n\nII. SOLICITUD DE MEDIDA PROVISIONAL (Art. 7 Decreto 2591 de 1991)\nSolicito ordenar de manera inmediata a {{eps}} garantizar el servicio médico prescrito mientras se profiere fallo de fondo, evitando un perjuicio irremediable.\n\nIII. PRETENSIONES\n1. Tutelar el derecho fundamental a la salud y a la vida digna.\n2. Ordenar a {{eps}} autorizar y materializar de forma integral y oportuna: {{diagnostico}}.\n\nIV. JURAMENTO\nBajo la gravedad del juramento manifiesto que no he interpuesto otra acción de tutela por estos mismos hechos (Art. 37 D. 2591/91).\n\nNotificaciones: {{correo}}.\n\nAtentamente,\n\n_______________________________\n{{accionante}}\n{{cedula}}`,
    },
    {
      slug: 'accion-de-tutela-peticion',
      title: 'Acción de Tutela por Vulneración al Derecho de Petición',
      category: 'Acciones de tutela',
      docType: 'Acción constitucional (Art. 23 y 86 C.P.)',
      description: 'Para casos en que han vencido los 15 días hábiles (o 10/30 según modalidad) sin obtener respuesta de fondo a un derecho de petición radicado.',
      reviewedBy: 'Dra. Catalina Restrepo Vélez · TP-248910',
      updatedLabel: 'Actualizado 2026',
      disclaimer: 'Modelo orientativo. Debe anexar copia del derecho de petición y constancia de radicación con fecha legible para acreditar el vencimiento del término legal.',
      fieldsSchema: [
        { key: 'ciudad', label: 'Ciudad de reparto', placeholder: 'Cali', type: 'text', required: true },
        { key: 'accionante', label: 'Accionante', placeholder: 'Nombre completo', type: 'text', required: true },
        { key: 'cedula', label: 'Cédula', placeholder: 'C.C. ...', type: 'text', required: true },
        { key: 'accionado', label: 'Entidad o particular accionado', placeholder: 'Nombre de la entidad', type: 'text', required: true },
        { key: 'fechaRadicacion', label: 'Fecha de radicación de la petición', placeholder: '10 de noviembre de 2026', type: 'text', required: true },
        { key: 'resumenPeticion', label: 'Resumen de lo solicitado', placeholder: 'Indique qué solicitó y el número de radicado si existe...', type: 'textarea', required: true },
        { key: 'correo', label: 'Correo de notificaciones', placeholder: 'correo@ejemplo.com', type: 'text', required: true },
      ],
      templateBody: `Señor(a)\nJUEZ CONSTITUCIONAL DE {{ciudad}} (REPARTO)\nE. S. D.\n\nRef.: Acción de Tutela por vulneración al Derecho Fundamental de Petición\nAccionante: {{accionante}}\nAccionado: {{accionado}}\n\n{{accionante}}, identificado(a) con {{cedula}}, acudo ante su despacho para interponer ACCIÓN DE TUTELA contra {{accionado}} por vulneración de mi derecho fundamental de petición (Art. 23 C.P.).\n\nI. HECHOS\n1. El día {{fechaRadicacion}} radiqué derecho de petición ante {{accionado}} solicitando: {{resumenPeticion}}.\n2. A la fecha de presentación de esta tutela han transcurrido más de los términos previstos en el artículo 14 de la Ley 1755 de 2015 sin recibir respuesta de fondo, clara y congruente.\n\nII. PRETENSIÓN\nOrdenar a {{accionado}} que en el término perentorio de 48 horas emita y notifique respuesta de fondo a la petición radicada el {{fechaRadicacion}}.\n\nBajo la gravedad del juramento declaro no haber interpuesto otra tutela por los mismos hechos.\nNotificaciones: {{correo}}.\n\n_______________________________\n{{accionante}}\n{{cedula}}`,
    },
    {
      slug: 'contrato-prestacion-servicios',
      title: 'Contrato de Prestación de Servicios Profesionales',
      category: 'Contratos',
      docType: 'Contrato civil / comercial (Art. 2063 C.C.)',
      description: 'Minuta base para vinculación autónoma e independiente sin subordinación laboral, con cláusulas de entregables, honorarios, propiedad intelectual y confidencialidad.',
      reviewedBy: 'Dra. Valeria Mendoza Parra · TP-309115',
      updatedLabel: 'Actualizado 2026',
      disclaimer: 'Recuerde que en Colombia prima la realidad sobre las formas (Art. 53 C.P.). Si existe subordinación continuada, horario impuesto o dependencia laboral, este contrato no sustituye un contrato laboral.',
      fieldsSchema: [
        { key: 'contratante', label: 'Nombre o razón social del Contratante', placeholder: 'Empresa o persona natural', type: 'text', required: true },
        { key: 'nitContratante', label: 'NIT o Cédula del Contratante', placeholder: 'NIT 900.000.000-1', type: 'text', required: true },
        { key: 'contratista', label: 'Nombre del Contratista', placeholder: 'Nombre del profesional', type: 'text', required: true },
        { key: 'ccContratista', label: 'Cédula del Contratista', placeholder: 'C.C. ...', type: 'text', required: true },
        { key: 'objeto', label: 'Objeto y alcance de los servicios', placeholder: 'Descripción detallada de entregables y actividades...', type: 'textarea', required: true },
        { key: 'valor', label: 'Valor total de honorarios (COP)', placeholder: '$4.500.000 COP', type: 'text', required: true },
        { key: 'plazo', label: 'Plazo de ejecución', placeholder: 'Tres (3) meses a partir de la firma', type: 'text', required: true },
        { key: 'ciudad', label: 'Ciudad de ejecución', placeholder: 'Bogotá D.C.', type: 'text', required: true },
      ],
      templateBody: `CONTRATO DE PRESTACIÓN DE SERVICIOS PROFESIONALES\n\nEntre {{contratante}}, identificado(a) con {{nitContratante}} (en adelante EL CONTRATANTE), y {{contratista}}, identificado(a) con {{ccContratista}} (en adelante EL CONTRATISTA), celebramos el presente Contrato de Prestación de Servicios Profesionales regido por las leyes civiles y comerciales de Colombia:\n\nPRIMERA. OBJETO: EL CONTRATISTA se obliga de manera autónoma e independiente a prestar en favor de EL CONTRATANTE los siguientes servicios: {{objeto}}.\n\nSEGUNDA. HONORARIOS Y FORMA DE PAGO: El valor total convenido es de {{valor}}, pagaderos previa presentación de cuenta de cobro o factura electrónica y acreditación de aportes al Sistema de Seguridad Social Integral conforme al Decreto 1273 de 2018.\n\nTERCERA. PLAZO: El término de ejecución será de {{plazo}}.\n\nCUARTA. AUTONOMÍA Y AUSENCIA DE RELACIÓN LABORAL: EL CONTRATISTA ejecutará el objeto con plena autonomía técnica, administrativa y financiera, sin sujeción a subordinación ni horario laboral.\n\nQUINTA. CONFIDENCIALIDAD: Las partes mantendrán reserva estricta sobre la información estratégica intercambiada.\n\nPara constancia se firma en {{ciudad}}.\n\nEL CONTRATANTE: _______________________     EL CONTRATISTA: _______________________\n{{contratante}}                               {{contratista}}`,
    },
    {
      slug: 'contrato-arrendamiento-vivienda-urbana',
      title: 'Contrato de Arrendamiento de Vivienda Urbana',
      category: 'Contratos',
      docType: 'Contrato civil (Ley 820 de 2003)',
      description: 'Modelo ajustado a la Ley 820 de 2003 con inventario, incremento máximo según IPC, prohibición de depósitos en dinero y causales legales de terminación.',
      reviewedBy: 'Dra. Valeria Mendoza Parra · TP-309115',
      updatedLabel: 'Actualizado 2026',
      disclaimer: 'Conforma la Ley 820 de 2003 en Colombia: está prohibido exigir depósitos en dinero efectivo para garantizar obligaciones del contrato de vivienda urbana (Art. 16).',
      fieldsSchema: [
        { key: 'arrendador', label: 'Nombre del Arrendador', placeholder: 'Nombre completo', type: 'text', required: true },
        { key: 'ccArrendador', label: 'Cédula del Arrendador', placeholder: 'C.C. ...', type: 'text', required: true },
        { key: 'arrendatario', label: 'Nombre del Arrendatario', placeholder: 'Nombre completo', type: 'text', required: true },
        { key: 'ccArrendatario', label: 'Cédula del Arrendatario', placeholder: 'C.C. ...', type: 'text', required: true },
        { key: 'direccion', label: 'Dirección y matrícula inmobiliaria del inmueble', placeholder: 'Calle 72 # 10-20 Apto 402, Bogotá D.C.', type: 'text', required: true },
        { key: 'canon', label: 'Canon mensual de arrendamiento (COP)', placeholder: '$2.200.000 COP', type: 'text', required: true },
        { key: 'termino', label: 'Término inicial de duración', placeholder: 'Doce (12) meses', type: 'text', required: true },
      ],
      templateBody: `CONTRATO DE ARRENDAMIENTO DE VIVIENDA URBANA (LEY 820 DE 2003)\n\nARRENDADOR: {{arrendador}} ({{ccArrendador}})\nARRENDATARIO: {{arrendatario}} ({{ccArrendatario}})\nINMUEBLE: {{direccion}}\n\nPRIMERA. OBJETO: EL ARRENDADOR entrega a título de arrendamiento para vivienda urbana el inmueble ubicado en {{direccion}}.\n\nSEGUNDA. CANON Y REAJUSTE: El canon mensual es de {{canon}}, pagadero dentro de los primeros cinco (5) días de cada mes. Cada doce (12) meses de ejecución podrá incrementarse hasta en el porcentaje del IPC del año calendario inmediatamente anterior (Art. 20 Ley 820/2003).\n\nTERCERA. DURACIÓN: {{termino}}, prorrogable automáticamente salvo preaviso escrito con tres (3) meses de antelación conforme al artículo 22 de la Ley 820 de 2003.\n\nCUARTA. SERVICIOS PÚBLICOS Y REPARACIONES: Estarán a cargo del arrendatario los servicios públicos domiciliarios y las reparaciones locativas; las necesarias corresponderán al arrendador.\n\nARRENDADOR: _______________________     ARRENDATARIO: _______________________`,
    },
    {
      slug: 'contrato-laboral-termino-fijo',
      title: 'Contrato Individual de Trabajo a Término Fijo',
      category: 'Contratos',
      docType: 'Contrato laboral (Art. 46 CST)',
      description: 'Minuta laboral colombiana con periodo de prueba, salario, jornada, afiliación integral al Sistema de Seguridad Social y preaviso de 30 días.',
      reviewedBy: 'Dra. Valeria Mendoza Parra · TP-309115',
      updatedLabel: 'Actualizado 2026',
      disclaimer: 'Modelo orientativo según el Código Sustantivo del Trabajo. Recuerde notificar por escrito con mínimo 30 días de anticipación la no prórroga del contrato a término fijo.',
      fieldsSchema: [
        { key: 'empleador', label: 'Razón social del Empleador', placeholder: 'Compañía S.A.S.', type: 'text', required: true },
        { key: 'trabajador', label: 'Nombre del Trabajador', placeholder: 'Nombre completo', type: 'text', required: true },
        { key: 'cargo', label: 'Cargo y funciones principales', placeholder: 'Asistente Jurídico', type: 'text', required: true },
        { key: 'salario', label: 'Salario mensual (COP)', placeholder: '$2.800.000 COP', type: 'text', required: true },
        { key: 'duracion', label: 'Duración del término fijo', placeholder: 'Seis (6) meses', type: 'text', required: true },
        { key: 'ciudad', label: 'Ciudad de prestación del servicio', placeholder: 'Bogotá D.C.', type: 'text', required: true },
      ],
      templateBody: `CONTRATO INDIVIDUAL DE TRABAJO A TÉRMINO FIJO (ART. 46 CST)\n\nEMPLEADOR: {{empleador}}\nTRABAJADOR: {{trabajador}}\nCARGO: {{cargo}}\nSALARIO MENSUAL: {{salario}}\nDURACIÓN: {{duracion}}\nLUGAR DE TRABAJO: {{ciudad}}\n\nPRIMERA. OBJETO: EL TRABAJADOR se obliga a prestar sus servicios personales y subordinados desempeñando el cargo de {{cargo}}.\n\nSEGUNDA. SALARIO Y SEGURIDAD SOCIAL: EL EMPLEADOR pagará un salario mensual de {{salario}} y efectuará los aportes legales a EPS, AFP, ARL y Caja de Compensación Familiar.\n\nTERCERA. PERIODO DE PRUEBA: Equivalente a la quinta parte del término inicial pactado, sin exceder dos (2) meses.\n\nCUARTA. PRÓRROGA: Si antes de los treinta (30) días previos al vencimiento ninguna parte notifica por escrito su determinación de no prorrogarlo, se entenderá renovado por un periodo igual (Art. 46 CST).\n\nEMPLEADOR: _______________________     TRABAJADOR: _______________________`,
    },
    {
      slug: 'poder-especial-amplio-suficiente',
      title: 'Poder Especial Amplio y Suficiente (Art. 74 CGP)',
      category: 'Minutas y documentos',
      docType: 'Mandato judicial (Art. 74 CGP · Ley 2213/2022)',
      description: 'Minuta de poder especial para actuación ante juzgados o entidades administrativas, apta para mensaje de datos conforme a la Ley 2213 de 2022.',
      reviewedBy: 'Dr. Mateo Salazar Córdoba · TP-281442',
      updatedLabel: 'Actualizado 2026',
      disclaimer: 'Si se otorga por mensaje de datos (Ley 2213/2022) debe enviarse desde el correo inscrito o del poderdante indicando el correo del apoderado registrado en el SIRNA; de lo contrario requiere presentación personal.',
      fieldsSchema: [
        { key: 'autoridad', label: 'Autoridad o Juzgado destinatario', placeholder: 'Señor Juez Civil del Circuito de Bogotá D.C. (Reparto)', type: 'text', required: true },
        { key: 'poderdante', label: 'Nombre del Poderdante', placeholder: 'Nombre completo', type: 'text', required: true },
        { key: 'ccPoderdante', label: 'Cédula del Poderdante', placeholder: 'C.C. ...', type: 'text', required: true },
        { key: 'apoderado', label: 'Nombre del Abogado Apoderado', placeholder: 'Abogado(a) titulado(a)', type: 'text', required: true },
        { key: 'tpApoderado', label: 'Tarjeta Profesional y correo SIRNA', placeholder: 'TP-000000 CSJ · abogado@correo.com', type: 'text', required: true },
        { key: 'asunto', label: 'Asunto u objeto específico del poder', placeholder: 'Iniciar y llevar hasta su terminación proceso ejecutivo / declarativo...', type: 'textarea', required: true },
      ],
      templateBody: `Señor(a)\n{{autoridad}}\nE. S. D.\n\nRef.: Otorgamiento de Poder Especial\n\n{{poderdante}}, mayor de edad, identificado(a) con {{ccPoderdante}}, por medio del presente escrito confiero PODER ESPECIAL, AMPLIO Y SUFICIENTE al(a) doctor(a) {{apoderado}}, abogado(a) en ejercicio con {{tpApoderado}}, para que en mi nombre y representación asuma el siguiente asunto:\n\n{{asunto}}\n\nMi apoderado(a) queda investido(a) de las facultades del artículo 77 del Código General del Proceso, en especial las de recibir, transigir, conciliar, desistir, sustituir y reasumir el presente poder.\n\nAtentamente,\n\n_______________________________          Acepto:\n{{poderdante}}                           {{apoderado}}\n{{ccPoderdante}}                         {{tpApoderado}}`,
    },
    {
      slug: 'memorial-impulso-procesal',
      title: 'Memorial de Impulso Procesal y Solicitud de Copias',
      category: 'Minutas y documentos',
      docType: 'Memorial judicial (CGP / CPACA)',
      description: 'Escrito breve dirigido al despacho judicial para solicitar impulso del trámite, fijación de fecha de audiencia o acceso al expediente digital.',
      reviewedBy: 'Dr. Mateo Salazar Córdoba · TP-281442',
      updatedLabel: 'Actualizado 2026',
      disclaimer: 'Verifique el radicado completo de 23 dígitos y el correo oficial del juzgado antes de remitir el memorial.',
      fieldsSchema: [
        { key: 'juzgado', label: 'Juzgado de conocimiento', placeholder: 'Juzgado 12 Civil Municipal de Bogotá', type: 'text', required: true },
        { key: 'radicado', label: 'Número de radicado (23 dígitos)', placeholder: '11001400301220260012300', type: 'text', required: true },
        { key: 'proceso', label: 'Partes del proceso', placeholder: 'Demandante vs. Demandado', type: 'text', required: true },
        { key: 'solicitante', label: 'Nombre de quien suscribe', placeholder: 'Apoderado o parte', type: 'text', required: true },
        { key: 'solicitud', label: 'Petición de impulso procesal', placeholder: 'Solicito respetuosamente fijar fecha de audiencia o resolver memorial previo...', type: 'textarea', required: true },
      ],
      templateBody: `Señor(a)\n{{juzgado}}\nE. S. D.\n\nRadicado: {{radicado}}\nProceso: {{proceso}}\nAsunto: Impulso procesal\n\n{{solicitante}}, actuando dentro del proceso de la referencia, me dirijo respetuosamente a su despacho con el fin de solicitar:\n\n{{solicitud}}\n\nAgradezco su amable atención y gestión.\n\nAtentamente,\n\n_______________________________\n{{solicitante}}`,
    },
  ];

  for (const tpl of templates) {
    await db.insert(legalDocumentTemplates).values(tpl);
  }

  // 4. Seed Community Academic Posts
  const [post1] = await db
    .insert(communityPosts)
    .values([
      {
        authorId: insertedLawyers['catalina-restrepo-velez'],
        authorName: 'Dra. Catalina Restrepo Vélez',
        authorRole: 'lawyer',
        category: 'Derecho Constitucional',
        postType: 'Círculo de estudio',
        title: 'Círculo de estudio: análisis de la Sentencia SU-214/16 y precedentes recientes en tutela',
        body: 'Abrimos este hilo académico para estudiantes preparando preparatorios o clínica jurídica. ¿Cómo están aplicando el requisito de subsidiariedad cuando existe un medio ordinario pero se alega perjuicio irremediable? Compartan sus argumentos y casos de estudio.',
        upvotesCount: 14,
      },
      {
        authorId: insertedLawyers['mateo-salazar-cordoba'],
        authorName: 'Dr. Mateo Salazar Córdoba',
        authorRole: 'lawyer',
        category: 'Derecho Penal',
        postType: 'Pregunta académica',
        title: '¿Cuál es la diferencia práctica entre dolo eventual y culpa con representación en la Corte Suprema?',
        body: 'Un tema recurrente en parciales y audiencias de imputación. Dejen sus criterios doctrinales (teoría de la probabilidad vs. teoría del consentimiento) y revisamos cómo lo ha resuelto la Sala de Casación Penal.',
        upvotesCount: 11,
      },
      {
        authorId: insertedLawyers['valeria-mendoza-parra'],
        authorName: 'Dra. Valeria Mendoza Parra',
        authorRole: 'lawyer',
        category: 'Experiencias profesionales',
        postType: 'Experiencia',
        title: 'Errores comunes en los primeros contratos de prestación de servicios que firman recién egresados',
        body: 'Tres puntos que siempre recomiendo revisar antes de firmar o redactar una minuta: 1) objeto medible por entregables, 2) cláusula de propiedad intelectual clara, 3) ausencia real de subordinación horaria.',
        upvotesCount: 9,
      },
    ])
    .returning();

  if (post1) {
    await db.insert(communityComments).values({
      postId: post1.id,
      authorId: insertedLawyers['mateo-salazar-cordoba'],
      authorName: 'Dr. Mateo Salazar Córdoba',
      authorRole: 'lawyer',
      body: 'Excelente punto para práctica clínica. En materia penal la subsidiariedad frente a recursos ordinarios dentro del proceso suele ser el filtro más exigente.',
    });
  }
}
