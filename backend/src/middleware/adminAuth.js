export function requireAdmin(req,res,next){
  const configured=process.env.ADMIN_API_KEY;
  const supplied=req.header('x-admin-key');
  if(!configured || configured==='replace-this-with-a-long-random-secret') return res.status(503).json({message:'Admin API key is not configured. Set ADMIN_API_KEY in backend/.env.'});
  if(!supplied || supplied!==configured) return res.status(401).json({message:'Unauthorized admin request.'});
  next();
}
