/* Portfolio language control. Keep the actual English text as the source of truth. */
(() => {
  const root = document.documentElement;
  const key = 'emma-portfolio-language';
  const getLanguage = () => { try { return localStorage.getItem(key) === 'zh'; } catch { return false; } };
  let chinese = getLanguage();
  const zh = new Map(), en = new Map();
  const decoder = document.createElement('textarea');
  const clean = s => s.trim().replace(/\s+/g,' ');
  for (const [source,value,english] of window.portfolioCopy) {
    decoder.innerHTML = source;
    const k = clean(decoder.value);
    zh.set(k, value);
    if (english) en.set(k, english);
  }
  const originals = new WeakMap();
  const button = document.createElement('button');
  button.type='button';
  button.id='portfolio-language';
  const css = document.createElement('style');
  css.textContent = `
    #portfolio-language {position:fixed;z-index:2147483646;bottom:max(20px,env(safe-area-inset-bottom));right:20px;margin:0;display:inline-flex;align-items:center;justify-content:center;gap:7px;width:auto;min-width:78px;min-height:38px;padding:7px 13px;color:#203e44;background:#f8faf5f5;border:1px solid #294f5245;border-radius:24px;box-shadow:0 2px 10px #122c3212;cursor:pointer;font:500 13px/1.3 system-ui,sans-serif;letter-spacing:.02em;text-transform:none;white-space:nowrap;touch-action:manipulation}
    #portfolio-language:hover {background:#e5f2ef}
    #portfolio-language:focus-visible {outline:3px solid #e39754;outline-offset:3px}
    #portfolio-language svg {display:block;position:static;width:16px;height:16px;flex:none;opacity:1;transform:none}
    nav #portfolio-language {position:static;margin-left:1.2rem;box-shadow:none;flex-shrink:0;background:#fff5;min-height:34px}
    nav #portfolio-language:hover{background:#fffa}
    nav:has(#portfolio-language) .nav-links{margin-left:auto}
    @media (max-width:1050px) {nav:has(#portfolio-language) .nav-links{gap:1rem}}
    @media (max-width:900px) {
      nav:has(#portfolio-language){display:flex;flex-wrap:wrap;gap:6px;padding:8px 15px}
      nav:has(#portfolio-language) .nav-links{order:3;display:flex;width:100%;gap:5px 14px!important;flex-wrap:wrap;justify-content:flex-start}
      nav:has(#portfolio-language) .nav-links a{font-size:10px!important;letter-spacing:.04em}
      nav #portfolio-language{margin-left:auto}
    }
    html[lang="zh-CN"] :is(h1,h2,h3,h4,em,.chapter-title,.section-title,.about-lead,.hero-title){font-family:"Songti SC","Noto Serif CJK SC","Source Han Serif SC",serif;font-style:normal;line-height:1.24}
    html[lang="zh-CN"] :is(p,li,.about-body,.dialogue-en){line-height:1.8;letter-spacing:.025em;line-break:strict}
    html[lang="zh-CN"] .hero-title br{display:none}
    html[lang="zh-CN"] .hero-title em{display:inline}
    html[lang="zh-CN"] .hero-eyebrow{letter-spacing:.12em;line-height:1.6}
    html[lang="zh-CN"] .nav-links a{font-size:13px!important;letter-spacing:.06em}
    html[lang="zh-CN"] .hero-desc{max-width:25em}
    html[lang="zh-CN"] .bio-stop{display:none}
    html[lang="zh-CN"] .bio-stop::after{content:""}
    .title-zh,.end-zh,.choice-zh,.dialogue-zh{display:none!important}
    body:has(.portfolio-return) #portfolio-language{bottom:55px}
    body:has(#title-screen) #portfolio-language{top:14px;bottom:auto}
    @media(max-width:600px){#portfolio-language{right:12px;bottom:14px}html[lang="zh-CN"] .hero-title{font-size:clamp(42px,13vw,66px)}}
  `;
  document.head.append(css);
  const nav = document.querySelector('.hero-eyebrow') && document.querySelector('nav');
  (nav || document.body).append(button);
  const icon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4.1" ry="9"/><path d="M3 12h18"/></svg>';
  function translate(s) {
    let k=clean(s);
    let v=(chinese?zh:en).get(k);
    if (v===undefined && chinese) {
      v = k.replace(/^(\d+) of (\d+) projects$/, '共 $2 项，显示 $1 项')
        .replace(/^(\d+)% · hover to pause$/, '$1% · 悬停暂停')
        .replace(/^Spread (\d+)$/, '跨页 $1')
        .replace(/^Page (\d+)$/, '第 $1 页')
        .replace(/^(Chinese Crested Tern|Greater Crested Tern|Unknown tern)(?= ×)/,t=>zh.get(t)||t)
        .replace(/^(Anonymous|Anon) · /,'匿名 · ')
        .replace(/^Preview (\d+): (.+)$/,(_,n,t)=>'预览 '+n+'：'+(zh.get(t)||t))
        .replace(/^Selected page — (.+)$/,(_,t)=>'选页 · '+(zh.get(t)||t));
      if (k===v) return s;
    }
    if (v===undefined || k===v) return s;
    return s.replace(s.trim(),()=>v);
  }
  function update(node,attr='') {
    let value=attr?node.getAttribute(attr):node.data;
    if(!value || value.length>18000 || !value.trim())return;
    let state=originals.get(node);
    let original=state?.[attr]?.last===value ? state[attr].source : value;
    const next=translate(original);
    if(!state) originals.set(node,state={});
    state[attr]={source:original,last:next};
    if(value!==next) {
      if(attr) node.setAttribute(attr,next);
      else node.data=next;
    }
  }
  const attrs=['aria-label','alt','placeholder','title'];
  function visit(node) {
    if(node===button || node.parentElement?.closest('#portfolio-language,script,style,noscript,textarea,#dialogue-en,#dialogue-zh,.choice-en,.choice-zh'))return;
    if(node.nodeType===3){update(node);return;}
    if(node.nodeType!==1 || node.matches('style,script,noscript,textarea,#dialogue-en,#dialogue-zh,.choice-en,.choice-zh'))return;
    for(const attr of attrs) if(node.hasAttribute(attr))update(node,attr);
    for(const child of node.childNodes)visit(child);
  }
  const observer=new MutationObserver(list=>{
    for(const m of list){
      if(m.type==='attributes') {if(m.target!==button)update(m.target,m.attributeName);}
      else if(m.type==='characterData')visit(m.target);
      else m.addedNodes.forEach(visit);
    }
  });
  function render() {
    observer.disconnect();
    root.lang=chinese?'zh-CN':'en';
    button.lang=chinese?'en':'zh-CN';
    button.innerHTML=icon+(chinese?'English':'中文');
    button.setAttribute('aria-label',chinese?'Switch to English':'切换至中文');
    visit(document.head);visit(document.body);
    document.dispatchEvent(new CustomEvent('portfolio-language',{detail:chinese}));
    observer.observe(document.body,{subtree:true,characterData:true,childList:true,attributes:true,attributeFilter:attrs});
  }
  button.addEventListener('click',e=>{
    e.stopPropagation();
    chinese=!chinese;
    try{localStorage.setItem(key,chinese?'zh':'en');}catch{}
    render();
  });
  button.addEventListener('keydown',e=>e.stopPropagation());
  addEventListener('pageshow',e=>{if(e.persisted){chinese=getLanguage();render();}});
  addEventListener('storage',e=>{if(e.key===key){chinese=getLanguage();render();}});
  render();
})();
