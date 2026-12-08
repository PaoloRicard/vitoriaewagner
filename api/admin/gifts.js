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
    const { data, error }=await supabase.from('gifts').insert({name:name.trim(),category:category.trim()}).select('id').single();
    if(error) throw error;
    return json(res,200,{ok:true,id:data.id});
   }
   if(action==='update') {
    if(!Number.isInteger(Number(id))||!name?.trim()||!category?.trim())return json(res,400,{error:'Preencha presente e categoria.'});
    const { error }=await supabase.from('gifts').update({name:name.trim(),category:category.trim(),reserved_by:reservedBy?.trim()||null}).eq('id',Number(id));
    if(error) throw error;
    return json(res,200,{ok:true});
   }
   if(action==='delete'){
    if(!Number.isInteger(Number(id)))return json(res,400,{error:'Presente inválido.'});
    const { error }=await supabase.from('gifts').delete().eq('id',Number(id));
    if(error) throw error;
    return json(res,200,{ok:true});
   }
   return json(res,400,{error:'Ação inválida.'});
  }
  return json(res,405,{error:'Método não permitido'});
 } catch(e){console.error(e);return json(res,503,{error:'Não foi possível atualizar a lista. Confira se os presentes estão cadastrados sem duplicatas.'});}
};
