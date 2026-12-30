// Transparent source-sheet cutouts on the supplied ivory counter.
let serial=0
const inks=['#090803','#074aae','#ae101c','#090803']
function medal(id,size,inscription){
 const r=roles[id],name=inscription??r?.name??'',uid='label'+(++serial)
 const ink=r?inks[r.g]:'#392e23'
 const textSize=Math.min(12.5,209/Math.max(1,name.length))
 const length=Math.min(124,name.length*7)
 const scale=[17,23,15,24].includes(id)?1.12:1
 return `<span class="medal" role="img" aria-label="${esc(name||'Место')}" style="${size?'--size:'+size+'px;':''}--label:${textSize}px;--inkText:${ink}">
 ${r?`<span class="figure" style="background-position:${(id%5)*25}% ${Math.floor(id/5)*20}%;transform:scale(${scale})"></span>`:'<span class="blank">?</span>'}
 <svg viewBox="0 0 100 100" aria-hidden="true"><defs><path id="${uid}" d="M7 49a43 43 0 0 0 86 0"/></defs><text text-anchor="middle" fill="${ink}" stroke="${ink}" stroke-width=".27" font-size="${textSize}"><textPath startOffset="50%" href="#${uid}" textLength="${length}" lengthAdjust="spacingAndGlyphs">${esc(name)}</textPath></text></svg></span>`
}
