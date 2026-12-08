const crypto=require('node:crypto');
const { sign, json }=require('../../lib/api-shared');
module.exports=async(req,res)=>{
 if(req.method!=='POST') return json(res,405,{error:'Método não permitido'});
 const pass=process.env.ADMIN_PASSWORD, input=String(req.body?.password||'');
 if(!pass||!process.env.SESSION_SECRET) return json(res,503,{error:'Configure ADMIN_PASSWORD e SESSION_SECRET no ambiente.'});
 const a=Buffer.from(input),b=Buffer.from(pass); const valid=a.length===b.length&&crypto.timingSafeEqual(a,b);
 if(!valid) return json(res,401,{error:'Senha incorreta.'});
 const expires=String(Date.now()+8*60*60*1000), token=`${expires}.${sign(expires)}`;
 res.setHeader('Set-Cookie',`wagner_admin=${token}; HttpOnly; ${process.env.VERCEL ? 'Secure; ' : ''}SameSite=Strict; Path=/; Max-Age=28800`);
 return json(res,200,{ok:true});
};
