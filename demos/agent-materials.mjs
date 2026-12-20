const utf8=new TextEncoder();
export async function fingerprint(text){
 const bytes=text instanceof Uint8Array?text:utf8.encode(text);
 const hash=await crypto.subtle.digest('SHA-256',bytes);
 return {size:bytes.length,sha256:Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('')};
}
export async function verifyFile(file,text) {
 const actual=await fingerprint(text);
 return file.size===actual.size&&file.sha256===actual.sha256;
}
export async function freezeFile(name,text){
 return Object.freeze({name,text,...await fingerprint(text)});
}
// Store small UTF-8 text files uncompressed. Local headers and the central directory
// carry the same CRC and byte counts, including for Chinese names and content.
export function pack(files){
 const parts=[],directory=[];
 let offset=0;
 for(const file of files){
   const name=utf8.encode(file.name),data=utf8.encode(file.text);
   let crc=-1;
   for(const b of data){
     crc^=b;
     for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);
   }
   const local=new Uint8Array(30),h=new DataView(local.buffer);
   h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x800,true);
   h.setUint16(12,0x5821,true);h.setUint32(14,~crc,true);
   h.setUint32(18,data.length,true);h.setUint32(22,data.length,true);h.setUint16(26,name.length,true);
   const record=new Uint8Array(46),r=new DataView(record.buffer);
   r.setUint32(0,0x02014b50,true);r.setUint16(4,20,true);record.set(local.slice(4),6);r.setUint32(42,offset,true);
   parts.push(local,name,data);directory.push(record,name);offset+=local.length+name.length+data.length;
 }
 const end=new Uint8Array(22),v=new DataView(end.buffer);
 v.setUint32(0,0x06054b50,true);v.setUint16(8,files.length,true);v.setUint16(10,files.length,true);
 v.setUint32(12,directory.reduce((sum,x)=>sum+x.length,0),true);v.setUint32(16,offset,true);
 return new Blob([...parts,...directory,end],{type:'application/zip'});
}
export function approveDelivery(d,notes) {
 if(d.status!=='review'||!d.evidence||d.evidence.sha256!==d.file.sha256||d.evidence.size!==d.file.size||d.evidence.version!==d.version)
   throw Error('请先校验当前版本的原件，并保存为验收依据。');
 if(notes.length!==2||notes.some(n=>!n.checked||!n.note.trim()))throw Error('请逐项核对，并填写两项验收意见。');
 d.notes=notes;d.status='accepted';
}
