/* --- MÁQUINA DE ESCRIBIR --- */
const elType = document.getElementById('typewriter');
const frasesTypewriter = [
  'Estoy interesado en electrónica',
  'Me gusta la marroquinería',
  'Estoy interesado en UX/UI',
  'Estoy estudiando arquitectura',
  'Interesado en informática',
  'Apasionado en la fotografía'
];

const esperar = ms => new Promise(res => setTimeout(res, ms));

async function escribir(texto, velocidad = 65) {
  for (let i = 0; i < texto.length; i++) {
    elType.textContent += texto[i];
    await esperar(velocidad);
  }
}

async function borrar(cantidad, velocidad = 35) {
  for (let i = 0; i < cantidad; i++) {
    elType.textContent = elType.textContent.slice(0, -1);
    await esperar(velocidad);
  }
}

async function cicloTypewriter() {
  while (true) {
    for (const frase of frasesTypewriter) {
      await escribir(frase);
      await esperar(2400);
      await borrar(frase.length);
      await esperar(350);
    }
  }
}
cicloTypewriter();

/* --- BICHITO ANIMADO CON CASCO DE ARQUITECTO PIXELADO (20x18) --- */
const bicho = document.getElementById('bicho');
const cuerpoBicho = document.getElementById('cuerpo-bicho');
const portada = document.getElementById('inicio');
const nombre = document.getElementById('nombre');

const frame1 = [
  '......BBBBBB........',
  '....BBWWLLWWBB......',
  '...BWWLLWWLLGGB.....',
  '..BWWLLWWWWLLGGB....',
  '..BWLLWWGGWWLGGB....',
  '.BWWLWWGGGGWWLGGB...',
  '.BWLWWWGGGGWWLGGB...',
  'BGGDDDDDDDDDDDDGGBB.',
  'BBGGGGWWWWWWGGGGGGDB',
  '.BBBBBBBBBBBBBBBBBB.',
  '...BNNNNNNNNNNNNB...',
  '...BNONNNNNNNONNB...',
  '...BNONNNNNNNONNB...',
  '.BBBNNNNNNNNNNNNBBB.',
  '.BNNNNNNNNNNNNNNNNB.',
  '.BBBNNNNNNNNNNNNBBB.',
  '...BNB.BNB..BNB.BNB.',
  '...BBB.BBB..BBB.BBB.'
];

const frame2 = [
  '....................',
  '......BBBBBB........',
  '....BBWWLLWWBB......',
  '...BWWLLWWLLGGB.....',
  '..BWWLLWWWWLLGGB....',
  '..BWLLWWGGWWLGGB....',
  '.BWWLWWGGGGWWLGGB...',
  'BGGDDDDDDDDDDDDGGBB.',
  'BBGGGGWWWWWWGGGGGGDB',
  '.BBBBBBBBBBBBBBBBBB.',
  '...BNNNNNNNNNNNNB...',
  '...BNONNNNNNNONNB...',
  '...BNONNNNNNNONNB...',
  '.BBBNNNNNNNNNNNNBBB.',
  '.BNNNNNNNNNNNNNNNNB.',
  '.BBBNNNNNNNNNNNNBBB.',
  '....BNB.BN..BN.BNB..',
  '....BBB.BB..BB.BBB..'
];

const colores = {
  B: '#1c1816',
  W: '#ffffff',
  L: '#e2e6ea',
  G: '#a6adb5',
  D: '#6c737a',
  N: '#d97652',
  O: '#111111'
};

function generarSombras(matriz) {
  const sombras = [];
  matriz.forEach((fila, y) => {
    [...fila].forEach((letra, x) => {
      if (colores[letra]) {
        sombras.push(`calc(${x} * var(--px)) calc(${y} * var(--px)) 0 ${colores[letra]}`);
      }
    });
  });
  return sombras.join(',');
}

const sombrasFrames = [generarSombras(frame1), generarSombras(frame2)];
let frameActual = 0;
let bichoActivo = false;
let rafId = null;
let timerBicho = null;
cuerpoBicho.style.boxShadow = sombrasFrames[0];

setInterval(() => {
  if (bichoActivo) {
    frameActual = (frameActual + 1) % 2;
    cuerpoBicho.style.boxShadow = sombrasFrames[frameActual];
  }
}, 200);

