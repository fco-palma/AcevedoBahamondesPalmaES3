import { Component } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

interface PageSection {
  title: string;
  text: string;
  links?: { label: string; url: string }[];
}

interface PageContent {
  eyebrow: string;
  title: string;
  intro: string;
  image?: string;
  sections: PageSection[];
}

const pages: Record<string, PageContent> = {
  home: {
    eyebrow: 'Bienvenidos', title: 'Municipalidad de Vichuquén',
    intro: 'Información, servicios y actualidad de nuestra comuna.', image: '/img/foto-panoramica-pueblo-scaled.png',
    sections: [
      { title: 'Servicios municipales', text: 'Accede rápidamente a los trámites, programas y documentos que la Municipalidad pone a disposición de la comunidad.', links: [{ label: 'Permisos de circulación', url: '/inicio/permiso-circulacion' }, { label: 'Salud municipal', url: '/inicio/salud' }, { label: 'Departamentos municipales', url: '/departamentos' }] },
      { title: 'Actualidad comunal', text: 'Revisa las noticias, convocatorias y actividades de Vichuquén.', links: [{ label: 'Ver noticias', url: '/noticias' }, { label: 'Concurso público', url: '/inicio/concurso-publico' }] },
    ],
  },
  alcalde: { eyebrow: 'Autoridades', title: 'Alcalde', intro: 'Conoce al alcalde de la Ilustre Municipalidad de Vichuquén.', image: '/img/alcalde/Alcalde.png', sections: [{ title: 'Boris Leiva González', text: 'El alcalde y el equipo municipal trabajan para impulsar el desarrollo de la comuna, atender las necesidades de sus localidades y fortalecer la participación vecinal.' }] },
  concejales: { eyebrow: 'Autoridades', title: 'Concejales', intro: 'Representantes del Concejo Municipal de Vichuquén.', sections: [{ title: 'Concejo Municipal', text: 'El Concejo Municipal acompaña la gestión comunal, fiscaliza y participa en las decisiones que orientan el desarrollo de Vichuquén.', links: [{ label: 'Alcalde', url: '/alcalde' }, { label: 'Actas del Concejo Municipal', url: '/inicio/actas-concejo' }] }] },
  contacto: { eyebrow: 'Municipalidad', title: 'Contacto', intro: 'Encuentra nuestros canales de atención y ubicación.', sections: [{ title: 'Atención presencial', text: 'Manuel Rodríguez 90, Vichuquén. Teléfono: +56 44 292 4966.', links: [{ label: 'Abrir ubicación en Google Maps', url: 'https://goo.gl/maps/qDiX4QVPWh7DANm9A' }] }, { title: 'Horario de atención', text: 'Lunes a jueves de 08:30 a 14:00 y de 15:00 a 17:30 hrs. Viernes de 08:30 a 14:00 y de 15:00 a 16:30 hrs.' }] },
  departamentos: { eyebrow: 'Municipalidad', title: 'Departamentos municipales', intro: 'Conoce las unidades y servicios de la Municipalidad de Vichuquén.', sections: [{ title: 'Direcciones y oficinas', text: 'Selecciona una unidad para conocer sus funciones y canales de contacto.', links: [{ label: 'Administración Municipal', url: '/departamentos/administracion-municipal' }, { label: 'Secretaría Municipal', url: '/departamentos/secretario-municipal' }, { label: 'DIDECO', url: '/departamentos/dideco' }, { label: 'Dirección de Tránsito', url: '/departamentos/direccion-transito' }, { label: 'Dirección de Obras Municipales', url: '/departamentos/direccion-obras-municipales' }, { label: 'Medioambiente Municipal', url: '/departamentos/oficina-medioambiente-municipal' }] }] },
  administracion: { eyebrow: 'Departamentos', title: 'Administración Municipal', intro: 'Unidad responsable de coordinar la gestión administrativa municipal.', sections: [{ title: 'Funciones', text: 'Apoya al alcalde en la coordinación de las distintas unidades municipales y en el funcionamiento interno del municipio.' }] },
  adquisiciones: { eyebrow: 'Departamentos', title: 'Adquisiciones', intro: 'Información sobre compras y contrataciones municipales.', sections: [{ title: 'Compras públicas', text: 'La unidad gestiona los procesos de adquisición de bienes y servicios conforme a la normativa vigente.', links: [{ label: 'Mercado Público', url: 'https://www.mercadopublico.cl/' }] }] },
  dideco: { eyebrow: 'Departamentos', title: 'DIDECO', intro: 'Dirección de Desarrollo Comunitario.', image: '/img/dideco-municipal.jpg', sections: [{ title: 'Desarrollo de la comunidad', text: 'Promueve programas sociales, participación ciudadana, apoyo a organizaciones y oportunidades para las familias de la comuna.', links: [{ label: 'Contacto municipal', url: '/contacto' }] }] },
  transito: { eyebrow: 'Departamentos', title: 'Dirección de Tránsito', intro: 'Servicios relacionados con tránsito, licencias y permisos de circulación.', sections: [{ title: 'Atención a la comunidad', text: 'Consulta requisitos, horarios y procedimientos para licencias de conducir y permisos de circulación.', links: [{ label: 'Permisos de circulación', url: '/inicio/permiso-circulacion' }, { label: 'Contacto', url: '/contacto' }] }] },
  obras: { eyebrow: 'Departamentos', title: 'Dirección de Obras Municipales', intro: 'Información sobre obras, permisos y desarrollo urbano comunal.', sections: [{ title: 'Permisos y obras', text: 'La dirección revisa y tramita permisos de edificación, urbanización y otros antecedentes vinculados al territorio.', links: [{ label: 'Plan Regulador', url: '/inicio/plan-regulador' }] }] },
  medioambiente: { eyebrow: 'Departamentos', title: 'Oficina de Medioambiente Municipal', intro: 'Acciones municipales para proteger el patrimonio natural de Vichuquén.', image: '/img/humedal-tilicura.jpg', sections: [{ title: 'Cuidado del territorio', text: 'Impulsa educación ambiental, protección de ecosistemas y acciones de sostenibilidad en la comuna.', links: [{ label: 'Contacto municipal', url: '/contacto' }] }] },
  rentas: { eyebrow: 'Departamentos', title: 'Rentas y Patentes Comerciales', intro: 'Información para actividades comerciales y tributarias municipales.', sections: [{ title: 'Patentes y permisos', text: 'Orientación sobre patentes comerciales, permisos y derechos municipales para actividades económicas.', links: [{ label: 'Contacto municipal', url: '/contacto' }] }] },
  secretaria: { eyebrow: 'Departamentos', title: 'Secretaría Municipal', intro: 'Unidad que apoya el funcionamiento del Concejo Municipal y la gestión documental.', image: '/img/secretario-municipal.jpg', sections: [{ title: 'Gestión municipal', text: 'Coordina sesiones, actas, certificaciones y otros documentos oficiales del municipio.', links: [{ label: 'Actas del Concejo', url: '/inicio/actas-concejo' }] }] },
  seplac: { eyebrow: 'Departamentos', title: 'SECPLAC', intro: 'Secretaría Comunal de Planificación.', image: '/img/seplac-municipal.jpg', sections: [{ title: 'Planificación e inversión', text: 'Coordina la planificación comunal, proyectos de inversión y seguimiento de iniciativas para el desarrollo local.', links: [{ label: 'PLADECO', url: '/inicio/pladeco' }, { label: 'Plan Regulador', url: '/inicio/plan-regulador' }] }] },
  noticias: { eyebrow: 'Actualidad', title: 'Noticias', intro: 'Información y actividades recientes de la comuna de Vichuquén.', sections: [{ title: 'Noticias municipales', text: 'Mantente al día con las convocatorias, programas, obras y actividades de la Municipalidad.', links: [{ label: 'Concurso fotográfico', url: '/noticias' }, { label: 'Convenio de transporte', url: '/noticias' }, { label: 'Actividades comunales', url: '/noticias' }] }] },
  actas: { eyebrow: 'Documentos', title: 'Actas del Concejo Municipal', intro: 'Consulta los documentos y acuerdos del Concejo Municipal.', sections: [{ title: 'Transparencia municipal', text: 'En este espacio se publican las actas y antecedentes de las sesiones del Concejo Municipal.', links: [{ label: 'Portal de Transparencia', url: 'https://www.portaltransparencia.cl/' }] }] },
  concurso: { eyebrow: 'Convocatorias', title: 'Concurso Público', intro: 'Revisa las convocatorias y oportunidades laborales de la Municipalidad.', sections: [{ title: 'Procesos vigentes', text: 'Las bases, requisitos, plazos y resultados de cada proceso se informan en los canales oficiales.', links: [{ label: 'Sitio institucional', url: 'https://www.munivichuquen.cl/' }] }] },
  jpl: { eyebrow: 'Servicios', title: 'Juzgado de Policía Local', intro: 'Información del Juzgado de Policía Local de Vichuquén.', sections: [{ title: 'Atención y trámites', text: 'Consulta directamente los horarios, causas y procedimientos disponibles para la comunidad.', links: [{ label: 'Contacto municipal', url: '/contacto' }] }] },
  permiso: { eyebrow: 'Trámites', title: 'Permisos de Circulación', intro: 'Realiza y consulta información sobre el permiso de circulación en Vichuquén.', image: '/img/banner-permiso-circulacion.jpg', sections: [{ title: 'Renueva tu permiso', text: 'Infórmate sobre requisitos, documentos y canales de pago para renovar tu permiso de circulación.', links: [{ label: 'Portal de pagos municipal', url: '/portal-pagos' }, { label: 'Contacto', url: '/contacto' }] }] },
  pladeco: { eyebrow: 'Planificación', title: 'PLADECO 2024-2027', intro: 'Plan de Desarrollo Comunal de Vichuquén.', sections: [{ title: 'Un proyecto para la comuna', text: 'El PLADECO orienta las políticas, programas e inversiones municipales para avanzar hacia una comuna más integrada, sostenible y con oportunidades para sus localidades.', links: [{ label: 'Consultar documento', url: 'https://www.munivichuquen.cl/' }] }] },
  plan: { eyebrow: 'Planificación', title: 'Plan Regulador', intro: 'Instrumento que orienta el desarrollo urbano y territorial de la comuna.', sections: [{ title: 'Información territorial', text: 'Consulta los antecedentes, normas y documentos relacionados con el Plan Regulador Comunal.', links: [{ label: 'Sitio institucional', url: 'https://www.munivichuquen.cl/' }] }] },
  salud: { eyebrow: 'Servicios', title: 'Salud', intro: 'Información de salud municipal y atención para la comunidad.', image: '/img/salud.webp', sections: [{ title: 'Red de atención', text: 'Conoce los centros, programas y prestaciones de salud disponibles en las localidades de Vichuquén.', links: [{ label: 'Contacto municipal', url: '/contacto' }] }] },
  mascotas: { eyebrow: 'Servicios', title: 'Tenencia Responsable de Mascotas', intro: 'Normativa, trámites y materiales para el cuidado responsable de animales de compañía.', sections: [{ title: 'Ordenanza y normativa', text: 'Consulta la ordenanza municipal y las leyes que regulan la protección y tenencia responsable de mascotas.', links: [{ label: 'Registro Nacional de Mascotas', url: 'https://registratumascota.cl/inicio.xhtml' }, { label: 'Sitio institucional', url: 'https://www.munivichuquen.cl/' }] }, { title: 'Trámites', text: 'Encuentra formularios y orientaciones para inscripción, identificación y cuidado de animales de compañía.' }] },
};

@Component({
  imports: [RouterLink],
  selector: 'app-content-page',
  styleUrl: './content-page.css',
  templateUrl: './content-page.html',
})
export class ContentPage {
  readonly page: PageContent;

  constructor(route: ActivatedRoute) {
    this.page = pages[route.snapshot.data['page']] ?? pages['home'];
  }
}