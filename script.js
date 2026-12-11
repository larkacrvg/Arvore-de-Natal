(() => {
  'use strict';

  const FOTOS = [
    { src: 'imagens/foto1.jpeg', alt: 'Selfie de um grupo de colegas sorrindo na sala de aula', legenda: 'Lembrança 1: Pós-formatura do menino Cabral.' },
    { src: 'imagens/foto2.jpeg', alt: 'Quatro colegas posando juntas diante de um espelho', legenda: 'Lembrança 2: Fotão no banheiro.' },
    { src: 'imagens/foto3.jpeg', alt: 'Selfie de três colegas fazendo gestos com as mãos', legenda: 'Lembrança 3: Só os goat.' },
    { src: 'imagens/foto4.jpeg', alt: 'Colegas se divertindo no pátio à noite', legenda: 'Lembrança 4: Finalmente batemo no Mateus.' },
    { src: 'imagens/foto5.jpeg', alt: 'Selfie de duas colegas em um ambiente com luz roxa', legenda: 'Lembrança 5: Eu e mel, mel e eu.' },
    { src: 'imagens/foto6.jpeg', alt: 'Grupo de colegas reunido em volta de uma mesa à noite', legenda: 'Lembrança 6: Nosso x-salada de cada dia.' },
    { src: 'imagens/foto7.jpeg', alt: 'Selfie de uma aluna com um professor', legenda: 'Lembrança 7: Niver do Carlão.' },
    { src: 'imagens/foto8.jpeg', alt: 'Colegas sentados na sala de aula posando para a foto', legenda: 'Lembrança 8: Eu e uns cabra aqui.' }
  ];

  const reduzMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const canvas = document.getElementById('canvas');
  const cena = document.getElementById('cena');
  const aviso = document.getElementById('aviso');
  const btnLuzes = document.getElementById('btnLuzes');
  const btnNeve = document.getElementById('btnNeve');
  const btnGirar = document.getElementById('btnGirar');
  const btnCentralizar = document.getElementById('btnCentralizar');
  const navLembrancas = document.getElementById('lembrancas');
  const modal = document.getElementById('modal');
  const modalImg = document.getElementById('modalImg');
  const modalLegenda = document.getElementById('modalLegenda');
  const btnFechar = document.getElementById('btnFechar');

  (function contagem() {
    const el = document.getElementById('contagem');
    const hoje = new Date();
    let natal = new Date(hoje.getFullYear(), 11, 25);
    const zeroHoje = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
    if (zeroHoje > natal) natal = new Date(hoje.getFullYear() + 1, 11, 25);
    const dias = Math.round((natal - zeroHoje) / 86400000);
    el.textContent = dias === 0 ? 'Hoje é Natal! 🎄'
      : dias === 1 ? 'Falta 1 dia para o Natal' : `Faltam ${dias} dias para o Natal`;
  })();

  function abrirFoto(i) {
    const f = FOTOS[i];
    modalImg.src = f.src;
    modalImg.alt = f.alt;
    modalLegenda.textContent = f.legenda;
    if (typeof modal.showModal === 'function') modal.showModal();
    else modal.setAttribute('open', '');
  }
  function fecharFoto() {
    if (typeof modal.close === 'function') modal.close();
    else modal.removeAttribute('open');
  }
  btnFechar.addEventListener('click', fecharFoto);
  modal.addEventListener('click', (e) => { if (e.target === modal) fecharFoto(); });

  FOTOS.forEach((f, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'miniatura';
    b.setAttribute('aria-label', `Abrir lembrança ${i + 1}: ${f.alt}`);
    const img = document.createElement('img');
    img.src = f.src;
    img.alt = '';
    b.appendChild(img);
    b.addEventListener('click', () => abrirFoto(i));
    navLembrancas.appendChild(b);
  });

  let luzesLigadas = false;
  let nevando = !reduzMovimento;
  let girando = !reduzMovimento;
  let girarAgora = false; 

  function atualizarBotoes() {
    btnLuzes.setAttribute('aria-pressed', String(luzesLigadas));
    btnLuzes.textContent = luzesLigadas ? '💡 Apagar as luzes' : '💡 Acender as luzes';
    btnNeve.setAttribute('aria-pressed', String(nevando));
    btnGirar.setAttribute('aria-pressed', String(girando));
    document.body.classList.toggle('luzes-apagadas', !luzesLigadas);
  }
  btnLuzes.addEventListener('click', () => { luzesLigadas = !luzesLigadas; atualizarBotoes(); });
  btnNeve.addEventListener('click', () => { nevando = !nevando; atualizarBotoes(); });
  btnGirar.addEventListener('click', () => { girando = !girando; girarAgora = girando; atualizarBotoes(); });
  atualizarBotoes();

  if (!window.THREE) { aviso.hidden = false; return; }
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true });
  } catch (erro) {
    aviso.hidden = false;
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x0b1230, 45, 130);
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 250);
  const ALVO = new THREE.Vector3(0, 8, 0);

  /* luz "de jogo": ambiente + direcional dá o sombreado em blocos */
  const ambiente = new THREE.AmbientLight(0x8a9bd0, 0.7);
  scene.add(ambiente);
  const sol = new THREE.DirectionalLight(0xffffff, 0.75);
  sol.position.set(-6, 10, 8);
  scene.add(sol);
  const luzQuente = new THREE.PointLight(0xffb040, 0, 32);
  luzQuente.position.set(0, 6, 11);
  scene.add(luzQuente);
  const luzQuente2 = new THREE.PointLight(0xffb040, 0, 32);
  luzQuente2.position.set(0, 9, -11);
  scene.add(luzQuente2);

  function criarAleatorio(semente) {
    let s = semente | 0;
    return () => {
      s = (s + 0x6D2B79F5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const rnd = criarAleatorio(1225);

  function texPixel(desenhar) {
    const c = document.createElement('canvas');
    c.width = c.height = 16;
    desenhar(c.getContext('2d'));
    const t = new THREE.CanvasTexture(c);
    t.magFilter = THREE.NearestFilter;
    t.minFilter = THREE.NearestFilter;
    t.generateMipmaps = false;
    return t;
  }
  const px = (g, x, y, rgb, k) => {
    g.fillStyle = `rgb(${Math.min(255, rgb[0] * k) | 0},${Math.min(255, rgb[1] * k) | 0},${Math.min(255, rgb[2] * k) | 0})`;
    g.fillRect(x, y, 1, 1);
  };
  const ruido = (g, base, v, r) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) px(g, x, y, base, 1 + (r() - 0.5) * v);
  };
  const rgbDe = (h) => [(h >> 16) & 255, (h >> 8) & 255, h & 255];

  const texFolha = texPixel((g) => {
    const r = criarAleatorio(5);
    ruido(g, [42, 112, 52], 0.8, r);
    for (let i = 0; i < 40; i++) px(g, (r() * 16) | 0, (r() * 16) | 0, [14, 48, 24], 1);
    for (let i = 0; i < 18; i++) px(g, (r() * 16) | 0, (r() * 16) | 0, [90, 160, 90], 1);
  });
  const texTronco = texPixel((g) => {
    const r = criarAleatorio(6);
    for (let x = 0; x < 16; x++) {
      const k = [0.8, 1, 0.9, 0.7][x % 4];
      for (let y = 0; y < 16; y++) px(g, x, y, [82, 58, 36], k * (0.9 + r() * 0.2));
    }
  });
  const texNeve = texPixel((g) => {
    const r = criarAleatorio(7);
    ruido(g, [238, 244, 255], 0.1, r);
    for (let i = 0; i < 14; i++) px(g, (r() * 16) | 0, (r() * 16) | 0, [200, 215, 240], 1);
  });
  const texLampada = texPixel((g) => {
    const r = criarAleatorio(8);
    ruido(g, [255, 255, 255], 0.2, r);
    for (let i = 0; i < 30; i++) px(g, (r() * 16) | 0, (r() * 16) | 0, [255, 255, 255], 0.55);
  });
  const texOuro = texPixel((g) => {
    const r = criarAleatorio(9);
    ruido(g, [250, 205, 55], 0.25, r);
    for (let i = 0; i < 16; i++) px(g, i, 15 - i, [255, 245, 170], 1);
  });
  const texLua = texPixel((g) => {
    const r = criarAleatorio(10);
    ruido(g, [255, 244, 200], 0.1, r);
    for (let i = 0; i < 8; i++) px(g, (r() * 16) | 0, (r() * 16) | 0, [225, 212, 165], 1);
  });
  function texPresente(corpo, fita) {
    return texPixel((g) => {
      ruido(g, rgbDe(corpo), 0.18, criarAleatorio(corpo));
      for (let i = 0; i < 16; i++) {
        [7, 8].forEach((k) => { px(g, k, i, rgbDe(fita), 1); px(g, i, k, rgbDe(fita), 1); });
      }
    });
  }

  const arvore = new THREE.Group();
  scene.add(arvore);
  const cubo = new THREE.BoxGeometry(1, 1, 1);

  function blocos(pai, lista, mat, cores) {
    const m = new THREE.InstancedMesh(cubo, mat, lista.length);
    m.frustumCulled = false;
    const d = new THREE.Object3D();
    const c = new THREE.Color();
    lista.forEach((p, i) => {
      d.position.set(p[0], p[1], p[2]);
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
      if (cores) m.setColorAt(i, cores(i, c));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    pai.add(m);
    return m;
  }

  const chaoLista = [];
  for (let x = -10; x <= 10; x++) for (let z = -10; z <= 10; z++) chaoLista.push([x, -0.5, z]);
  blocos(scene, chaoLista, new THREE.MeshLambertMaterial({ map: texNeve }), (i, c) => c.setScalar(0.88 + rnd() * 0.12));

  const troncoLista = [];
  for (let y = 0; y <= 13; y++) troncoLista.push([0, y + 0.5, 0]);
  blocos(arvore, troncoLista, new THREE.MeshLambertMaterial({ map: texTronco }));

  const folhas = [];
  const raioPorY = {};
  const ocupado = new Set();
  const chave = (x, y, z) => `${x},${y},${z}`;
  for (let y = 2; y <= 14; y++) {
    const t = (y - 2) / 12;
    const rr = 4.6 * (1 - t);
    const r = Math.max(0, Math.round(y % 2 === 0 ? rr + 0.4 : rr - 0.6));
    raioPorY[y] = r;
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (Math.abs(dx) + Math.abs(dz) > r * 1.5) continue;
        if (dx === 0 && dz === 0 && y < 14) continue;
        folhas.push([dx, y, dz]);
        ocupado.add(chave(dx, y, dz));
      }
    }
  }

  const borda = [];
  folhas.forEach((f, i) => {
    if (f[1] < 3 || f[1] > 13) return;
    const [x, y, z] = f;
    if (![[1, 0], [-1, 0], [0, 1], [0, -1]].every(([a, b]) => ocupado.has(chave(x + a, y, z + b)))) borda.push(i);
  });
  for (let i = borda.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [borda[i], borda[j]] = [borda[j], borda[i]];
  }
  const indicesLampada = new Set(borda.slice(0, 48));
  const folhasVisiveis = [];
  const lampA = [];
  const lampB = [];
  folhas.forEach((f, i) => {
    const p = [f[0], f[1] + 0.5, f[2]];
    if (!indicesLampada.has(i)) folhasVisiveis.push(p);
    else (lampA.length <= lampB.length ? lampA : lampB).push(p);
  });
  blocos(arvore, folhasVisiveis, new THREE.MeshLambertMaterial({ map: texFolha }), (i, c) => c.setScalar(0.75 + rnd() * 0.3));

  const CORES_LAMP = [0xff4040, 0xffd84a, 0x4bd96b, 0x4aa8ff, 0xff7bd5, 0xffffff];
  const matLampA = new THREE.MeshBasicMaterial({ map: texLampada });
  const matLampB = new THREE.MeshBasicMaterial({ map: texLampada });
  blocos(arvore, lampA, matLampA, (i, c) => c.setHex(CORES_LAMP[i % CORES_LAMP.length]));
  blocos(arvore, lampB, matLampB, (i, c) => c.setHex(CORES_LAMP[(i + 3) % CORES_LAMP.length]));

  /* estrela de blocos dourados no topo */
  const matOuro = new THREE.MeshBasicMaterial({ map: texOuro });
  const estrela = new THREE.Group();
  [
    '..X..',
    '.XXX.',
    'XXXXX',
    '.XXX.',
    '.X.X.'
  ].forEach((linha, ry) => {
    [...linha].forEach((ch, rx) => {
      if (ch !== 'X') return;
      const b = new THREE.Mesh(cubo, matOuro);
      b.scale.setScalar(0.7);
      b.position.set((rx - 2) * 0.7, (4 - ry) * 0.7, 0);
      estrela.add(b);
    });
  });
  estrela.position.set(0, 15.6, 0);
  arvore.add(estrela);

  /* presentes de blocos */
  [
    { x: 2, z: 1, corpo: 0xb3121f, fita: 0xf0e6b0 },
    { x: -2, z: 2, corpo: 0x2f6fd1, fita: 0xffffff },
    { x: 1, z: -2, corpo: 0x2f9f4a, fita: 0xb3121f },
    { x: -2, z: -1, corpo: 0x8e44ad, fita: 0xf0e6b0 },
    { x: 5, z: 3, corpo: 0xf0ece0, fita: 0xb3121f },
    { x: -5, z: -3, corpo: 0xe67e22, fita: 0x2f6fd1 },
    { x: 3, z: -5, corpo: 0xb3121f, fita: 0xffffff }
  ].forEach((p) => {
    const m = new THREE.Mesh(cubo, new THREE.MeshLambertMaterial({ map: texPresente(p.corpo, p.fita) }));
    m.position.set(p.x, 0.5, p.z);
    arvore.add(m);
  });

  const nucleo = new THREE.Mesh(
    new THREE.CylinderGeometry(2.6, 2.6, 15, 8),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  nucleo.position.y = 7.5;
  arvore.add(nucleo);

  const carregador = new THREE.TextureLoader();
  const hitboxes = [];
  const bolas = [];
  const ALTURAS = [3.5, 5.0, 6.5, 8.0, 9.5, 4.2, 6.0, 7.6];
  const geoPeq = new THREE.BoxGeometry(0.2, 0.2, 0.2);

  FOTOS.forEach((foto, i) => {
    const yb = ALTURAS[i % ALTURAS.length];
    const ang = i * 2.4 + 0.5;
    const raioArv = raioPorY[Math.floor(yb)] + 0.5;
    const dist = raioArv + 1.1;
    const centro = new THREE.Vector3(Math.cos(ang) * dist, yb + 0.5, Math.sin(ang) * dist);

    const grupo = new THREE.Group();
    grupo.position.copy(centro);
    arvore.add(grupo);

    const matFoto = new THREE.MeshBasicMaterial({ color: 0xf5e6b8 });
    grupo.add(new THREE.Mesh(new THREE.CircleGeometry(0.75, 40), matFoto));
    const verso = new THREE.Mesh(new THREE.CircleGeometry(0.75, 40), new THREE.MeshBasicMaterial({ color: 0xd4a017 }));
    verso.rotation.y = Math.PI;
    verso.position.z = -0.03;
    grupo.add(verso);

    const usados = new Set();
    for (let k = 0; k < 24; k++) {
      const a = (k / 24) * Math.PI * 2;
      const x = Math.round((Math.cos(a) * 0.95) / 0.2) * 0.2;
      const y = Math.round((Math.sin(a) * 0.95) / 0.2) * 0.2;
      const id = `${x.toFixed(1)}|${y.toFixed(1)}`;
      if (usados.has(id)) continue;
      usados.add(id);
      const b = new THREE.Mesh(geoPeq, matOuro);
      b.position.set(x, y, 0);
      grupo.add(b);
    }
    const gancho = new THREE.Mesh(geoPeq, matOuro);
    gancho.position.set(0, 1.25, 0);
    grupo.add(gancho);

    grupo.lookAt(centro.x * 2, centro.y, centro.z * 2); /* foto virada para fora da árvore */

    const hit = new THREE.Mesh(
      new THREE.SphereGeometry(1.3, 10, 10),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    hit.position.copy(centro);
    hit.userData.indice = i;
    arvore.add(hit);
    hitboxes.push(hit);

    bolas.push({ matFoto, carregada: false });
    carregador.load(
      foto.src,
      (tex) => {
        tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

        const prop = tex.image.width / tex.image.height;
        if (prop > 1) { tex.repeat.set(1 / prop, 1); tex.offset.set((1 - 1 / prop) / 2, 0); }
        else { tex.repeat.set(1, prop); tex.offset.set(0, (1 - prop) / 2); }
        matFoto.map = tex;
        matFoto.color.set(0xffffff);
        matFoto.needsUpdate = true;
        bolas[i].carregada = true;
      },
      undefined,
      () => {}
    );
  });

  const lua = new THREE.Mesh(
    new THREE.PlaneGeometry(9, 9),
    new THREE.MeshBasicMaterial({ map: texLua, fog: false })
  );
  lua.position.set(-32, 38, -80);
  scene.add(lua);

  const NUM_ESTRELAS = 110;
  const posEstrelas = new Float32Array(NUM_ESTRELAS * 3);
  for (let i = 0; i < NUM_ESTRELAS; i++) {
    const a = rnd() * Math.PI * 2;
    const h = 0.2 + rnd() * 0.8;
    const R = 120;
    posEstrelas[i * 3] = Math.cos(a) * R * Math.sqrt(1 - h * h);
    posEstrelas[i * 3 + 1] = h * R * 0.7 + 5;
    posEstrelas[i * 3 + 2] = Math.sin(a) * R * Math.sqrt(1 - h * h) - 20;
  }
  const geoEstrelas = new THREE.BufferGeometry();
  geoEstrelas.setAttribute('position', new THREE.BufferAttribute(posEstrelas, 3));
  scene.add(new THREE.Points(geoEstrelas, new THREE.PointsMaterial({ size: 0.9, color: 0xffffff, fog: false })));

  const NUM_NEVE = 520;
  const posNeve = new Float32Array(NUM_NEVE * 3);
  const velNeve = new Float32Array(NUM_NEVE);
  for (let i = 0; i < NUM_NEVE; i++) {
    posNeve[i * 3] = (Math.random() - 0.5) * 28;
    posNeve[i * 3 + 1] = Math.random() * 24;
    posNeve[i * 3 + 2] = (Math.random() - 0.5) * 28;
    velNeve[i] = 1.2 + Math.random() * 1.2;
  }
  const geoNeve = new THREE.BufferGeometry();
  geoNeve.setAttribute('position', new THREE.BufferAttribute(posNeve, 3));
  const neve = new THREE.Points(geoNeve, new THREE.PointsMaterial({ size: 0.28, color: 0xffffff }));
  neve.frustumCulled = false;
  scene.add(neve);

  const ROT_INICIAL = 0.3, INCL_INICIAL = 0.2;
  let rotY = ROT_INICIAL;
  let inclinacao = INCL_INICIAL;
  let zoom = 1;
  let ultimaInteracao = -10;
  let distBase = 27;

  function posicionarCamera() {
    const d = distBase * zoom;
    camera.position.set(ALVO.x, ALVO.y + Math.sin(inclinacao) * d, ALVO.z + Math.cos(inclinacao) * d);
    camera.lookAt(ALVO);
  }

  function redimensionar() {
    const w = Math.max(cena.clientWidth, 1);
    const h = Math.max(cena.clientHeight, 1);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    /* garante que a árvore inteira caiba na tela em retrato e em paisagem */
    distBase = Math.max(27, 19 / camera.aspect);
    posicionarCamera();
  }
  if ('ResizeObserver' in window) new ResizeObserver(redimensionar).observe(cena);
  window.addEventListener('resize', redimensionar);
  redimensionar();

  btnCentralizar.addEventListener('click', () => {
    rotY = ROT_INICIAL; inclinacao = INCL_INICIAL; zoom = 1;
    ultimaInteracao = clock.elapsedTime;
    posicionarCamera();
  });

  const limitar = (v, a, b) => Math.min(b, Math.max(a, v));
  const ponteiros = new Map();
  const raio = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let inicio = null;
  let moveu = false;
  let distPinca = 0;

  function bolaEm(e) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    raio.setFromCamera(ndc, camera);
   
    const primeiro = raio.intersectObjects(hitboxes.concat([nucleo]), false)[0];
    return primeiro && primeiro.object.userData.indice !== undefined ? primeiro.object.userData.indice : -1;
  }

  function distanciaDosDedos() {
    const [a, b] = Array.from(ponteiros.values());
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId);
    ponteiros.set(e.pointerId, { x: e.clientX, y: e.clientY });
    ultimaInteracao = clock.elapsedTime;
    if (ponteiros.size === 1) {
      inicio = { x: e.clientX, y: e.clientY };
      moveu = false;
    } else if (ponteiros.size === 2) {
      moveu = true;
      distPinca = distanciaDosDedos();
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    const p = ponteiros.get(e.pointerId);
    if (!p) {
      if (e.pointerType === 'mouse') canvas.classList.toggle('sobre-bola', bolaEm(e) >= 0);
      return;
    }
    ultimaInteracao = clock.elapsedTime;
    if (ponteiros.size === 1) {
      if (Math.hypot(e.clientX - inicio.x, e.clientY - inicio.y) > 6) moveu = true;
      if (moveu) {
        rotY += (e.clientX - p.x) * 0.008;
        inclinacao = limitar(inclinacao + (e.clientY - p.y) * 0.004, 0, 0.55);
      }
      p.x = e.clientX; p.y = e.clientY;
    } else if (ponteiros.size === 2) {
      p.x = e.clientX; p.y = e.clientY;
      const nova = distanciaDosDedos();
      if (distPinca > 0) zoom = limitar(zoom * (distPinca / nova), 0.5, 1.3);
      distPinca = nova;
    }
    posicionarCamera();
  });

  function soltar(e) {
    if (e.type === 'pointerup' && ponteiros.size === 1 && !moveu) {
      const i = bolaEm(e);
      if (i >= 0) abrirFoto(i);
    }
    ponteiros.delete(e.pointerId);
    distPinca = 0;
  }
  canvas.addEventListener('pointerup', soltar);
  canvas.addEventListener('pointercancel', soltar);

  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    zoom = limitar(zoom * (1 + e.deltaY * 0.001), 0.5, 1.3);
    posicionarCamera();
  }, { passive: false });


  const clock = new THREE.Clock();
  let brilhoGeral = 0; 

  function animar() {
    requestAnimationFrame(animar);
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    const alvo = luzesLigadas ? 1 : 0;
    brilhoGeral += (alvo - brilhoGeral) * Math.min(1, dt * 5);
    if (Math.abs(alvo - brilhoGeral) < 0.002) brilhoGeral = alvo;

    const pa = reduzMovimento ? 1 : 0.72 + 0.28 * Math.sin(t * 3);
    const pb = reduzMovimento ? 1 : 0.72 + 0.28 * Math.sin(t * 3 + Math.PI);
    matLampA.color.setScalar(0.14 + 0.86 * brilhoGeral * pa);
    matLampB.color.setScalar(0.14 + 0.86 * brilhoGeral * pb);
    matOuro.color.setScalar(0.6 + 0.4 * brilhoGeral);
    luzQuente.intensity = 1.5 * brilhoGeral;
    luzQuente2.intensity = 1.1 * brilhoGeral;
    ambiente.intensity = 0.6 + 0.15 * brilhoGeral;
    bolas.forEach((b) => { if (b.carregada) b.matFoto.color.setScalar(0.65 + 0.35 * brilhoGeral); });

    if (!reduzMovimento) estrela.rotation.y = t * 0.8;

    if (girarAgora) { ultimaInteracao = -10; girarAgora = false; }

    if (girando && ponteiros.size === 0 && t - ultimaInteracao > 2.5) rotY += dt * (reduzMovimento ? 0.12 : 0.25);
    arvore.rotation.y = rotY;

    neve.visible = nevando;
    if (nevando) {
      for (let i = 0; i < NUM_NEVE; i++) {
        let y = posNeve[i * 3 + 1] - velNeve[i] * dt;
        if (y < 0) y = 24;
        posNeve[i * 3 + 1] = y;
      }
      geoNeve.attributes.position.needsUpdate = true;
    }

    renderer.render(scene, camera);
  }
  animar();
})();