const ALTO_DIBUJO = frame1.length;

function pxActual() { return parseFloat(getComputedStyle(bicho).getPropertyValue('--px')) || 3; }
function mezclar(a, b, t) { return a + (b - a) * t; }
function suave(t) { return t * t * (3 - 2 * t); }
function rampa(y, a, b) { return Math.max(0, Math.min(1, (y - a) / (b - a))); }

function ocultarBicho() {
  bichoActivo = false;
  bicho.style.opacity = 0;
  bicho.style.transform = 'translate(-200px, -200px)';
  if (rafId) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
}

function seguirRuta(puntos, t) {
  const n = puntos.length - 1;
  const pos = t * n;
  const i = Math.min(n - 1, Math.floor(pos));
  const localT = pos - i;
  const A = puntos[i], B = puntos[i + 1];
  const s = localT * localT * (3 - 2 * localT);
  const x = mezclar(A.x, B.x, localT);
  const y = mezclar(A.y, B.y, s) - (A.arco || 0) * Math.sin(Math.PI * localT);
  const giro = mezclar(A.giro || 0, B.giro || 0, localT);
  return { x, y, giro };
}

function animar(duracion, posicionEn, alTerminar) {
  const inicio = performance.now();
  function cuadro(ahora) {
    if (!bichoActivo) return;
    const r = portada.getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight) {
      ocultarBicho();
      alTerminar();
      return;
    }
    const t = Math.min(1, (ahora - inicio) / duracion);
    const pos = posicionEn(t);
    bicho.style.transform = `translate(${pos.x}px, ${pos.y}px) rotate(${pos.giro || 0}deg)`;
    if (t < 1) {
      rafId = requestAnimationFrame(cuadro);
    } else {
      rafId = null;
      alTerminar();
    }
  }
  rafId = requestAnimationFrame(cuadro);
}

const animaciones = [
  function (W, H, nom, fin) {
    const alt = ALTO_DIBUJO * pxActual();
    const puntos = [
      { x: -0.08 * W, y: H - alt, arco: 0, giro: 0 },
      { x: 0.16 * W, y: H - alt, arco: 10, giro: 0 },
      { x: 0.14 * W, y: 80, arco: 20, giro: -10 },
      { x: 0.33 * W, y: nom.top - alt, arco: 40, giro: 15 },
      { x: 0.45 * W, y: nom.top - alt, arco: 50, giro: 0 },
      { x: 0.78 * W, y: 65, arco: 160, giro: 20 },
      { x: 0.86 * W, y: 65, arco: 35, giro: 0 },
      { x: 0.94 * W, y: 65, arco: 30, giro: -10 },
      { x: W + 100,  y: -40, arco: 20, giro: 15 }
    ];
    animar(6200, t => seguirRuta(puntos, t), fin);
  },
  function (W, H, nom, fin) {
    const alt = ALTO_DIBUJO * pxActual();
    const puntos = [
      { x: 0.08 * W, y: -alt - 20, arco: 0, giro: 0 },
      { x: 0.16 * W, y: 70, arco: 40, giro: 15 },
      { x: 0.22 * W, y: H - alt, arco: 20, giro: 0 },
      { x: 0.28 * W, y: H - alt, arco: 70, giro: 0 },
      { x: 0.34 * W, y: H - alt, arco: 50, giro: 0 },
      { x: 0.56 * W, y: H - alt, arco: 10, giro: 0 },
      { x: 0.66 * W, y: nom.top - alt, arco: 140, giro: -10 },
      { x: 0.88 * W, y: nom.top - alt, arco: 120, giro: 15 },
      { x: W + 100,  y: H * 0.75, arco: 40, giro: 30 }
    ];
    animar(6500, t => seguirRuta(puntos, t), fin);
  },
  function (W, H, nom, fin) {
    const alt = ALTO_DIBUJO * pxActual();
    const puntos = [
      { x: -0.08 * W, y: H * 0.52, arco: 0, giro: 0 },
      { x: 0.22 * W, y: H * 0.85, arco: 110, giro: 15 },
      { x: 0.30 * W, y: nom.top - alt, arco: 190, giro: -10 },
      { x: 0.76 * W, y: H * 0.88, arco: 220, giro: 20 },
      { x: W + 100,  y: H * 0.35, arco: 60, giro: -15 }
    ];
    animar(5800, t => seguirRuta(puntos, t), fin);
  },
  function (W, H, nom, fin) {
    const alt = ALTO_DIBUJO * pxActual();
    const puntos = [
      { x: -0.08 * W, y: H * 0.88, arco: 0, giro: 0 },
      { x: 0.12 * W, y: H - alt, arco: 50, giro: 0 },
      { x: 0.28 * W, y: nom.top - alt, arco: 180, giro: 10 },
      { x: 0.48 * W, y: nom.top - alt, arco: 18, giro: 0 },
      { x: 0.72 * W, y: H - alt, arco: 190, giro: -15 },
      { x: 0.80 * W, y: H - alt, arco: 60, giro: 0 },
      { x: W + 100,  y: H * 0.55, arco: 90, giro: 10 }
    ];
    animar(6000, t => seguirRuta(puntos, t), fin);
  }
];

