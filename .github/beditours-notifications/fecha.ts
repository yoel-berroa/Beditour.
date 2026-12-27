// Fecha para el cliente: en inglés con el mes en letras, porque 02/01/2027 se lee al revés en Estados Unidos. El propietario siempre ve DD/MM/AAAA.
export const day=(s,lang="es")=>{
 const d=String(s||"").slice(0,10);
 return lang==="en"&&/^\d{4}-\d\d-\d\d$/.test(d)?new Date(d+"T12:00:00Z").toLocaleDateString("en-US",{timeZone:"UTC",year:"numeric",month:"short",day:"numeric"}):d.split("-").reverse().join("/");
};
