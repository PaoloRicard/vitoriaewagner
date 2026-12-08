const { isAdmin, json }=require('../../lib/api-shared');
module.exports=async(req,res)=>{if(req.method!=='POST')return json(res,405,{error:'Método não permitido'}); if(!isAdmin(req))return json(res,401,{error:'Sessão encerrada.'}); res.setHeader('Set-Cookie',`wagner_admin=; HttpOnly; ${process.env.VERCEL ? 'Secure; ' : ''}SameSite=Strict; Path=/; Max-Age=0`); return json(res,200,{ok:true});};
