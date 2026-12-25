// One dancing coach on the pages for dancers, teachers and schools.
const cv=document.querySelector('canvas[data-who]'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
import('./coach.js?v=9c566bfb').then(({createCoach})=>{const c=createCoach(cv,{still}),g=cv.dataset.who==='mia';c.girl(g);c.name(g?'MIA':'NEO');c.stage(true);c.frame(6,.82);c.mix([cv.dataset.dance,'groove','clap','hiphop']);new IntersectionObserver(e=>c.play(e[0].isIntersecting)).observe(cv)}).catch(e=>{console.warn(e);cv.parentElement.hidden=true});
