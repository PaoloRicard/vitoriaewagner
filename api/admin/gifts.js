const { db, isAdmin, json }=require('../../lib/api-shared');
module.exports=async(req,res)=>{
 if(!isAdmin(req)) return json(res,401,{error:'Acesso restrito.'});
 try { const supabase=db();
  if(req.method==='GET'){
   const { data, error } = await supabase.from('gifts').select('id,name,category,reserved_by').order('category').order('name');
   if(error) throw error;
   const gifts=data.map(({id,name,category,reserved_by})=>({id,name,category,reservedBy:reserved_by}));
   return json(res,200,{gifts});
  }
  if(req.method==='POST'){
   const {action,id,name,category,reservedBy}=req.body||{};
   if(action==='add') {
    if(!name?.trim()||!category?.trim())return json(res,400,{error:'Preencha presente e categoria.'});
    const cleanName=name.trim(), cleanCategory=category.trim();
    const { data: existing, error: lookupError } = await supabase.from('gifts').select('id').ilike('name',cleanName).ilike('category',cleanCategory).limit(1);
    if(lookupError) throw lookupError;
    if(existing && existing.length) return json(res,409,{error:'Já existe um presente com esse nome nessa categoria.'});
    const { data, error }=await supabase.from('gifts').insert({name:cleanName,category:cleanCategory}).select('id').single();
    if(error) throw error;
    return json(res,201,{ok:true,id:data.id});
   }
   if(action==='update') {
    if(!Number.isInteger(Number(id)) || Number(id) <= 0 || !name?.trim() || !category?.trim())return json(res,400,{error:'Preencha presente e categoria.'});
    const { data, error }=await supabase.from('gifts').update({name:name.trim(),category:category.trim(),reserved_by:reservedBy?.trim()||null}).eq('id',Number(id)).select('id');
    if(error) throw error;
    if(!data || data.length===0)return json(res,404,{error:'Esse presente não foi encontrado. Atualize a lista.'});
    return json(res,200,{ok:true});
   }
   if(action==='delete'){
    if(!Number.isInteger(Number(id)) || Number(id) <= 0)return json(res,400,{error:'Presente inválido.'});
    const { data, error }=await supabase.from('gifts').delete().eq('id',Number(id)).select('id');
    if(error) throw error;
    if(!data || data.length===0)return json(res,404,{error:'Esse presente não foi encontrado ou já foi excluído. Atualize a lista.'});
    return json(res,200,{ok:true,deletedId:data[0].id});
   }
   return json(res,400,{error:'Ação inválida.'});
  }
  return json(res,405,{error:'Método não permitido'});
 } catch(e){console.error('Admin gifts API:',e);const message=String(e?.message||'Erro desconhecido');return json(res,500,{error:`Falha no banco: ${message}`,code:e?.code||null,details:e?.details||null,hint:e?.hint||null});}
};
