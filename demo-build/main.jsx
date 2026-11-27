import {createRoot} from 'react-dom/client';
import {useState} from 'react';
import Admin from './generated/AdminDashboard';
import Employee from './generated/EmployeeDashboard';
import Identity from './identity';
import api,{start,serial} from './api';
import {initialize,query,reset} from './db';
const root=createRoot(document.querySelector('#root'));
async function accounts(){return (await query('SELECT id,name,role FROM users WHERE NOT is_deleted ORDER BY id')).rows}
function Studio({initial,people}){
 const [revision,refresh]=useState(0);
 const [user,setUser]=useState(initial),[members,setMembers]=useState(people),[menu,setMenu]=useState(false),[busy,setBusy]=useState(false);
 async function change(id,restore=false){
  setBusy(true);
  try{
   if(user)await api.post('/users/logout');
   if(restore)await serial(reset);
   const next=id?await serial(()=>start(id)):null;
   sessionStorage.setItem('rb-demo-actor',next?.id||'');
   refresh(n=>n+1);setUser(next);setMenu(false);setMembers(await serial(accounts));
  }catch(e){alert(e.message)}finally{setBusy(false)}
 }
 return <><header className="demobar"><button aria-expanded={menu} onClick={()=>setMenu(!menu)}>☰ Menu</button><label>View as <select disabled={busy} value={user?.id||''} onFocus={()=>serial(accounts).then(setMembers)} onChange={e=>change(Number(e.target.value))}><option value="" disabled>Select account</option>{members.map(m=><option key={m.id} value={m.id}>{m.name} · {m.role==='Admin'?'Owner Admin':m.role==='Secondary Admin'?'Super Admin':'Employee'}</option>)}</select></label><button disabled={busy} onClick={()=>confirm('Restore all fictional studio records?')&&change(1,true)}>Reset</button></header>
 <div className={menu?'menu-open':''} onClick={e=>{if(e.target.closest('.nav-item'))setMenu(false)}}>
 {user?<Identity.Provider value={{user,logout:()=>change(null)}}>{user.role==='Employee'?<Employee key={revision}/>:<Admin key={revision}/>}</Identity.Provider>:<p className="loading">Select a demo account above to enter the studio.</p>}</div></>
}
async function boot(){
 await initialize();const people=await accounts();
 const selected=sessionStorage.getItem('rb-demo-actor');
 const user=selected===''?null:await start(people.find(p=>p.id===Number(selected))?.id||people[0].id);
 root.render(<Studio initial={user} people={people}/>);
}
function failure(e){root.render(<p className="loading">{e.message} <button onClick={()=>location.reload()}>Retry</button></p>)}
if(!navigator.locks) failure(new Error('Open this demo using HTTPS or localhost to enable browser storage.'));
else navigator.locks.request('rb-studio-database',{ifAvailable:true},async lock=>{
 if(!lock)throw Error('Close the other open ERP demo to continue here.');
 await boot();await new Promise(()=>{});
}).catch(failure);
window.addEventListener('demo-files',()=>document.querySelector('#files').showModal());
