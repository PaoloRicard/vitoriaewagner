const { db, json } = require('../lib/api-shared');
module.exports = async (req,res) => {
  if (req.method !== 'GET') return json(res,405,{error:'Método não permitido'});
  try {
    const { data, error } = await db().from('gifts').select('id,name,category,reserved_by').order('category').order('name');
    if (error) throw error;
    const gifts = data.map(({ id, name, category, reserved_by }) => ({ id, name, category, reserved: reserved_by !== null }));
    return json(res,200,{gifts});
  }
  catch(e) { console.error(e); return json(res,503,{error:'Lista temporariamente indisponível. Tente novamente em instantes.'}); }
};
