// Aviso breve de la guía diaria: qué salió y por qué se eligió.
export function guideNotice(g:{title:string;path?:string|null;reason:string;questions?:string|null}){
 const ask=g.questions?"\n\n❓ Me falta un dato tuyo:\n"+g.questions+"\nContéstame en el chat de la tarea «artículo diario de la guía», en Claude.":"";
 return g.path
  ?"📝 Salió una guía nueva\n\n"+g.title+"\n\n💡 Por qué la elegí: "+g.reason+"\n\n👉 https://beditours.com"+g.path+ask
  :"📝 Hoy no salió guía nueva\n\n"+g.title+"\n\n💡 Motivo: "+g.reason+ask;
}
