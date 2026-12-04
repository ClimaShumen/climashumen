/* Local import: no network requests and no automatic publication. */
let specsImportRows=[];
function parseSpecsImport(raw){
 const result=[];
 for(const line of String(raw).split(/\r?\n/)){
  const t=line.trim(); if(!t)continue;
  let parts=t.split(/\t+/); if(parts.length<2)parts=t.split(/\s*[:：]\s*|\s+[–—]\s+| {2,}/);
  if(parts.length<2)continue;
  const k=parts.shift().trim(),v=parts.join(' / ').trim();
  if(k&&v&&!/^(характеристика|параметър|parameter|specification)$/i.test(k))result.push([k,v]);
 }
 return result;
}
function openSpecsImport(){
 if(!work||v6Busy)return;specsImportRows=[];
 showTool('Бързо добавяне на технически характеристики',`<p>Копирай таблицата от сайта на доставчика или от Excel и я постави тук (Ctrl+V). Работи и с редове „SEER: 8.5“.</p><textarea id="specImportText" rows="12" style="width:100%;min-height:180px" placeholder="SEER: 8.5&#10;SCOP: 5.1&#10;Хладилен агент: R32" oninput="previewSpecsImport()"></textarea><div class="bar"><button class="light" onclick="document.getElementById('specImportText').value=work.description||'';previewSpecsImport()">Вземи от описанието</button><button onclick="previewSpecsImport()">Преглед</button></div><p id="specImportCount" class="muted"></p><div id="specImportPreview"></div><label><input id="specImportReplace" type="checkbox"> Замени цялата стара таблица вместо да допълваш</label><button id="specImportApply" onclick="applySpecsImport()" disabled>Добави към продукта</button>`);
}
function previewSpecsImport(){
 specsImportRows=parseSpecsImport($('specImportText').value);
 $('specImportCount').textContent=specsImportRows.length+' разпознати реда. Провери стойностите. Неразпознатите редове не се добавят.';
 $('specImportPreview').innerHTML=specsImportRows.map(([k,v],i)=>`<div class="spec"><input aria-label="Характеристика" value="${esc(k)}" oninput="specsImportRows[${i}][0]=this.value"><input aria-label="Стойност" value="${esc(v)}" oninput="specsImportRows[${i}][1]=this.value"><label><input type="checkbox" checked data-spec-row="${i}"> Добави</label></div>`).join('');
 $('specImportApply').disabled=!specsImportRows.length;
}
function specsImportKey(k){return String(k).normalize('NFKC').toLowerCase().replace(/\s+/g,' ').trim()}
function mergeSpecsImport(old,rows,replace){
 const next=replace?[]:structuredClone(old||[]);
 for(const [k,v] of rows){const key=specsImportKey(k);if(!key||!String(v).trim())continue;const i=next.findIndex(r=>specsImportKey(r[0])===key);if(i<0)next.push([k.trim(),v.trim()]);else next[i]=[next[i][0],v.trim()];}
 return next;
}
function applySpecsImport(){
 if(!work||v6Busy)return;
 const rows=[...$('specImportPreview').querySelectorAll('[data-spec-row]:checked')].map(e=>specsImportRows[Number(e.dataset.specRow)]).filter(r=>r[0].trim()&&r[1].trim());
 if(!rows.length)return;
 const replace=$('specImportReplace').checked;if(replace&&!confirm('Да заменя цялата таблица с избраните редове?'))return;
 set('specs',mergeSpecsImport(work.specs,rows,replace));$('v6Tool').close();draw();notify('Добавени характеристики: '+rows.length+'. Провери и запази продукта.');
}
