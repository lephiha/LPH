import { projects } from './data.js';
import { projectCards } from './project-markup.js';
const root=document.querySelector('.projects-directory');
if(root)root.innerHTML=projectCards([...projects].sort((a,b)=>a.order-b.order),'h2');
