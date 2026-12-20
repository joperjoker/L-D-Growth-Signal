'use strict';
const $=id=>document.getElementById(id);
const all=selector=>Array.from(document.querySelectorAll(selector));
const paths={
 system:'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',
 settings:'M4 6H10M14 6H20M4 18H14M18 18H20M4 12H5M9 12H20M14 6A2 2 0 1 1 10 6A2 2 0 1 1 14 6M9 12A2 2 0 1 1 5 12A2 2 0 1 1 9 12M18 18A2 2 0 1 1 14 18A2 2 0 1 1 18 18',
 plus:'M5 12H19M12 5V19',folder:'M3 6Q3 4 5 4H9L12 7H20Q21 7 21 9V18Q21 20 19 20H5Q3 20 3 18Z',
 doc:'M5 3H14L19 8V21H5ZM13 3V9H19M9 13H15M9 17H15',down:'M5 9L12 16L19 9',
 book:'M12 6Q8 3 2 5V19Q8 17 12 20Q16 17 22 19V5Q16 3 12 6V20',
 menu:'M3 6H21M3 12H21M3 18H21',close:'M5 5L19 19M5 19L19 5',
 trend:'M3 18L9 11L13 14L21 5M3 22H21',
 seal:'M9 3L12 1L15 3L19 3.8L20 7.5L22 11L20 14L19 18L15 19L12 21L9 19L5 18L4 14L2 11L4 7.5L5 3.8Z M8 11L11 14L16 8',
 list:'M8 5H21M8 12H21M8 19H21M3 5H4M3 12H4M3 19H4',
 table:'M3 4H21V20H3ZM3 10H21M3 15H21M10 10V20',
 person:'M16 8A4 4 0 1 1 8 8A4 4 0 1 1 16 8M4 21V19Q4 14 12 14Q20 14 20 19V21',
 link:'M10 13Q13 16 16 13L20 9A4.5 4.5 0 0 0 14 3L11 6M14 11Q11 8 8 11L4 15A4.5 4.5 0 0 0 10 21L13 18',
 print:'M6 8V3H18V8M6 17H2V8H22V17H18M6 14H18V21H6ZM17 11H18'
};
all('[data-icon]').forEach(el=>{
 const icon=el.dataset.icon,s=icon==='seal'||icon==='person'?24:18;
 el.innerHTML='<svg aria-hidden="true" width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[icon]+'"/></svg>';
});
all('[data-dialog]').forEach(b=>b.onclick=()=>{if(b.dataset.dialog==='rubric')renderRubric();$(b.dataset.dialog).showModal()});
all('dialog').forEach(d=>d.onclick=e=>{if(e.target===d){const rect=d.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)d.close()}});
const fmt=(n,p=1)=>n.toLocaleString('en-GB',{minimumFractionDigits:p,maximumFractionDigits:p});
const score=n=>fmt(n)+' / 5';
function table(head,rows,caption){
 if(head.length>3&&matchMedia('(max-width:550px)').matches){
   return rows.map(row=>'<h3>'+row[0]+'</h3>'+table([head[0]==='Criterion'?'Level':'Measure',head[0]==='Criterion'?'Example':'Value'],row.slice(1).map((value,i)=>[head[i+1],value]),caption+' · '+String(row[0]).replace(/<[^>]*>/g,' '))).join('');
 }
 return '<table><caption class="sr">'+caption+'</caption><thead><tr>'+head.map(label=>'<th scope="col">'+label+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr><th scope="row">'+row[0]+'</th>'+row.slice(1).map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
}
