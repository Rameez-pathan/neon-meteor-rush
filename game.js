(() => {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const $ = id => document.getElementById(id);
  const W = canvas.width, H = canvas.height;
  let state = 'ready', score = 0, lives = 3, frame = 0, meteors = [], orbs = [], particles = [];
  let keys = {}, last = 0, spawn = 0, orbSpawn = 0, best = Number(localStorage.getItem('neon-best') || 0);
  const ship = {x:W/2,y:H-75,w:34,h:42,speed:6,invulnerable:0};
  $('best').textContent = String(best).padStart(5,'0');

  const stars = Array.from({length:100},()=>({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.7+.3,s:Math.random()*1.1+.3}));
  function reset(){score=0;lives=3;frame=0;spawn=0;orbSpawn=0;meteors=[];orbs=[];particles=[];ship.x=W/2;ship.invulnerable=0;updateHud();}
  function updateHud(){$('score').textContent=String(score).padStart(5,'0');$('best').textContent=String(best).padStart(5,'0');$('lives').textContent='♥ '.repeat(lives).trim();$('level').textContent='SECTOR '+String(1+Math.floor(score/150)).padStart(2,'0');}
  function start(){reset();state='playing';$('overlay').classList.add('hidden');last=performance.now();requestAnimationFrame(loop);}
  function end(){state='over';if(score>best){best=score;localStorage.setItem('neon-best',best);}updateHud();$('status').textContent='RUN COMPLETE';$('overlay-title').innerHTML='YOU SURVIVED<br><span>'+score+' POINTS</span>'; $('overlay-copy').textContent='Best score: '+best+'. Ready for another run?';$('start-btn').textContent='PLAY AGAIN →';$('overlay').classList.remove('hidden');}
  $('start-btn').addEventListener('click',start);
  window.addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(['ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();if(state!=='playing'&&e.key==='Enter')start();});
  window.addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
  let dragging=false;
  canvas.addEventListener('pointerdown',e=>{dragging=true;movePointer(e);});
  canvas.addEventListener('pointermove',e=>{if(dragging)movePointer(e);});
  window.addEventListener('pointerup',()=>dragging=false);
  function movePointer(e){const r=canvas.getBoundingClientRect();ship.x=(e.clientX-r.left)/r.width*W;}
  function burst(x,y,color,n=8){for(let i=0;i<n;i++)particles.push({x,y,vx:(Math.random()-.5)*5,vy:(Math.random()-.5)*5,life:25+Math.random()*20,color});}
  function circle(x,y,r,color,glow=color){ctx.save();ctx.shadowBlur=18;ctx.shadowColor=glow;ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.restore();}
  function drawShip(){ctx.save();ctx.translate(ship.x,ship.y);ctx.shadowBlur=20;ctx.shadowColor='#52f5e7';ctx.fillStyle='#52f5e7';ctx.beginPath();ctx.moveTo(0,-23);ctx.lineTo(17,17);ctx.lineTo(0,9);ctx.lineTo(-17,17);ctx.closePath();ctx.fill();ctx.fillStyle='#eaffff';ctx.beginPath();ctx.arc(0,-5,5,0,Math.PI*2);ctx.fill();ctx.fillStyle='#ffb44c';ctx.beginPath();ctx.moveTo(-6,15);ctx.lineTo(0,29+Math.random()*8);ctx.lineTo(6,15);ctx.fill();ctx.restore();}
  function draw(){
    ctx.clearRect(0,0,W,H);ctx.fillStyle='#060b17';ctx.fillRect(0,0,W,H);
    for(const s of stars){s.y+=s.s;if(s.y>H){s.y=0;s.x=Math.random()*W;}ctx.globalAlpha=.3+s.r/3;circle(s.x,s.y,s.r,'#b7d9ff','#b7d9ff');}ctx.globalAlpha=1;
    ctx.strokeStyle='#18304c';ctx.lineWidth=1;for(let x=0;x<W;x+=60){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke();}for(let y=0;y<H;y+=60){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}
    for(const m of meteors){circle(m.x,m.y,m.r,'#ff526d','#ff365b');ctx.strokeStyle='#ff9aa8';ctx.globalAlpha=.5;ctx.beginPath();ctx.moveTo(m.x-m.vx*2,m.y-m.vy*2);ctx.lineTo(m.x,m.y);ctx.stroke();ctx.globalAlpha=1;}
    for(const o of orbs){circle(o.x,o.y,7,'#52f5e7');circle(o.x,o.y,2,'#fff');}
    for(const p of particles){ctx.globalAlpha=Math.max(0,p.life/40);circle(p.x,p.y,2,p.color);ctx.globalAlpha=1;}drawShip();
  }
  function loop(now){if(state!=='playing')return;const dt=Math.min((now-last)/16.67,2);last=now;frame++;
    const speed=ship.speed*dt;if(keys.arrowleft||keys.a)ship.x-=speed;if(keys.arrowright||keys.d)ship.x+=speed;ship.x=Math.max(22,Math.min(W-22,ship.x));
    const difficulty=1+Math.floor(score/150)*.12;spawn+=dt;orbSpawn+=dt;
    if(spawn>Math.max(17,42-score/35)){spawn=0;const r=13+Math.random()*17;meteors.push({x:30+Math.random()*(W-60),y:-30,r,vy:(3+Math.random()*2.5)*difficulty,vx:(Math.random()-.5)*1.2});}
    if(orbSpawn>95){orbSpawn=0;orbs.push({x:30+Math.random()*(W-60),y:-15,vy:3.2});}
    for(let i=meteors.length-1;i>=0;i--){const m=meteors[i];m.x+=m.vx*dt;m.y+=m.vy*dt;if(m.y>H+40){meteors.splice(i,1);continue;}if(ship.invulnerable<=0&&Math.hypot(m.x-ship.x,m.y-ship.y)<m.r+16){meteors.splice(i,1);lives--;ship.invulnerable=75;burst(ship.x,ship.y,'#ff657c',18);updateHud();if(lives<=0){draw();end();return;}}}
    for(let i=orbs.length-1;i>=0;i--){const o=orbs[i];o.y+=o.vy*dt;if(o.y>H+20){orbs.splice(i,1);continue;}if(Math.hypot(o.x-ship.x,o.y-ship.y)<23){orbs.splice(i,1);score+=25;burst(o.x,o.y,'#52f5e7',12);updateHud();}}
    if(frame%6===0){score++;updateHud();}for(let i=particles.length-1;i>=0;i--){const p=particles[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;if(p.life<=0)particles.splice(i,1);}
    if(ship.invulnerable>0)ship.invulnerable-=dt;draw();requestAnimationFrame(loop);
  }
  draw();
})();
