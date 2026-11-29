export type Lang = 'es' | 'en';
export const LANGS: readonly Lang[] = ['es', 'en'];

export type Area = 'all' | 'backend' | 'frontend' | 'data' | 'devops' | 'other';

export interface Skill {
  name: string;
  area: Exclude<Area, 'all'>;
  /** Where it was used, e.g. "CMAC Tacna, 2024 a hoy". Empty when the CV only lists it. */
  where: string;
  /** What it was used for, straight from the CV. */
  evidence: string;
}

export interface Job {
  years: string;
  role: string;
  where: string;
  bullets: string[];
}

export interface Content {
  meta: { title: string; description: string };
  nav: { project: string; experience: string; skills: string; contact: string; switchTo: string; switchLabel: string; skip: string };
  hero: { title: string; lead: string; primary: string; secondary: string; figLabel: string; figEnd: string; photoAlt: string; photoCaption: string; available: string; cv: string; roles: string[] };
  project: {
    title: string;
    lead: string;
    drawingLabel: string;
    drawingAlt: string;
    front: { title: string; text: string };
    api: { title: string; text: string };
    commands: { title: string; text: string };
    queries: { title: string; text: string };
    end: { title: string; text: string };
    measures: { value: string; text: string }[];
  };
  experience: { title: string; lead: string; colYears: string; colRole: string; colWork: string; jobs: Job[]; more: (n: number) => string; less: string };
  skills: {
    title: string;
    lead: string;
    filterLabel: string;
    areas: Record<Area, string>;
    count: (n: number) => string;
    items: Skill[];
    alsoTitle: string;
    softTitle: string;
    soft: string[];
    certsTitle: string;
    certs: string[];
  };
  education: {
    title: string;
    items: { year: string; text: string }[];
    languagesTitle: string;
    languages: string;
  };
  contact: {
    title: string;
    lead: string;
    emailLabel: string;
    copy: string;
    copied: string;
    selected: string;
    linkedinLabel: string;
    zoneLabel: string;
    zone: string;
  };
  footer: { sheet: string };
}

/** The stack ticker: the same words in both languages, all from the CV. */
export const STACK: readonly string[] = [
  '.NET 8', 'C#', 'Angular 18', 'TypeScript', 'RxJS', 'CQRS', 'Clean Architecture', 'Java', 'Quarkus',
  'SQL Server', 'PostgreSQL', 'Docker', 'Jenkins', 'SonarQube', 'Figma',
];

const CMAC_ES = 'CMAC Tacna, 2024 a hoy';
const CMAC_EN = 'CMAC Tacna, 2024 to present';