let ultimaAnimacion = -1;
function lanzarBicho() {
  if (bichoActivo) return;
  const caja = portada.getBoundingClientRect();
  if (caja.bottom < 0 || caja.top > window.innerHeight) { programarBicho(); return; }

  const nomCaja = nombre.getBoundingClientRect();
  const nom = {
    top: nomCaja.top - caja.top,
    bottom: nomCaja.bottom - caja.top,
    height: nomCaja.height
  };

  let i;
  do { i = Math.floor(Math.random() * animaciones.length); } while (i === ultimaAnimacion);
  ultimaAnimacion = i;

  bichoActivo = true;
  bicho.style.opacity = 1;
  animaciones[i](caja.width, caja.height, nom, () => {
    ocultarBicho();
    programarBicho();
  });
}

function programarBicho() {
  clearTimeout(timerBicho);
  timerBicho = setTimeout(lanzarBicho, 2500 + Math.random() * 4000);
}

/* El bichito sale apenas carga la página; después respeta los tiempos de siempre */
setTimeout(lanzarBicho, 400);

/* --- PORTAFOLIO, SCROLL, TÍTULO DINÁMICO Y FONDO NEGRO --- */
const tramo = document.getElementById('tramo');
const rosa = document.getElementById('rosa');
const foto2 = document.getElementById('foto2');
const franja = document.getElementById('franja');
const panel = document.getElementById('panel');
const panelDisciplinas = document.getElementById('panel-disciplinas');
const panelIntereses = document.getElementById('panel-intereses');
const tituloNav = document.getElementById('titulo-nav');
const seccionArquitectura = document.getElementById('arquitectura');
let textoObjetivoNav = 'CURRÍCULUM';
let timerTituloNav = null;

function cambiarTituloNav(nuevoTexto) {
  if (textoObjetivoNav === nuevoTexto) return;
  textoObjetivoNav = nuevoTexto;
  clearTimeout(timerTituloNav);
  tituloNav.classList.add('cambiando');
  timerTituloNav = setTimeout(() => {
    tituloNav.textContent = nuevoTexto;
    tituloNav.classList.remove('cambiando');
  }, 250);
}

function posicion(paradas, p) {
  for (let i = 0; i < paradas.length - 1; i++) {
    const A = paradas[i], B = paradas[i + 1];
    if (p >= A.p && p <= B.p) {
      const t = suave((p - A.p) / (B.p - A.p));
      return { x: mezclar(A.x, B.x, t), y: mezclar(A.y, B.y, t), e: mezclar(A.e, B.e, t) };
    }
  }
  return p < paradas[0].p ? paradas[0] : paradas[paradas.length - 1];
}

function obtenerParadasRosa() {
  const esMovil = window.innerWidth < 768;
  const x = esMovil ? 0 : -32;
  return [
    { p: 0.055, x: x, y: 6, e: esMovil ? 1.0 : 1.1 },
    { p: 0.24, x: x, y: 6, e: esMovil ? 1.0 : 1.1 }
  ];
}

function obtenerParadasFoto2() {
  const esMovil = window.innerWidth < 768;
  const x = esMovil ? 0 : 32;
  return [
    { p: 0.30, x: x, y: 6, e: 1.0 },
    { p: 0.44, x: x, y: 6, e: 1.0 }
  ];
}

