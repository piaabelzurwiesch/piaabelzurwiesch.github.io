const toggle = document.querySelector('#toggle');
const nav = document.querySelector('nav');
const open = () => toggle.getAttribute('aria-expanded') === 'true';
const setMenu = (status) => toggle.setAttribute('aria-expanded', String(status));
toggle.addEventListener('click', () => setMenu(!open()));
document.addEventListener('click',e => { if (!toggle.contains(e.target)) setMenu(false) });
document.addEventListener('keydown',e => { if (e.key==='Escape' && open()) {setMenu(false); toggle.focus()} });
document.addEventListener('focusin',e=>{if(!e.target.closest('header'))setMenu(false)});
// The unenhanced page exposes the entire bibliography, including every DOI.
const publications = document.getElementById('publications');
const filters = publications.querySelector('.filters');
const groups = Array.from(publications.querySelectorAll('.paper-group'));
const themeLinks = Array.from(filters.querySelectorAll('a'));
const groupForHash = hash => groups.find(group => '#' + group.id === hash ||
  (hash === '#stamp' && group.querySelector('#stamp')));
function expandGroup(group, expanded) {
  group.querySelector('.paper-rest').hidden = !expanded;
  group.querySelector('.more-papers').setAttribute('aria-expanded', String(expanded));
}
function displayPapers(hash, scroll) {
  const match = groupForHash(hash);
  const targetHash = match ? '#' + match.id : '#publications';
  themeLinks.forEach(link => {
    if (link.hash === targetHash) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
  groups.forEach(group => {
    group.hidden = !!match && group !== match;
    expandGroup(group, group === match);
    group.querySelector('.more-papers').hidden = !!match;
  });
  if (scroll) {
    const target = hash === '#stamp' ? document.getElementById('stamp') : publications;
    target.scrollIntoView({block:'start',behavior:'instant'});
  }
}
groups.forEach(group => {
  const button = group.querySelector('.more-papers');
  button.addEventListener('click', () => {
    const expand = button.getAttribute('aria-expanded') !== 'true';
    expandGroup(group,expand);
    if (!expand) group.scrollIntoView({block:'start',behavior:'instant'});
    else {
      const firstLink = group.querySelector('.paper-rest .paper-title');
      firstLink.focus({preventScroll:true});
      firstLink.scrollIntoView({block:'nearest'});
    }
  });
});
filters.hidden = false;
displayPapers(location.hash,false);
const syncPublicationLinks = () => {
  if (location.hash === '#publications' || groupForHash(location.hash)) {
    displayPapers(location.hash,true);
    indicate();
  }
};
window.addEventListener('hashchange',syncPublicationLinks);
window.addEventListener('load',syncPublicationLinks);
document.querySelectorAll('a[href^="#papers-"],a[href="#stamp"],a[href="#publications"]').forEach(link=>{
  link.addEventListener('click',event=>{
    if (link.hash === location.hash && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
      event.preventDefault();
      syncPublicationLinks();
    }
  });
});
const sections = Array.from(document.querySelectorAll('main section'));
const menuItems = nav.querySelectorAll('a');
function indicate(){
 let current = sections.filter(s=>s.getBoundingClientRect().top <= window.innerHeight * .33).pop();
 if (innerHeight+scrollY>=document.documentElement.scrollHeight-2) current=sections.at(-1);
 menuItems.forEach(a=>{if(a.hash==='#'+current?.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
}
window.addEventListener('scroll',indicate,{passive:true});
window.addEventListener('resize',indicate);
indicate();

// Both views are ordinary HTML. Their URLs can be shared directly.
const directory = document.getElementById('people');
const advisees = document.getElementById('advisees');
const alumni = document.getElementById('alumni');
const views = directory.querySelectorAll('.directory-links a');
function showPeople(past) {
  advisees.hidden = past;
  alumni.hidden = !past;
  views.forEach((link,i) => {
    if (i===Number(past)) link.setAttribute('aria-current','true');
    else link.removeAttribute('aria-current');
  });
}
showPeople(location.hash === '#alumni');
function followDirectoryLink(){
  if(location.hash!=='#people' && location.hash!=='#alumni') return;
  showPeople(location.hash==='#alumni');
  directory.scrollIntoView({block:'start',behavior:'instant'});
  indicate();
}
window.addEventListener('hashchange',followDirectoryLink);
if(location.hash==='#alumni')window.addEventListener('load',followDirectoryLink);

// A project can be linked from more than one research theme.
const funding = document.getElementById('funding');
if (funding) {
  const entries = [...funding.querySelectorAll('.award[data-topics]')];
  funding.querySelectorAll('tbody tr').forEach(row => {
    const topic = row.id.slice('funding-'.length);
    const links = entries.filter(entry => entry.dataset.topics.split(' ').includes(topic)).map(entry => {
      const link = document.createElement('a');
      link.href = '#' + entry.id;
      link.textContent = entry.dataset.label;
      return link;
    });
    if (links.length) row.querySelector('td').replaceChildren(...links.flatMap(link => [link,' ']));
  });
  function revealAward() {
    const target = document.getElementById(location.hash.slice(1));
    if (!target || !funding.contains(target) || !target.matches('.award')) return;
    target.closest('details').open = true;
    target.focus({preventScroll:true});
    target.scrollIntoView({block:'start',behavior:'instant'});
  }
  funding.addEventListener('click',event=>{
    const link = event.target.closest('a[href^="#grant-"]');
    if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const award = document.getElementById(link.hash.slice(1));
    if (!award) return;
    award.closest('details').open = true;
    if (link.hash === location.hash) {
      event.preventDefault();
      revealAward();
    }
  });
  window.addEventListener('hashchange',revealAward);
  window.addEventListener('load',revealAward);
  revealAward();
}
