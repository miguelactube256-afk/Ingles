(function(){
  const app = document.getElementById('app');
  const scenes = [...document.querySelectorAll('.scene')];
  const navDots = [...document.querySelectorAll('.nav-dot')];
  const progress = document.getElementById('progressBar');
  const chapterNumber = document.getElementById('chapterNumber');
  const chapterName = document.getElementById('chapterName');
  const cursorDot = document.querySelector('.cursor-dot');
  const cursorRing = document.querySelector('.cursor-ring');
  const truthButton = document.getElementById('truthButton');
  const loader = document.getElementById('loader');
  let index = 0;
  let locked = false;
  let lastWheel = 0;
  const mobile = window.matchMedia('(max-width: 980px)').matches;

  const clamp = (n,min,max)=>Math.max(min,Math.min(max,n));

  window.addEventListener('load',()=>{
    setTimeout(()=>loader.classList.add('done'),5200);
    loader.addEventListener('click',()=>loader.classList.add('done'),{once:true});
  });

  function setAccent(scene){
    const accent = scene.dataset.accent;
    const map = { amber:'#e3ac46', red:'#d34146', violet:'#9a70ff', green:'#75f0b0', silver:'#dce4ea' };
    document.documentElement.style.setProperty('--accent', map[accent] || map.amber);
  }

  function go(next){
    if(mobile) return;
    next = clamp(next,0,scenes.length-1);
    if(next === index || locked) return;
    locked = true;
    const direction = next > index ? 'down' : 'up';
    scenes[index].classList.remove('active');
    scenes[index].classList.add(direction === 'down' ? 'exit-up' : 'exit-down');
    index = next;
    scenes[index].classList.remove('exit-up','exit-down');
    scenes[index].classList.add('active');
    updateUI();
    setTimeout(()=>{
      scenes.forEach((s,i)=>{ if(i!==index) s.classList.remove('exit-up','exit-down'); });
      locked = false;
    },850);
  }

  function updateUI(){
    const active = scenes[index];
    app.dataset.chapter = index;
    setAccent(active);
    navDots.forEach((d,i)=>d.classList.toggle('active',i===index));
    progress.style.width = `${((index+1)/scenes.length)*100}%`;
    chapterNumber.textContent = String(index+1).padStart(2,'0');
    chapterName.textContent = active.dataset.title || '';
  }

  if(!mobile){
    window.addEventListener('wheel',(e)=>{
      const now = Date.now();
      if(now - lastWheel < 220) return;
      lastWheel = now;
      if(Math.abs(e.deltaY) < 15) return;
      go(index + (e.deltaY > 0 ? 1 : -1));
    },{passive:true});
    window.addEventListener('keydown',(e)=>{
      if(['ArrowDown','ArrowRight','PageDown',' '].includes(e.key)) go(index+1);
      if(['ArrowUp','ArrowLeft','PageUp'].includes(e.key)) go(index-1);
    });
  }
  navDots.forEach(dot=>dot.addEventListener('click',()=>go(Number(dot.dataset.go))));

  window.addEventListener('mousemove',(e)=>{
    const x = e.clientX, y = e.clientY;
    const px = x - innerWidth/2, py = y - innerHeight/2;
    document.documentElement.style.setProperty('--mx',`${x}px`);
    document.documentElement.style.setProperty('--my',`${y}px`);
    document.documentElement.style.setProperty('--px',px.toFixed(1));
    document.documentElement.style.setProperty('--py',py.toFixed(1));
    if(cursorDot){ cursorDot.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`; }
    if(cursorRing){ cursorRing.animate({transform:`translate(${x}px,${y}px) translate(-50%,-50%)`},{duration:420,fill:'forwards',easing:'cubic-bezier(.16,1,.3,1)'}); }
  });

  document.querySelectorAll('button,.tilt-card,.glass-panel').forEach(el=>{
    el.addEventListener('mouseenter',()=>cursorRing && cursorRing.classList.add('active'));
    el.addEventListener('mouseleave',()=>cursorRing && cursorRing.classList.remove('active'));
  });

  document.querySelectorAll('.tilt-card').forEach(card=>{
    card.addEventListener('mousemove',(e)=>{
      const r = card.getBoundingClientRect();
      const dx = (e.clientX - r.left) / r.width - .5;
      const dy = (e.clientY - r.top) / r.height - .5;
      card.style.transform = `perspective(1000px) rotateX(${(-dy*8).toFixed(2)}deg) rotateY(${(dx*10).toFixed(2)}deg) translateZ(12px)`;
    });
    card.addEventListener('mouseleave',()=>{ card.style.transform = ''; });
  });

  document.querySelectorAll('.glass-panel').forEach(panel=>{
    panel.addEventListener('mousemove',(e)=>{
      const r = panel.getBoundingClientRect();
      panel.style.setProperty('--px', (e.clientX-r.left).toFixed(1));
      panel.style.setProperty('--py', (e.clientY-r.top).toFixed(1));
    });
  });

  truthButton.addEventListener('click',()=>{
    app.classList.toggle('truth');
    truthButton.textContent = app.classList.contains('truth') ? 'Hide Truth' : 'Truth Mode';
  });

  const oracleEye = document.getElementById('oracleEye');
  oracleEye.addEventListener('click',()=>{
    app.classList.toggle('truth');
    truthButton.textContent = app.classList.contains('truth') ? 'Hide Truth' : 'Truth Mode';
  });
  oracleEye.addEventListener('keydown',(e)=>{ if(e.key==='Enter') oracleEye.click(); });

  const memoryVisual = document.getElementById('memoryVisual');
  const memoryButtons = [...document.querySelectorAll('.memory')];
  const memoryStates = [
    'radial-gradient(circle at 50% 34%, rgba(220,228,234,.2), transparent 22%)',
    'radial-gradient(circle at 54% 66%, rgba(227,172,70,.24), transparent 24%)',
    'radial-gradient(circle at 40% 62%, rgba(231,91,35,.28), transparent 28%)',
    'radial-gradient(circle at 64% 60%, rgba(227,172,70,.18), transparent 24%)',
    'radial-gradient(circle at 50% 54%, rgba(185,40,46,.24), transparent 28%)'
  ];
  memoryButtons.forEach((btn,i)=>{
    btn.addEventListener('click',()=>{
      memoryButtons.forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      if(memoryVisual) memoryVisual.style.background = memoryStates[i];
    });
  });

  document.querySelectorAll('.tarot-card').forEach(card=>{
    card.addEventListener('click',()=>card.classList.toggle('flipped'));
  });

  const themeCopy = {
    guilt:['Guilt','The narrator commits terrible crimes, and even though he tries to hide them, guilt always returns to haunt him. The second cat becomes guilt in physical form.'],
    alcoholism:['Alcoholism and self-destruction','Poe shows how addiction can destroy a person’s character. The narrator does not only destroy others; he also destroys himself.'],
    madness:['Madness','Throughout the story, we watch the narrator lose control of his own mind. Poe makes the horror psychological, not only physical.'],
    perverseness:['Perverseness','The narrator describes a strange impulse to do wrong simply because he knows he should not. Poe calls it the spirit of perverseness.'],
    justice:['Justice','The narrator believes he escaped punishment, but the hidden truth is revealed. The story suggests that conscience cannot be silenced forever.']
  };
  const themeTitle = document.getElementById('themeTitle');
  const themeText = document.getElementById('themeText');
  document.querySelectorAll('.theme-node').forEach(node=>{
    node.addEventListener('click',()=>{
      document.querySelectorAll('.theme-node').forEach(n=>n.classList.remove('active'));
      node.classList.add('active');
      const [title,text] = themeCopy[node.dataset.theme];
      themeTitle.textContent = title;
      themeText.textContent = text;
    });
  });

  const wall = document.getElementById('wallButton');
  let knocks = 0;
  wall.addEventListener('click',()=>{
    knocks++;
    wall.classList.add('knocked');
    setTimeout(()=>wall.classList.remove('knocked'),250);
    if(knocks >= 3){
      wall.classList.add('revealed');
      wall.querySelector('strong').textContent = 'truth revealed';
      app.classList.add('truth');
      truthButton.textContent = 'Hide Truth';
    }
  });

  const canvas = document.getElementById('atmosphere');
  const ctx = canvas.getContext('2d');
  let w=0,h=0,particles=[];
  function resize(){
    w = canvas.width = Math.floor(innerWidth * devicePixelRatio);
    h = canvas.height = Math.floor(innerHeight * devicePixelRatio);
    canvas.style.width = innerWidth + 'px';
    canvas.style.height = innerHeight + 'px';
    particles = Array.from({length: mobile ? 70 : 150},()=>({
      x: Math.random()*w,
      y: Math.random()*h,
      r: (Math.random()*2.8+0.5)*devicePixelRatio,
      vx: (Math.random()-.5)*0.22*devicePixelRatio,
      vy: -(Math.random()*0.22+0.04)*devicePixelRatio,
      a: Math.random()*.45+.08,
      hue: Math.random()
    }));
  }
  function draw(){
    ctx.clearRect(0,0,w,h);
    const mx = (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--mx')) || innerWidth/2) * devicePixelRatio;
    const my = (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--my')) || innerHeight/2) * devicePixelRatio;
    const grad = ctx.createRadialGradient(mx,my,0,mx,my,Math.max(w,h)*.72);
    grad.addColorStop(0,'rgba(40,31,24,.08)');
    grad.addColorStop(.35,'rgba(15,8,12,.15)');
    grad.addColorStop(1,'rgba(0,0,0,.32)');
    ctx.fillStyle = grad;
    ctx.fillRect(0,0,w,h);
    particles.forEach(p=>{
      p.x += p.vx + (mx-w/2)*0.000008;
      p.y += p.vy;
      if(p.y < -20) {p.y = h+20; p.x = Math.random()*w;}
      if(p.x < -20) p.x = w+20;
      if(p.x > w+20) p.x = -20;
      ctx.beginPath();
      ctx.fillStyle = p.hue > .82 ? `rgba(227,172,70,${p.a*.55})` : `rgba(255,255,255,${p.a*.32})`;
      ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
      ctx.fill();
    });
    for(let i=0;i<5;i++){
      const x = (w*.12 + i*w*.22 + Math.sin(Date.now()/3500+i)*50*devicePixelRatio)%w;
      const y = h*(.2 + (i%3)*.22);
      const fog = ctx.createRadialGradient(x,y,0,x,y,260*devicePixelRatio);
      fog.addColorStop(0,'rgba(255,255,255,.024)');
      fog.addColorStop(1,'rgba(255,255,255,0)');
      ctx.fillStyle = fog;
      ctx.fillRect(x-280*devicePixelRatio,y-190*devicePixelRatio,560*devicePixelRatio,380*devicePixelRatio);
    }
    requestAnimationFrame(draw);
  }
  resize();
  updateUI();
  window.addEventListener('resize',resize);
  requestAnimationFrame(draw);
})();

/* === V3 REAL INTERACTION PATCH ===
   The visible clickable cards now open cinematic character dossiers, change lighting,
   and connect to the themes chapter. Memory buttons also update a readable mini-dossier. */
(() => {
  const app = document.getElementById('app');
  const backdrop = document.getElementById('dossierBackdrop');
  const dossier = document.getElementById('characterDossier');
  const closeBtn = document.getElementById('dossierClose');
  const flash = document.getElementById('ritualFlash');
  const title = document.getElementById('dossierTitle');
  const body = document.getElementById('dossierBody');
  const eyebrow = document.getElementById('dossierEyebrow');
  const symbol = document.getElementById('dossierSymbol');
  const line = document.getElementById('dossierLine');
  const orb = document.getElementById('dossierOrb');
  const themeJump = document.getElementById('themeJump');
  const memoryDossier = document.getElementById('memoryDossier');
  let currentTheme = 'guilt';

  if (!app || !dossier) return;

  const characterData = {
    narrator: {
      eyebrow: 'Character file / unreliable narrator',
      title: 'The Narrator',
      body: 'He is both protagonist and villain. The scary part is not only what he does, but how calmly he tries to explain it. His logic sounds controlled, while his actions reveal a mind collapsing under guilt, addiction, and violence.',
      symbol: 'Broken conscience',
      line: 'Say that we cannot fully trust him because the whole story comes from a disturbed mind.',
      theme: 'madness',
      accent: '#9a70ff'
    },
    pluto: {
      eyebrow: 'Character file / innocence destroyed',
      title: 'Pluto',
      body: 'Pluto begins as loyalty and affection. Because the narrator once loved him, the violence against Pluto shows how far the narrator has fallen. The name also connects the cat to death and darkness.',
      symbol: 'Loyalty and innocence',
      line: 'Explain Pluto as the first victim and the first sign that the narrator is destroying his own humanity.',
      theme: 'perverseness',
      accent: '#e3ac46'
    },
    secondCat: {
      eyebrow: 'Character file / conscience made visible',
      title: 'The Second Cat',
      body: 'This cat feels like Pluto returned, but stronger and more terrifying. It follows the narrator like a living reminder of the crime. In the end, it does not attack him; it reveals the truth.',
      symbol: 'Guilt and revelation',
      line: 'Connect the second cat to guilt: it becomes the narrator’s conscience outside his body.',
      theme: 'guilt',
      accent: '#75f0b0'
    },
    wife: {
      eyebrow: 'Character file / the innocent witness',
      title: 'The Wife',
      body: 'She represents kindness, patience, and the goodness the narrator used to have. Her death shows that his violence has grown beyond the cat and now destroys the human world around him.',
      symbol: 'Goodness destroyed',
      line: 'Use her to show the consequence of the narrator’s complete moral collapse.',
      theme: 'justice',
      accent: '#dce4ea'
    }
  };

  const memoryCopy = [
    ['01 / Prison confession', 'The narrator tells the story from prison, already condemned. This makes the whole presentation feel like a confession file opening in the dark.'],
    ['02 / Pluto', 'Pluto is the emotional beginning of the horror: a loyal animal that becomes the first clear victim of the narrator’s cruelty.'],
    ['03 / The fire', 'The burning house works like a supernatural warning. Visually, this moment should feel like the story itself is being consumed.'],
    ['04 / The second cat', 'The second cat brings the past back. It looks like a memory that refuses to disappear and turns guilt into something visible.'],
    ['05 / The wall', 'The wall is the false ending. The narrator thinks he has hidden the truth, but the cry from inside destroys his confidence.']
  ];

  function burst() {
    if (flash) {
      flash.classList.remove('burst');
      void flash.offsetWidth;
      flash.classList.add('burst');
    }
    document.body.classList.remove('shake');
    void document.body.offsetWidth;
    document.body.classList.add('shake');
    setTimeout(() => document.body.classList.remove('shake'), 380);
  }

  function tone(freq = 220, duration = 0.055) {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.045, ctx.currentTime + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration + 0.015);
      setTimeout(() => ctx.close(), 260);
    } catch (_) {}
  }

  function openDossier(key, card) {
    const data = characterData[key];
    if (!data) return;
    currentTheme = data.theme;
    document.querySelectorAll('.tarot-card').forEach(c => c.classList.remove('flipped'));
    if (card) card.classList.add('flipped');
    eyebrow.textContent = data.eyebrow;
    title.textContent = data.title;
    body.textContent = data.body;
    symbol.textContent = data.symbol;
    line.textContent = data.line;
    orb.style.setProperty('--accent', data.accent);
    document.documentElement.style.setProperty('--accent', data.accent);
    themeJump.textContent = `connect to ${data.theme}`;
    app.classList.add('dossier-open', 'truth');
    dossier.classList.add('open');
    backdrop.classList.add('open');
    dossier.setAttribute('aria-hidden', 'false');
    backdrop.setAttribute('aria-hidden', 'false');
    burst();
    tone(key === 'secondCat' ? 330 : 196);
  }

  function closeDossier() {
    dossier.classList.remove('open');
    backdrop.classList.remove('open');
    app.classList.remove('dossier-open');
    dossier.setAttribute('aria-hidden', 'true');
    backdrop.setAttribute('aria-hidden', 'true');
    document.querySelectorAll('.tarot-card').forEach(c => c.classList.remove('flipped'));
  }

  document.querySelectorAll('.tarot-card[data-character]').forEach(card => {
    card.addEventListener('click', (event) => {
      event.preventDefault();
      openDossier(card.dataset.character, card);
    });
  });

  closeBtn?.addEventListener('click', closeDossier);
  backdrop?.addEventListener('click', closeDossier);
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeDossier();
  });

  themeJump?.addEventListener('click', () => {
    closeDossier();
    burst();
    const desktopDot = document.querySelector('.nav-dot[data-go="4"]');
    desktopDot?.click();
    setTimeout(() => {
      const node = document.querySelector(`.theme-node[data-theme="${currentTheme}"]`);
      node?.click();
      node?.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
    }, 180);
  });

  document.querySelectorAll('.memory').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.memory || 0);
      const copy = memoryCopy[idx];
      if (!copy || !memoryDossier) return;
      memoryDossier.innerHTML = `<b>${copy[0]}</b><span>${copy[1]}</span>`;
      memoryDossier.classList.remove('changed');
      void memoryDossier.offsetWidth;
      memoryDossier.classList.add('changed');
      burst();
      tone(150 + idx * 42, 0.045);
    });
  });
})();
