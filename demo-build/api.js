import controllers from './generated/controllers';
import routes from './generated/routes.json';
import {query} from './db';
import {report} from './reports';
let actor,queue=Promise.resolve();
export const serial=fn=>{const result=queue.then(fn);queue=result.catch(()=>{});return result};
export async function start(id){
 const {rows}=await query('SELECT id,name,email,role,profile_image_url FROM users WHERE id=$1 AND NOT is_deleted',[id]);
 if(!rows.length)throw Error('This demo account has been removed.');
 actor=rows[0];
 await query("UPDATE users SET status='Working' WHERE id=$1",[id]);
 await query('INSERT INTO attendance(employee_id,date,login_time,current_session_start) VALUES($1,current_date,now(),now()) ON CONFLICT(employee_id,date) DO UPDATE SET current_session_start=coalesce(attendance.current_session_start,now()),logout_time=NULL',[id]);
 await query("INSERT INTO notifications(type,message,related_id) VALUES('login',$1,$2)",[actor.name+' logged in',id]);
 return actor;
}
const patterns=routes.map(([method,path,fn,guard])=>({method,fn,guard,pattern:new RegExp('^'+path.replace(/:(\w+)/g,'(?<$1>[^/]+)')+'$')}));
async function dispatch(method,url,body={}){
 const {pathname,searchParams}=new URL(url,location.origin);
 if(pathname.startsWith('/reports/')) {
   const type=pathname.split('/').pop();
   if(actor.role==='Employee' && ['employees','attendance'].includes(type)) throw Error('Manager access required');
   return {data:await report(type,searchParams)};
 }
 const route=patterns.find(r=>r.method===method && r.pattern.test(pathname));
 if(!route || !controllers[route.fn])throw Error('Unknown demo operation: '+method+' '+pathname);
 if(route.guard==='owner' && actor.role!=='Admin' || route.guard==='manager' && actor.role==='Employee')throw Error('This role cannot perform that action.');
 const req={user:actor,params:pathname.match(route.pattern).groups||{},body,files:[]};
 if(body instanceof FormData){
   req.body={};
   for(const [key,value] of body){
     if(typeof value==='string'){req.body[key]=value;continue}
     if(!value.size)continue;
     if(!/^image\/(png|jpeg|webp|gif|heic)$/.test(value.type)||value.size>10*1024*1024||req.files.length>=10)throw Error('Choose up to ten images, each under 10 MB.');
     const url=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(value)});
     if(key==='profile_image')req.file={url};else req.files.push({url});
   }
 }
 let data,status=200;
 const res={status(s){status=s;return this},json(x){data=x},send(x){data=x}};
 await controllers[route.fn](req,res);
 if(status>=400){const e=Error(data?.message||String(data));e.response={status,data};throw e}
 // Match Express's JSON wire representation, including dates.
 return {data:JSON.parse(JSON.stringify(data??null))};
}
const api={defaults:{baseURL:'/api'}};
for(const method of ['get','post','put','delete'])api[method]=(url,body)=>serial(()=>dispatch(method,url,body));
export default api;