const es: Content = {
  meta: {
    title: 'Carlos Aguilar, Full Stack Software Engineer',
    description:
      'Full Stack Software Engineer en Tacna, Perú: .NET 8, Angular y microservicios. Disponible para trabajo remoto.',
  },
  nav: {
    project: 'Proyecto',
    experience: 'Experiencia',
    skills: 'Habilidades',
    contact: 'Contacto',
    switchTo: 'EN',
    switchLabel: 'View in English',
    skip: 'Saltar al contenido',
  },
  hero: {
    title: 'Software .NET y Angular que aguanta escala',
    roles: ['Full Stack Software Engineer', 'Arquitectura de microservicios', 'Especialista en .NET 8 y Angular', 'Notificaciones a 500k usuarios'],
    lead: 'Más de 2 años creando sistemas con .NET 8 y Angular.',
    primary: 'Escríbeme',
    secondary: 'Perfil en LinkedIn',
    figLabel: 'Notificaciones entregadas en paralelo por CONECTA-T',
    figEnd: '500k usuarios',
    photoAlt: 'Foto de Carlos Aguilar con terno y corbata',
    photoCaption: 'Carlos Aguilar, Tacna',
    available: 'Full Stack Software Engineer en Tacna, Perú. Disponible para trabajo remoto.',
    cv: 'Descargar CV',
  },
  project: {
    title: 'CONECTA-T, el proyecto que más me enseñó',
    lead: 'En la Caja Municipal de Tacna diseñé y desarrollé la plataforma que unifica las comunicaciones con clientes en todos sus canales.',
    drawingLabel: 'CA-01 CONECTA-T, flujo',
    drawingAlt:
      'Flujo de CONECTA-T: editor en Angular 18, API en .NET 8 separada en comandos y consultas, envío concurrente a más de 500 000 usuarios',
    front: { title: 'Angular 18', text: 'Editor de contenido y dashboards' },
    api: { title: '.NET 8', text: 'Microservicios con CQRS y SOLID' },
    commands: { title: 'Comandos', text: 'Crear y programar envíos' },
    queries: { title: 'Consultas', text: 'Estado y reportes' },
    end: { title: '500k', text: 'Usuarios, envío concurrente' },
    measures: [
      { value: '−70 %', text: 'Hilos y procesos en el envío masivo' },
      { value: '+40 %', text: 'Rendimiento tras migrar a Angular 18 y .NET 8' },
      { value: '+35 %', text: 'Eficiencia de uso con el editor de contenido' },
      { value: '−25 %', text: 'Ciclos de iteración con prototipos en Figma' },
    ],
  },
  experience: {
    title: 'Experiencia',
    lead: 'Empecé como practicante y hoy diseño sistemas críticos. También hago el análisis de requerimientos con negocio.',
    colYears: 'Años',
    colRole: 'Rol',
    colWork: 'Qué hice',
    jobs: [
      {
        years: '2024 a hoy',
        role: 'Full Stack Software Engineer',
        where: 'Caja Municipal de Ahorro y Crédito de Tacna (CMAC Tacna), ascendido desde practicante',
        bullets: [
          'Diseñé y desarrollé plataformas para gestión de créditos y notificaciones a gran escala, unificando la operación multicanal en CONECTA-T.',
          'Arquitecté microservicios con .NET 8, Angular 18, CQRS y SOLID, integrando sistemas legados.',
          'Optimicé el procesamiento de alto volumen: 70 % menos hilos y procesos, con entregas concurrentes a más de 500k usuarios.',
          'Lideré la migración de Angular 10 a 18 y de .NET Framework a .NET 8, con 40 % más de rendimiento global.',
          'Hago análisis de requerimientos: relevamiento con stakeholders, especificaciones funcionales y validación de entregables.',
          'Implementé CI/CD con Jenkins y Docker, con despliegues en contenedores y ambientes reproducibles.',
          'Integré SonarQube al pipeline para análisis estático y menos deuda técnica.',
          'Desarrollé aplicaciones con Java y Quarkus conectadas a PostgreSQL.',
          'Construí dashboards en tiempo real y reportes para decisiones de negocio.',
          'Diseñé prototipos en Figma que redujeron los ciclos de iteración un 25 %.',
          'Desarrollé un editor de contenido dinámico que aumentó la eficiencia de uso un 35 %.',
        ],
      },
      {
        years: '2022 a 2023',
        role: 'Practicante de TI',
        where: 'Limache Ale & Asociados',
        bullets: [
          'Desarrollé un sistema interno de gestión documental para registros legales.',
          'Implementé monitoreo de servidores y controles de seguridad de red, llevando la disponibilidad al 95 %.',
          'Administré bases de datos y configuré el enrutamiento entre subredes.',
          'Capacité al personal en nuevas herramientas y buenas prácticas de ciberseguridad.',
        ],
      },
      {
        years: '2019',
        role: 'Soporte TI, voluntario',
        where: 'Poder Judicial de Tacna, 6 meses',
        bullets: ['Mantenimiento de hardware, restauración de sistemas operativos y gestión de redes.'],
      },
    ],
    more: (n) => `Ver los ${n} logros`,
    less: 'Ver menos',
  },
  skills: {
    title: 'Habilidades',
    lead: 'Cada una con dónde y para qué la usé.',
    filterLabel: 'Filtrar habilidades por área',
    areas: {
      all: 'Todas',
      backend: 'Backend',
      frontend: 'Frontend',
      data: 'Datos',
      devops: 'DevOps y calidad',
      other: 'Otras',
    },
    count: (n) => (n === 1 ? '1 habilidad' : `${n} habilidades`),
    items: [
      { name: '.NET 8 y C#', area: 'backend', where: CMAC_ES, evidence: 'Microservicios de CONECTA-T y migración desde .NET Framework, con 40 % más de rendimiento.' },
      { name: 'CQRS, SOLID y Clean Architecture', area: 'backend', where: CMAC_ES, evidence: 'Arquitectura de los microservicios de notificaciones y créditos.' },
      { name: 'REST APIs y microservicios', area: 'backend', where: CMAC_ES, evidence: 'Integración de la plataforma nueva con sistemas legados.' },
      { name: 'Java y Quarkus', area: 'backend', where: CMAC_ES, evidence: 'Aplicaciones conectadas a PostgreSQL que ampliaron el backend del equipo.' },
      { name: 'Angular 18, TypeScript y RxJS', area: 'frontend', where: CMAC_ES, evidence: 'Editor de contenido dinámico (+35 % de eficiencia) y migración desde Angular 10.' },
      { name: 'Dashboards en tiempo real', area: 'frontend', where: CMAC_ES, evidence: 'Reportes interactivos para decisiones de negocio.' },
      { name: 'Figma (UI/UX)', area: 'frontend', where: CMAC_ES, evidence: 'Prototipos que redujeron los ciclos de iteración un 25 %.' },
      { name: 'Bootstrap', area: 'frontend', where: '', evidence: '' },
      { name: 'SQL Server', area: 'data', where: 'CMAC Tacna y Limache Ale & Asociados', evidence: 'Bases de datos de sistemas en producción y su administración.' },
      { name: 'PostgreSQL', area: 'data', where: CMAC_ES, evidence: 'Base de datos de las aplicaciones Java y Quarkus.' },
      { name: 'PL/SQL', area: 'data', where: '', evidence: 'Certificación.' },
      { name: 'MongoDB', area: 'data', where: '', evidence: 'Certificación.' },
      { name: 'Redis', area: 'data', where: '', evidence: '' },
      { name: 'Docker y Jenkins (CI/CD)', area: 'devops', where: CMAC_ES, evidence: 'Despliegues en contenedores con ambientes reproducibles. Certificación en Jenkins.' },
      { name: 'SonarQube', area: 'devops', where: CMAC_ES, evidence: 'Análisis estático en el pipeline para reducir deuda técnica.' },
      { name: 'Git y TFS', area: 'devops', where: CMAC_ES, evidence: 'Control de versiones del equipo.' },
      { name: 'Vercel y Render', area: 'devops', where: '', evidence: 'Despliegue de aplicaciones web.' },
      { name: 'Servidores y redes', area: 'devops', where: 'Limache Ale & Asociados, 2022 a 2023', evidence: 'Monitoreo con 95 % de disponibilidad y enrutamiento entre subredes.' },
      { name: 'Análisis de requerimientos', area: 'other', where: CMAC_ES, evidence: 'Relevamiento con stakeholders, especificaciones funcionales y validación de entregables.' },
      { name: 'Python y JavaScript', area: 'other', where: '', evidence: '' },
    ],
    alsoTitle: 'También uso',
    softTitle: 'Habilidades blandas',
    soft: ['Trabajo en equipo', 'Liderazgo', 'Proactividad', 'Adaptabilidad', 'Resolución de problemas', 'Capacitación de equipos'],
    certsTitle: 'Certificaciones',
    certs: ['PL/SQL', 'MongoDB', 'Jenkins', 'Big Data', 'Unity', 'Cloud Computing'],
  },
  education: {
    title: 'Formación',
    items: [
      { year: '2024', text: 'Bachiller en Ingeniería de Sistemas, Universidad Privada de Tacna' },
      { year: '2023', text: 'Ponente en el congreso CONEIMERA XXIX' },
      { year: '2020, 2021', text: 'Primer puesto en el Concurso de Proyectos de la universidad' },
      { year: '2024', text: 'Inglés intermedio, Centro de Idiomas de la Universidad Nacional Jorge Basadre Grohmann' },
    ],
    languagesTitle: 'Idiomas',
    languages: 'Español nativo, inglés intermedio',
  },
  contact: {
    title: '¿Construimos algo?',
    lead: 'Disponible para trabajo remoto, en español o inglés.',
    emailLabel: 'Correo',
    copy: 'Copiar',
    copied: 'Correo copiado.',
    selected: 'Correo seleccionado, cópialo con Ctrl+C.',
    linkedinLabel: 'LinkedIn',
    zoneLabel: 'Zona horaria',
    zone: 'Tacna, Perú',
  },
  footer: { sheet: 'Hecho con Angular y GSAP, 2026' },
};

