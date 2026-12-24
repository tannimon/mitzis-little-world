'use strict';
const {chapters, cover} = window.MITZI;
const $ = id => document.getElementById(id);
let seen = new Set(), opened = false, chapterIndex = 0, photoIndex = 0;
let savedFocus = null;
const names = ['Seaside','Trail\nexplorer','Walking\nclub','Little\ncaptain','Silly\nmoments','Home\nsweet home','Two tails','Christmas\nlove'];
$('cover-photo').src=cover;
const story = $('story'), lightbox = $('lightbox');
const buttons=[], links=[];
for(let i=0;i<chapters.length;i++){
  const c=chapters[i];
  const b=document.createElement('button');
  b.type='button'; b.className='cookie-cup';
  const theta=(-90+i*360/7)*Math.PI/180;
  b.style.left=(i===7?50:50+33*Math.cos(theta))+'%';
  b.style.top=(i===7?50:50+33*Math.sin(theta))+'%';
  b.setAttribute('aria-label',c.title);
  const inner=document.createElement('span');inner.className='cookie-inner';
  const symbol=document.createElement('span');symbol.className='cookie-symbol';symbol.setAttribute('aria-hidden','true');symbol.textContent=c.glyph;
  const name=document.createElement('span');name.className='cookie-name';name.textContent=names[i];inner.append(symbol,name);
  const check=document.createElement('span');check.className='cookie-checked';check.setAttribute('aria-hidden','true');check.textContent='✓';
  b.append(inner,check);b.addEventListener('click',()=>openStory(i,b));$('cookies').append(b);buttons.push(b);
  const link=document.createElement('button');link.type='button';link.className='chapter-link';
  const mark=document.createElement('span');mark.className='mark';mark.setAttribute('aria-hidden','true');mark.textContent='◇';
  const txt=document.createElement('span');txt.textContent=c.title;
  link.append(mark,txt);link.addEventListener('click',()=>openStory(i,link));$('chapter-list').append(link);links.push(link);
}
function updateProgress(){
  $('progress-label').textContent=seen.size===chapters.length?'All 8 cookies opened — revisit anytime!':seen.size+' of '+chapters.length+' cookies opened';
  $('progress-fill').style.width=(seen.size/chapters.length*100)+'%';
  document.querySelector('.progress-track').setAttribute('aria-valuenow',seen.size);
  chapters.forEach((c,i)=>{
    const visited=seen.has(c.id);buttons[i].classList.toggle('seen',visited);links[i].classList.toggle('seen',visited);
    links[i].querySelector('.mark').textContent=visited?'✓':'◇';
    const label=c.title+(visited?' (opened)':'');
    buttons[i].setAttribute('aria-label',label);links[i].setAttribute('aria-label',label);
  });
}
function toggleTin(value){
  opened=value;$('tin-stage').classList.toggle('open',value);
  $('tin-base').inert=!value;$('tin-lid').inert=value;
  $('tin-lid').setAttribute('aria-expanded',String(value));
  $('start').hidden=value;$('chapters-panel').hidden=!value;$('close-tin').hidden=!value;
  $('tin-message').textContent=value?'Choose any cookie to explore':'A little something to treasure';
  updateProgress();
  if(value) buttons[0].focus({preventScroll:true});else $('open-tin').focus({preventScroll:true});
}
$('open-tin').addEventListener('click',()=>toggleTin(true));
$('tin-lid').addEventListener('click',()=>toggleTin(true));
$('close-tin').addEventListener('click',()=>toggleTin(false));
function openStory(index,trigger){
  if(!opened)return;
  savedFocus=trigger||savedFocus;
  renderChapter(index);
  if(!story.open) story.showModal();
  $('close-story').focus();
}
function renderChapter(index){
  chapterIndex=index;photoIndex=0;const c=chapters[index];
  seen.add(c.id);updateProgress();
  $('story-kicker').textContent=index===chapters.length-1?'The Christmas cookie':'A little piece of Mitzi’s world';
  $('story-title').textContent=c.title;
  $('story-body').textContent=c.body;
  $('walker-quote').hidden=!c.quote;
  if(c.quote){$('quote-text').textContent='“'+c.quote+'”';$('quote-by').textContent='— '+c.quoteBy;}
  $('prev-story').disabled=index===0;$('next-story').textContent=index===chapters.length-1?'Back to the tin':'Next cookie →';
  const thumbs=$('thumbs');thumbs.replaceChildren();
  c.photos.forEach((photo,i)=>{
    const b=document.createElement('button');b.className='thumb';b.type='button';b.setAttribute('aria-label','Photo '+(i+1)+': '+photo.caption);
    const img=document.createElement('img');img.src=photo.src;img.alt='';img.loading='lazy';b.append(img);
    b.addEventListener('click',()=>renderPhoto(i));thumbs.append(b);
  });
  renderPhoto(0);story.scrollTop=0;
}
function renderPhoto(index){
  const c=chapters[chapterIndex];if(index<0||index>=c.photos.length)return;
  photoIndex=index;const p=c.photos[index];$('story-photo').src=p.src;$('story-photo').alt=p.alt;
  $('photo-caption').textContent=p.caption;$('photo-count').textContent=(index+1)+' / '+c.photos.length;
  $('photo-back').disabled=index===0;$('photo-next').disabled=index===c.photos.length-1;
  Array.from($('thumbs').children).forEach((b,i)=>{b.classList.toggle('current',i===index);if(i===index){b.setAttribute('aria-current','true');const offset=b.offsetLeft-$('thumbs').offsetLeft;if(offset<$('thumbs').scrollLeft||offset+b.offsetWidth>$('thumbs').scrollLeft+$('thumbs').clientWidth)$('thumbs').scrollLeft=Math.max(0,offset-10)}else b.removeAttribute('aria-current')});
}
$('photo-back').addEventListener('click',()=>renderPhoto(photoIndex-1));
$('photo-next').addEventListener('click',()=>renderPhoto(photoIndex+1));
$('prev-story').addEventListener('click',()=>{if(chapterIndex>0)renderChapter(chapterIndex-1)});
$('next-story').addEventListener('click',()=>{if(chapterIndex+1<chapters.length)renderChapter(chapterIndex+1);else story.close()});
$('close-story').addEventListener('click',()=>story.close());
story.addEventListener('close',()=>{if(savedFocus)savedFocus.focus({preventScroll:true})});
story.addEventListener('click',e=>{if(e.target===story)story.close()});
$('zoom-photo').addEventListener('click',()=>{const p=chapters[chapterIndex].photos[photoIndex];$('large-photo').src=p.src;$('large-photo').alt=p.alt;$('large-caption').textContent=p.caption;lightbox.showModal();$('close-zoom').focus()});
$('close-zoom').addEventListener('click',()=>lightbox.close());
lightbox.addEventListener('click',e=>{if(e.target===lightbox)lightbox.close()});
lightbox.addEventListener('close',()=>$('zoom-photo').focus({preventScroll:true}));
document.addEventListener('keydown',e=>{if(story.open&&!lightbox.open){if(e.key==='ArrowLeft'){e.preventDefault();renderPhoto(photoIndex-1)}if(e.key==='ArrowRight'){e.preventDefault();renderPhoto(photoIndex+1)}}});
updateProgress();
