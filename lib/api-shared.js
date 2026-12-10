const { createClient } = require('@supabase/supabase-js');
const crypto = require('node:crypto');
let supabaseClient;
const db = () => {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error('SUPABASE_URL e SUPABASE_SECRET_KEY não configurados');
  if (!supabaseClient) {
    supabaseClient = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
  }
  return supabaseClient;
};
const secret = () => process.env.SESSION_SECRET || '';
function sign(value) { return crypto.createHmac('sha256', secret()).update(value).digest('base64url'); }
function isAdmin(req) {
  const cookieHeader = req.headers?.cookie || req.headers?.Cookie || '';
  const pair = cookieHeader.split(';').map(s => s.trim()).find(s => s.startsWith('wagner_admin='));
  const token = pair ? pair.slice('wagner_admin='.length) : '';
  if (!token || !secret()) return false;
  const dot = token.indexOf('.');
  if (dot < 1) return false;
  const expires = token.slice(0, dot), signature = token.slice(dot + 1);
  if (!/^\\d+$/.test(expires) || Number(expires) <= Date.now() || !signature) return false;
  const expected = sign(expires);
  const a = Buffer.from(signature), b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a,b);
}
function json(res, status, body) { res.setHeader('Cache-Control','no-store'); res.status(status).json(body); }
module.exports = { db, sign, isAdmin, json };
