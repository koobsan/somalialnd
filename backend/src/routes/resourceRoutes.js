import { Router } from 'express';
import crypto from 'node:crypto';
import { readCollection, writeCollection } from '../config/store.js';
import { requireAdmin } from '../middleware/adminAuth.js';
export function resourceRoutes(collection){
 const router=Router();
 router.get('/',(req,res)=>{
   let items=readCollection(collection);
   const q=(req.query.q||'').toString().toLowerCase();
   for(const key of ['subject','class','year']) if(req.query[key]) items=items.filter(x=>String(x[key]??'').toLowerCase()===String(req.query[key]).toLowerCase());
   if(q) items=items.filter(x=>[x.title,x.name,x.subject,x.description,x.class,x.year].some(v=>String(v??'').toLowerCase().includes(q)));
   res.json({items,total:items.length});
 });
 router.post('/',requireAdmin,(req,res)=>{const rows=readCollection(collection);const item={id:crypto.randomUUID(),...req.body,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()};rows.unshift(item);writeCollection(collection,rows);res.status(201).json(item);});
 router.put('/:id',requireAdmin,(req,res)=>{const rows=readCollection(collection);const i=rows.findIndex(x=>x.id===req.params.id);if(i<0)return res.status(404).json({message:'Item not found'});rows[i]={...rows[i],...req.body,id:rows[i].id,updatedAt:new Date().toISOString()};writeCollection(collection,rows);res.json(rows[i]);});
 router.delete('/:id',requireAdmin,(req,res)=>{const rows=readCollection(collection);const next=rows.filter(x=>x.id!==req.params.id);if(next.length===rows.length)return res.status(404).json({message:'Item not found'});writeCollection(collection,next);res.json({success:true});});
 return router;
}
