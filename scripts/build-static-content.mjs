// Run after editing assets/js/data.js: node scripts/build-static-content.mjs
import{readFile,writeFile}from'node:fs/promises';
import{fileURLToPath}from'node:url';
import{projects}from'../assets/js/data.js';
import{featuredWork,projectCards}from'../assets/js/project-markup.js';
import{navigation}from'../assets/js/navigation-markup.js';
const root=new URL('../',import.meta.url);
for(const[filename,start,end,markup]of[
  ['index.html','<!-- STATIC_WORK_START -->','<!-- STATIC_WORK_END -->',featuredWork(projects)],
  ['projects.html','<!-- STATIC_PROJECTS_START -->','<!-- STATIC_PROJECTS_END -->',projectCards([...projects].sort((a,b)=>a.order-b.order),'h2')]
]){
  const path=new URL(filename,root),html=await readFile(path,'utf8'),from=html.indexOf(start),to=html.indexOf(end);
  if(from<0||to<from)throw Error('Missing static-content markers in '+filename);
  const next=html.slice(0,from+start.length)+markup+html.slice(to);
  if(next!==html)await writeFile(path,next,'utf8');
  console.log('Static content synchronized: '+fileURLToPath(path));
}
for(const[filename,page]of[['index.html','home'],['projects.html','projects'],['photography.html','photography'],['album.html','album']]){
  const path=new URL(filename,root),html=await readFile(path,'utf8');
  const next=html.replace(/<header class="nav(?: site-nav)?"[^>]*>[\s\S]*?<\/header>/,navigation(page));
  if(next===html&&!html.includes('class="nav site-nav"'))throw Error('Missing navbar in '+filename);
  if(next!==html)await writeFile(path,next,'utf8');
  console.log('Shared navigation synchronized: '+filename);
}
