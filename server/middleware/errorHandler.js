export const asyncHandler = fn => (req,res,next) => Promise.resolve(fn(req,res,next)).catch(next);
export function errorHandler(err,req,res,_next) {
  const status = err.status||500;
  if(status===500) console.error('Error:',err);
  res.status(status).json({ success:false, error:err.message||'Server error' });
}