function colocar(img, paradas, p, entraIni, entraFin, saleIni, saleFin) {
  const pos = posicion(paradas, p);
  const visible = Math.min(suave(rampa(p, entraIni, entraFin)), 1 - suave(rampa(p, saleIni, saleFin)));
  img.style.opacity = visible;
  img.style.filter = window.innerWidth >= 768 ? `blur(${(1 - visible) * 10}px)` : 'none';
  img.style.transform = `translate(-50%, -50%) translate(${pos.x}vw, ${pos.y}vh) scale(${pos.e})`;
}

function actualizar() {
  const alto = window.innerHeight;
  const inicio = tramo.offsetTop;
  const fin = inicio + tramo.offsetHeight - alto;
  const y = window.scrollY;

  const umbralPortafolio = seccionArquitectura.offsetTop - alto * 0.35;
  cambiarTituloNav(y >= umbralPortafolio ? 'PORTAFOLIO' : 'CURRÍCULUM');

  /* El fondo se oscurece al entrar a Fotografía y ya no regresa a blanco */
  const oscuridad = suave(rampa(y, inicio - alto * 0.9, inicio));
  const fondo = Math.round(mezclar(255, 0, oscuridad));
  const letra = Math.round(mezclar(17, 255, oscuridad));
  const rgbFondo = `rgb(${fondo},${fondo},${fondo})`;
  const rgbLetra = `rgb(${letra},${letra},${letra})`;

  document.body.style.background = rgbFondo;
  document.body.style.color = rgbLetra;
  franja.style.background = `linear-gradient(to bottom, ${rgbFondo} 0%, ${rgbFondo} 60%, rgba(${fondo},${fondo},${fondo},0) 100%)`;
  panel.style.background = rgbFondo;
  panel.style.color = rgbLetra;
  panelDisciplinas.style.background = rgbFondo;
  panelDisciplinas.style.color = rgbLetra;
  panelIntereses.style.background = rgbFondo;
  panelIntereses.style.color = rgbLetra;

  const p = rampa(y, inicio, fin);
  /* Tramo del doble de largo: los tiempos se ajustaron a la mitad para que las fotos se vean igual de separadas que antes */
  colocar(rosa, obtenerParadasRosa(), p, 0.035, 0.065, 0.24, 0.28);
  colocar(foto2, obtenerParadasFoto2(), p, 0.29, 0.33, 0.44, 0.475);
}

let ticking = false;
window.addEventListener('scroll', () => {
  rosa.classList.remove('enfocar-entrada');
  if (!ticking) {
    requestAnimationFrame(() => {
      actualizar();
      ticking = false;
    });
    ticking = true;
  }
});
window.addEventListener('resize', actualizar);
actualizar();

/* --- CONTACTO: REFERENCIAS MÁS RÁPIDO (0.3 s de espera) --- */
const seccionContacto = document.getElementById('contacto');
let referenciasMostradas = false;
let timerReferencias = null;

function iniciarSecuenciaContacto() {
  if (referenciasMostradas || timerReferencias) return;
  timerReferencias = setTimeout(() => {
    seccionContacto.classList.add('mostrar-referencias');
    referenciasMostradas = true;
    timerReferencias = null;
    observadorContacto.disconnect();
  }, 300);
}

const observadorContacto = new IntersectionObserver((entradas) => {
  entradas.forEach(entrada => {
    if (entrada.isIntersecting) iniciarSecuenciaContacto();
  });
}, { threshold: 0.4 });
observadorContacto.observe(seccionContacto);

/* --- PANEL LATERAL Y PANELES APARTE --- */
const btnMenu = document.getElementById('btn-menu');
const cerrarPanel = document.getElementById('cerrar-panel');
const fondoPanel = document.getElementById('fondo-panel');
const btnDisciplinas = document.getElementById('btn-disciplinas');
const btnIntereses = document.getElementById('btn-intereses');

function abrirPanel() {
  panel.classList.add('abierto');
  fondoPanel.classList.add('abierto');
}

function cerrarSubpaneles() {
  panelDisciplinas.classList.remove('abierto');
  panelIntereses.classList.remove('abierto');
  btnDisciplinas.classList.remove('abierto');
  btnIntereses.classList.remove('abierto');
  btnDisciplinas.setAttribute('aria-expanded', 'false');
  btnIntereses.setAttribute('aria-expanded', 'false');
}