const en: Content = {
  meta: {
    title: 'Carlos Aguilar, Full Stack Software Engineer',
    description:
      'Full Stack Software Engineer in Tacna, Peru: .NET 8, Angular and microservices. Available for remote work.',
  },
  nav: {
    project: 'Project',
    experience: 'Experience',
    skills: 'Skills',
    contact: 'Contact',
    switchTo: 'ES',
    switchLabel: 'Ver en español',
    skip: 'Skip to content',
  },
  hero: {
    title: '.NET and Angular software built to scale',
    roles: ['Full Stack Software Engineer', 'Microservices architecture', '.NET 8 and Angular specialist', 'Notifications to 500k users'],
    lead: 'Over 2 years building systems with .NET 8 and Angular.',
    primary: 'Get in touch',
    secondary: 'LinkedIn profile',
    figLabel: 'Notifications delivered in parallel by CONECTA-T',
    figEnd: '500k users',
    photoAlt: 'Photo of Carlos Aguilar in a suit and tie',
    photoCaption: 'Carlos Aguilar, Tacna',
    available: 'Full Stack Software Engineer in Tacna, Peru. Open to remote work.',
    cv: 'Download CV (Spanish)',
  },
  project: {
    title: 'CONECTA-T, the project that taught me most',
    lead: 'At the Tacna municipal savings bank I designed and built the platform that unifies customer communications across every channel.',
    drawingLabel: 'CA-01 CONECTA-T, flow',
    drawingAlt:
      'CONECTA-T flow: an Angular 18 editor, a .NET 8 API split into commands and queries, concurrent delivery to more than 500,000 users',
    front: { title: 'Angular 18', text: 'Content editor and dashboards' },
    api: { title: '.NET 8', text: 'Microservices with CQRS and SOLID' },
    commands: { title: 'Commands', text: 'Create and schedule sends' },
    queries: { title: 'Queries', text: 'Status and reports' },
    end: { title: '500k', text: 'Users, concurrent delivery' },
    measures: [
      { value: '−70%', text: 'Threads and processes in bulk sending' },
      { value: '+40%', text: 'Performance after moving to Angular 18 and .NET 8' },
      { value: '+35%', text: 'Usage efficiency with the content editor' },
      { value: '−25%', text: 'Iteration cycles with Figma prototypes' },
    ],
  },
  experience: {
    title: 'Experience',
    lead: 'I started as an intern and now design critical systems. I also run requirements analysis with the business.',
    colYears: 'Years',
    colRole: 'Role',
    colWork: 'What I did',
    jobs: [
      {
        years: '2024 to present',
        role: 'Full Stack Software Engineer',
        where: 'Caja Municipal de Ahorro y Crédito de Tacna (CMAC Tacna), promoted from intern',
        bullets: [
          'Designed and built platforms for loan management and large-scale notifications, unifying multichannel operations in CONECTA-T.',
          'Architected microservices with .NET 8, Angular 18, CQRS and SOLID, integrating legacy systems.',
          'Optimized high-volume processing: 70% fewer threads and processes, with concurrent delivery to more than 500k users.',
          'Led the upgrade from Angular 10 to 18 and from .NET Framework to .NET 8, for 40% better overall performance.',
          'Run requirements analysis: gathering needs with stakeholders, writing functional specs and validating deliverables.',
          'Set up CI/CD with Jenkins and Docker, with container deployments and reproducible environments.',
          'Added SonarQube to the pipeline for static analysis and less technical debt.',
          'Built Java and Quarkus applications backed by PostgreSQL.',
          'Built real-time dashboards and reports for business decisions.',
          'Designed Figma prototypes that cut iteration cycles by 25%.',
          'Built a dynamic content editor that raised usage efficiency by 35%.',
        ],
      },
      {
        years: '2022 to 2023',
        role: 'IT Intern',
        where: 'Limache Ale & Asociados',
        bullets: [
          'Built an internal document management system for legal records.',
          'Set up server monitoring and network security controls, bringing availability to 95%.',
          'Administered databases and configured routing between subnets.',
          'Trained staff on new tools and cybersecurity practices.',
        ],
      },
      {
        years: '2019',
        role: 'IT Support, volunteer',
        where: 'Judiciary of Tacna, 6 months',
        bullets: ['Hardware maintenance, operating system restoration and network management.'],
      },
    ],
    more: (n) => `Show all ${n} achievements`,
    less: 'Show less',
  },
  skills: {
    title: 'Skills',
    lead: 'Each one with where and what I used it for.',
    filterLabel: 'Filter skills by area',
    areas: {
      all: 'All',
      backend: 'Backend',
      frontend: 'Frontend',
      data: 'Data',
      devops: 'DevOps and quality',
      other: 'Other',
    },
    count: (n) => (n === 1 ? '1 skill' : `${n} skills`),
    items: [
      { name: '.NET 8 and C#', area: 'backend', where: CMAC_EN, evidence: 'CONECTA-T microservices and the move from .NET Framework, with 40% better performance.' },
      { name: 'CQRS, SOLID and Clean Architecture', area: 'backend', where: CMAC_EN, evidence: 'Architecture of the notification and loan microservices.' },
      { name: 'REST APIs and microservices', area: 'backend', where: CMAC_EN, evidence: 'Integrating the new platform with legacy systems.' },
      { name: 'Java and Quarkus', area: 'backend', where: CMAC_EN, evidence: 'Applications backed by PostgreSQL that widened the team’s backend.' },
      { name: 'Angular 18, TypeScript and RxJS', area: 'frontend', where: CMAC_EN, evidence: 'Dynamic content editor (+35% efficiency) and the upgrade from Angular 10.' },
      { name: 'Real-time dashboards', area: 'frontend', where: CMAC_EN, evidence: 'Interactive reports for business decisions.' },
      { name: 'Figma (UI/UX)', area: 'frontend', where: CMAC_EN, evidence: 'Prototypes that cut iteration cycles by 25%.' },
      { name: 'Bootstrap', area: 'frontend', where: '', evidence: '' },
      { name: 'SQL Server', area: 'data', where: 'CMAC Tacna and Limache Ale & Asociados', evidence: 'Production system databases and their administration.' },
      { name: 'PostgreSQL', area: 'data', where: CMAC_EN, evidence: 'Database for the Java and Quarkus applications.' },
      { name: 'PL/SQL', area: 'data', where: '', evidence: 'Certified.' },
      { name: 'MongoDB', area: 'data', where: '', evidence: 'Certified.' },
      { name: 'Redis', area: 'data', where: '', evidence: '' },
      { name: 'Docker and Jenkins (CI/CD)', area: 'devops', where: CMAC_EN, evidence: 'Container deployments with reproducible environments. Jenkins certified.' },
      { name: 'SonarQube', area: 'devops', where: CMAC_EN, evidence: 'Static analysis in the pipeline to reduce technical debt.' },
      { name: 'Git and TFS', area: 'devops', where: CMAC_EN, evidence: 'Team version control.' },
      { name: 'Vercel and Render', area: 'devops', where: '', evidence: 'Deploying web applications.' },
      { name: 'Servers and networks', area: 'devops', where: 'Limache Ale & Asociados, 2022 to 2023', evidence: 'Monitoring at 95% availability and routing between subnets.' },
      { name: 'Requirements analysis', area: 'other', where: CMAC_EN, evidence: 'Gathering needs with stakeholders, functional specs and validating deliverables.' },
      { name: 'Python and JavaScript', area: 'other', where: '', evidence: '' },
    ],
    alsoTitle: 'Also',
    softTitle: 'Soft skills',
    soft: ['Teamwork', 'Leadership', 'Proactivity', 'Adaptability', 'Problem solving', 'Training teams'],
    certsTitle: 'Certifications',
    certs: ['PL/SQL', 'MongoDB', 'Jenkins', 'Big Data', 'Unity', 'Cloud Computing'],
  },
  education: {
    title: 'Education',
    items: [
      { year: '2024', text: 'Bachelor’s in Systems Engineering, Universidad Privada de Tacna' },
      { year: '2023', text: 'Speaker at the CONEIMERA XXIX congress' },
      { year: '2020, 2021', text: 'First place in the university’s Project Competition' },
      { year: '2024', text: 'Intermediate English, Language Center of Universidad Nacional Jorge Basadre Grohmann' },
    ],
    languagesTitle: 'Languages',
    languages: 'Spanish (native), English (intermediate)',
  },
  contact: {
    title: 'Let’s build something',
    lead: 'Available for remote work, in English or Spanish.',
    emailLabel: 'Email',
    copy: 'Copy',
    copied: 'Email copied.',
    selected: 'Email selected, copy it with Ctrl+C.',
    linkedinLabel: 'LinkedIn',
    zoneLabel: 'Time zone',
    zone: 'Tacna, Peru',
  },
  footer: { sheet: 'Built with Angular and GSAP, 2026' },
};

export const CONTENT: Record<Lang, Content> = { es, en };

export const EMAIL = 'car_aguilar_20@hotmail.com';
export const LINKEDIN = 'https://www.linkedin.com/in/ccarlos-aguilar-317455216/';
