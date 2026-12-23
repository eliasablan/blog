export const languages = {
  es: "Español",
  en: "English",
} as const;

export const defaultLang = "es" as const;
export type Lang = keyof typeof languages;

export const ui = {
  es: {
    "nav.services": "Servicios",
    "nav.blog": "Notas",
    "nav.projects": "Proyectos",
    "nav.about": "Sobre mí",
    "nav.contact": "Contacto",

    "home.title": "Elías Ablán — Desarrollador de software",
    "home.description":
      "Soy Elías Ablán, desarrollador de software en Caracas. Llevo 10 años en desarrollo web. Aquí puedes ver mis proyectos, mi CV y mis notas.",

    "home.hero.eyebrow":
      "Desarrollador full-stack · sistemas e infraestructura",
    "home.hero.head": "Desarrollador de software",
    "home.hero.tail":
      "Soy Elías Ablán. Llevo 10 años trabajando en tecnología. He desarrollado aplicaciones web, integrado sistemas de negocio y administrado servidores y redes.",
    "home.hero.cta.cv": "Ver mi CV",
    "home.hero.cta.projects": "Ver proyectos",

    "home.services.title": "Servicios",
    "home.services.intro":
      "Trabajo en desarrollo web, hosting, infraestructura y sistemas de negocio.",
    "home.services.cta": "Ver todos los servicios",
    "home.featured.posts.title": "Notas recientes",
    "home.featured.posts.cta": "Ver todas las notas",
    "home.featured.projects.title": "Proyectos destacados",
    "home.featured.projects.cta": "Ver todos los proyectos",
    "home.contact.title": "Contacto",

    "blog.title": "Notas",
    "blog.intro":
      "Escribo sobre lo que aprendo al programar, desplegar aplicaciones y administrar servidores.",
    "blog.empty": "Todavía no he publicado notas en español.",
    "blog.back": "← Volver a las notas",
    "blog.readingTime": "min de lectura",
    "blog.rss.description":
      "Notas de Elías Ablán sobre desarrollo web, despliegues y servidores.",

    "projects.title": "Proyectos",
    "projects.intro":
      "He construido catálogos que un equipo puede actualizar, paneles para gestionar publicaciones y aplicaciones en tiempo real. Aquí puedes ver cómo los hice.",
    "projects.empty": "Todavía no hay proyectos publicados.",
    "projects.back": "← Volver a proyectos",
    "projects.repo": "Repositorio",
    "projects.demo": "Ver demo",
    "projects.repo.short": "código",
    "projects.demo.short": "visitar",
    "projects.cta.clientWork.title": "¿Quieres uno como este?",
    "projects.cta.clientWork.body":
      "Cuéntame qué necesitas y te digo cómo lo construiría.",
    "projects.cta.solution.title": "Consigue uno para tu negocio",
    "projects.cta.solution.body":
      "Lo configuro con tu marca, lo alojo y lo mantengo por ti.",
    "projects.cta.button": "Escríbeme",

    "services.title": "Servicios",
    "services.description":
      "Páginas web, tiendas en línea, aplicaciones, hosting, servidores y sistemas de negocio, de un solo desarrollador en Caracas. Cada proyecto se cotiza por escrito.",
    "services.head": "Lo que construyo, alojo y mantengo funcionando",
    "services.intro":
      "Cinco tipos de trabajo, desde la primera página web hasta el servidor donde corre. Cotizo cada proyecto por escrito después de leer lo que necesitas.",
    "services.includes": "Incluye",
    "services.process.title": "Cómo funciona un proyecto",
    "services.process.note":
      "Los cambios fuera del alcance acordado se cotizan aparte. Funciona mejor cuando ya sabes qué necesitas o puedes describir el problema que quieres resolver.",
    "services.closing":
      "Cuéntame qué necesita tu negocio para que podamos definir el alcance del trabajo.",
    "services.cta.contact": "Cuéntame sobre tu proyecto",

    "topics.title": "Temas",
    "topics.intro": "Explora mis notas y proyectos por tema.",

    "tags.eyebrow": "Tema",
    "tags.empty": "Todavía no hay notas ni proyectos sobre este tema.",
    "tags.articles": "Notas",
    "tags.projects": "Proyectos",

    "notFound.title": "Página no encontrada",
    "notFound.description": "No encontré la página que buscas.",
    "notFound.eyebrow": "404",
    "notFound.heading": "No encontré esta página",
    "notFound.body":
      "Puede que el enlace haya cambiado. Desde el inicio puedes ver mis proyectos y encontrar mi CV.",
    "notFound.home": "Volver al inicio",
    "notFound.blog": "Leer las notas",

    "contact.whatsapp": "O escríbeme por WhatsApp",
    "contact.form.name": "Nombre",
    "contact.form.email": "Email",
    "contact.form.subject": "Asunto",
    "contact.form.message": "Mensaje",
    "contact.form.namePlaceholder": "Cómo te llamas",
    "contact.form.emailPlaceholder": "tu@correo.com",
    "contact.form.subjectPlaceholder": "De qué se trata",
    "contact.form.messagePlaceholder": "Cuéntame brevemente de qué se trata.",
    "contact.form.submit": "Enviar mensaje",
    "contact.form.submitting": "Enviando...",
    "contact.form.success": "¡Mensaje enviado! Te respondo pronto.",
    "contact.form.error": "Algo falló. Inténtalo de nuevo o escríbeme directo.",
    "contact.form.required": "Este campo es obligatorio.",
    "contact.form.invalidEmail": "El email no es válido.",
    "contact.form.tooShort": "Escribe al menos {min} caracteres.",
    "contact.form.tooLong": "Escribe como máximo {max} caracteres.",

    "article.byline.prefix": "Por",
    "article.end": "Fin",

    "theme.toggle": "Cambiar tema",
    "theme.light": "Claro",
    "theme.dark": "Oscuro",
    "theme.system": "Sistema",

    "lang.switch": "Cambiar a español",
    "lang.notAvailable": "No traducido aún",

    "footer.rights": "Todos los derechos reservados.",
    "footer.cv": "CV",
  },
  en: {
    "nav.services": "Services",
    "nav.blog": "Notes",
    "nav.projects": "Projects",
    "nav.about": "About",
    "nav.contact": "Contact",

    "home.title": "Elías Ablán — Software developer",
    "home.description":
      "I’m Elías Ablán, a software developer based in Caracas with 10 years in web development. Find my projects, résumé, and technical notes here.",

    "home.hero.eyebrow": "Full-stack developer · systems & infrastructure",
    "home.hero.head": "Software developer",
    "home.hero.tail":
      "I’m Elías Ablán. I’ve worked in tech for 10 years. I’ve built web applications, integrated business systems, and managed servers and networks.",
    "home.hero.cta.cv": "View my résumé",
    "home.hero.cta.projects": "Explore projects",

    "home.services.title": "Services",
    "home.services.intro":
      "I work on web development, hosting, infrastructure, and business systems.",
    "home.services.cta": "See all services",
    "home.featured.posts.title": "Recent notes",
    "home.featured.posts.cta": "Read all notes",
    "home.featured.projects.title": "Featured projects",
    "home.featured.projects.cta": "See all projects",
    "home.contact.title": "Contact",

    "blog.title": "Notes",
    "blog.intro":
      "I write about what I learn from coding, deploying apps, and running servers.",
    "blog.empty": "I haven’t published any notes in English yet.",
    "blog.back": "← Back to notes",
    "blog.readingTime": "min read",
    "blog.rss.description":
      "Notes by Elías Ablán on web development, deployments, and servers.",

    "projects.title": "Projects",
    "projects.intro":
      "I’ve built catalogs teams can update themselves, dashboards for managing listings, and real-time apps. Here’s how I built them.",
    "projects.empty": "No projects published yet.",
    "projects.back": "← Back to projects",
    "projects.repo": "Repository",
    "projects.demo": "View demo",
    "projects.repo.short": "code",
    "projects.demo.short": "visit",
    "projects.cta.clientWork.title": "Want one like this?",
    "projects.cta.clientWork.body":
      "Tell me what you need and I'll tell you how I'd build it.",
    "projects.cta.solution.title": "Get one for your business",
    "projects.cta.solution.body":
      "I set it up with your brand, host it and maintain it for you.",
    "projects.cta.button": "Get in touch",

    "services.title": "Services",
    "services.description":
      "Websites, online stores, web apps, hosting, servers and business systems from one developer in Caracas. Every project is quoted in writing.",
    "services.head": "What I build, host and keep running",
    "services.intro":
      "Five kinds of work, from a first website to the server it runs on. I quote each project in writing after reading what you need.",
    "services.includes": "Includes",
    "services.process.title": "How a project works",
    "services.process.note":
      "Changes outside the agreed scope are quoted separately. This works best when you already know what you need or can describe the problem you want solved.",
    "services.closing":
      "Tell me what your business needs so we can define the scope of the work.",
    "services.cta.contact": "Tell me about your project",

    "topics.title": "Topics",
    "topics.intro": "Browse my notes and projects by topic.",

    "tags.eyebrow": "Topic",
    "tags.empty": "There are no notes or projects on this topic yet.",
    "tags.articles": "Notes",
    "tags.projects": "Projects",

    "notFound.title": "Page not found",
    "notFound.description": "I couldn’t find the page you’re looking for.",
    "notFound.eyebrow": "404",
    "notFound.heading": "I couldn’t find this page",
    "notFound.body":
      "The link may have changed. From the homepage, you can browse my projects and find my résumé.",
    "notFound.home": "Back home",
    "notFound.blog": "Read my notes",

    "contact.whatsapp": "Or message me on WhatsApp",
    "contact.form.name": "Name",
    "contact.form.email": "Email",
    "contact.form.subject": "Subject",
    "contact.form.message": "Message",
    "contact.form.namePlaceholder": "Your name",
    "contact.form.emailPlaceholder": "you@email.com",
    "contact.form.subjectPlaceholder": "What is it about",
    "contact.form.messagePlaceholder": "Tell me briefly what it is about.",
    "contact.form.submit": "Send message",
    "contact.form.submitting": "Sending...",
    "contact.form.success": "Message sent! I'll get back to you soon.",
    "contact.form.error":
      "Something went wrong. Try again or reach out directly.",
    "contact.form.required": "This field is required.",
    "contact.form.invalidEmail": "Invalid email address.",
    "contact.form.tooShort": "Write at least {min} characters.",
    "contact.form.tooLong": "Use at most {max} characters.",

    "article.byline.prefix": "By",
    "article.end": "End",

    "theme.toggle": "Toggle theme",
    "theme.light": "Light",
    "theme.dark": "Dark",
    "theme.system": "System",

    "lang.switch": "Switch to English",
    "lang.notAvailable": "Not translated yet",

    "footer.rights": "All rights reserved.",
    "footer.cv": "Résumé",
  },
} as const satisfies Record<Lang, Record<string, string>>;

export type UIKey = keyof (typeof ui)["es"];