function cerrarElPanel() {
  panel.classList.remove('abierto');
  cerrarSubpaneles();
  fondoPanel.classList.remove('abierto');
}

btnMenu.addEventListener('click', abrirPanel);
cerrarPanel.addEventListener('click', cerrarElPanel);
fondoPanel.addEventListener('click', cerrarElPanel);

function alternarSubpanel(boton, subpanel) {
  const estabaAbierto = subpanel.classList.contains('abierto');
  cerrarSubpaneles();
  if (!estabaAbierto) {
    subpanel.classList.add('abierto');
    boton.classList.add('abierto');
    boton.setAttribute('aria-expanded', 'true');
  }
}

btnDisciplinas.addEventListener('click', () => alternarSubpanel(btnDisciplinas, panelDisciplinas));
btnIntereses.addEventListener('click', () => alternarSubpanel(btnIntereses, panelIntereses));

/* --- TRANSICIÓN DIFUMINADA --- */
const cortina = document.getElementById('cortina');
const DURACION = 450;
let ocupado = false;

document.querySelectorAll('nav a[href^="#"], .panel-lateral-extra a[href^="#"]').forEach(enlace => {
  enlace.addEventListener('click', evento => {
    evento.preventDefault();
    const selector = enlace.getAttribute('href');
    const destino = document.querySelector(selector);
    if (!destino || ocupado) return;
    ocupado = true;
    cerrarElPanel();

    cortina.style.background = document.body.style.background || '#fff';
    cortina.style.opacity = 1;

    setTimeout(() => {
      document.documentElement.style.scrollBehavior = 'auto';

      let scrollDestino = destino.getBoundingClientRect().top + window.scrollY;
      if (selector === '#fotografia') {
        scrollDestino = tramo.offsetTop + ((tramo.offsetHeight - window.innerHeight) * 0.065);
      }

      window.scrollTo(0, scrollDestino);
      actualizar();

      if (selector === '#fotografia') {
        rosa.classList.remove('enfocar-entrada');
        void rosa.offsetWidth;
        rosa.classList.add('enfocar-entrada');
      }

      if (selector === '#contacto') {
        iniciarSecuenciaContacto();
      }

      cortina.style.background = document.body.style.background;
      requestAnimationFrame(() => {
        cortina.style.opacity = 0;
        setTimeout(() => { ocupado = false; }, DURACION);
      });
    }, DURACION);
  });
});

/* --- QR DIGITALIZADO (Fundación Kinal) --- */
const qrFilas = [
  '11111110010110101010011111110',
  '10000010110001011100010000010',
  '10111010011010100111010111010',
  '10111010101101011010010111010',
  '10111010010110100101010111010',
  '10000010101001011010010000010',
  '11111110101010101010111111110',
  '00000000110100110101000000000',
  '10110111001011001010110101101',
  '01001001100110101101001010010',
  '11010110010101010011110110101',
  '00101001101100110100101001010',
  '10110111010011001011010110110',
  '01001000101100110100101001001',
  '11010111010011001011010110110',
  '00101000101100110100101001001',
  '10110111010011001011010110110',
  '01001000101100110100101001001',
  '11010111010011001011010110110',
  '00000000100101011010100101001',
  '11111110010110100101010110110',
  '10000010101001011010010100101',
  '10111010010110100101010111010',
  '10111010101001011010010001101',
  '10111010010110100101011010010',
  '10000010101001011010010110101',
  '11111110010110100101010010110',
  '00000000101001011010010101001',
  '11111110010110100101010110110'
];

function dibujarQR() {
  const n = qrFilas.length;
  const celda = 6;
  const margen = 4;
  const lado = (n + margen * 2) * celda;
  const lienzo = document.createElement('canvas');
  lienzo.width = lado;
  lienzo.height = lado;
  lienzo.className = 'qr-unico';
  const ctx = lienzo.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, lado, lado);
  ctx.fillStyle = '#000000';
  qrFilas.forEach((fila, y) => {
    [...fila].forEach((c, x) => {
      if (c === '1') ctx.fillRect((x + margen) * celda, (y + margen) * celda, celda, celda);
    });
  });
  document.getElementById('qr-contenedor').appendChild(lienzo);
}
dibujarQR();