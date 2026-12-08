const { db, json } = require('../lib/api-shared');
module.exports = async (req,res) => {
  if (req.method !== 'POST') return json(res,405,{error:'Método não permitido'});
  const {id,name}=req.body||{};
  if (!Number.isInteger(Number(id)) || typeof name!=='string' || name.trim().length<2 || name.trim().length>80) return json(res,400,{error:'Informe seu nome para reservar.'});
  try {
    const { data, error } = await db().from('gifts').update({ reserved_by: name.trim() }).eq('id', Number(id)).is('reserved_by', null).select('id');
    if (error) throw error;
    if (!data.length) return json(res,409,{error:'Alguém acabou de reservar este presente. Escolha outro.'});
    return json(res,200,{ok:true});
  } catch(e) { console.error(e); return json(res,503,{error:'Não foi possível reservar agora. Tente novamente.'}); }
};
