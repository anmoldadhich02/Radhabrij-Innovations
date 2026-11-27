const $ = id => document.getElementById(id);
const id = () => Math.random().toString(36).slice(2);
const day = () => new Date().toLocaleDateString('en-CA');
const key = 'architrack-demo-v1';
const roles = ['Owner Admin', 'Super Admin', 'Employee'];
const seed = () => ({
  people: [{id:'a', name:'Aarav Mehta', title:'Project Architect', role:'Employee', status:'Working', email:'aarav@example.com'},
    {id:'m',name:'Mira Shah',title:'Studio Manager',role:'Super Admin',status:'Working',email:'mira@example.com'}],
  projects: [{id:'p',name:'Courtyard Residence',location:'Jaipur',contact:'Site office',status:'Active',start:day(),team:['a','m']},
    {id:'q',name:'Palm Studio',location:'Ahmedabad',contact:'Site office',status:'Planning',start:day(),team:['m']}],
  templates:[{id:'t',name:'Drawing issue',items:'Floor plan\nElevation\nStructural coordination'}],
  drawings:[{id:'d',project:'p',group:'Drawing issue',name:'Floor plan',status:'Complete'},{id:'e',project:'p',group:'Drawing issue',name:'Elevation',status:'In progress'}],
  visits:[{id:'v',project:'p',person:'a',date:day(),time:'11:30',notes:'Reviewed courtyard levels and agreed on the revised entry detail.'}],
  messages:[{id:'n',project:'p',name:'Drawing review',notes:'Review the courtyard set before the next site visit.',reads:[]}],
  tasks:[{id:'k',person:'a',name:'Send updated plans',status:'Open'}],
  time:[{id:'l',project:'p',person:'a',date:day(),minutes:95}],
  attendance:[{id:'at',person:'m',date:day(),minutes:180}], timers:{}, shifts:{}
});
let data;
try { data = JSON.parse(localStorage.getItem(key)) || seed(); } catch { data = seed(); }
let role = roles[0], page = 'Overview', project = null, submit, noticeTimer;
const actor = () => role === 'Employee' ? 'a' : role === 'Super Admin' ? 'm' : 'owner';
const admin = () => role !== 'Employee';
const nameOf = (group, value) => data[group].find(item => item.id === value)?.name || (value === 'owner' ? 'Studio Owner' : 'Archived');
const visible = () => data.projects.filter(p => admin() || p.team.includes(actor()));
const date = () => day();
function element(tag, text, parent, cls) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (cls) node.className = cls;
  parent?.append(node);
  return node;
}
function button(parent, label, fn) {
  const node = element('button', label, parent);
  node.type = 'button';
  node.addEventListener('click', fn);
  return node;
}
function card(parent, title, detail) {
  const box = element('article', undefined, parent, 'card');
  element('h3', title, box);
  if (detail) element('p', detail, box);
  return box;
}
const actions = box => element('div', undefined, box, 'actions');
function save(message) {
  try { localStorage.setItem(key, JSON.stringify(data)); }
  catch { message = 'Changes are available until this page closes. Browser storage is full.'; }
  if (message) {
    $('notice').textContent = message;
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => $('notice').textContent = '', 3200);
  }
  render(false);
}
function go(next, selected = null) { page = next; project = selected; render(); }
function fields(title, specs, values, callback) {
  $('form').reset();
  $('form-title').textContent = title;
  $('fields').replaceChildren();
  for (const [name, label, type = 'text', options = [], optional = false] of specs) {
    const row = element('label', label, $('fields'));
    const control = element(type === 'area' ? 'textarea' : ['select','multiple'].includes(type) ? 'select' : 'input', undefined, row);
    control.name = name;
    control.required = !optional;
    if (control.tagName === 'SELECT') {
      control.multiple = type === 'multiple';
      for (const entry of options) {
        const [value, caption] = Array.isArray(entry) ? entry : [entry, entry];
        const option = element('option', caption, control);
        option.value = value;
        option.selected = control.multiple ? (values[name] || []).includes(value) : values[name] === value;
      }
    } else if (type === 'file') {
      control.type = 'file'; control.multiple = name === 'photos'; control.accept = 'image/*';
    } else {
      if (control.tagName === 'INPUT') control.type = type;
      if (type === 'number') control.min = '0';
      control.value = values[name] ?? '';
    }
  }
  submit = callback;
  $('editor').showModal();
}
$('form').addEventListener('submit', async event => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const normalized = {};
  for (const control of $('fields').querySelectorAll('input,textarea,select')) {
    if (control.tagName === 'SELECT' && control.multiple) normalized[control.name] = form.getAll(control.name);
    else if (control.type === 'file') {
      const files = Array.from(control.files);
      if (files.length > 10 || files.some(file => !file.type.startsWith('image/') || file.size > 600000)) {
        control.setCustomValidity('Choose up to 10 images under 600 KB each.');
        control.reportValidity();
        control.addEventListener('change', () => control.setCustomValidity(''), {once:true});
        return;
      }
      if (files.length) {
        const images = await Promise.all(files.map(file => new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        })));
        normalized[control.name] = control.multiple ? images : images[0];
      }
    } else normalized[control.name] = control.value.trim();
  }
  $('editor').close();
  submit(normalized);
});
$('close').onclick = () => $('editor').close();
function edit(group, title, specs, record = {}, defaults = {}) {
  fields(title, specs, {...defaults,...record}, values => {
    if (group === 'projects' && !admin() && !values.team.includes(actor())) values.team.push(actor());
    if (record.id) Object.assign(record, values);
    else data[group].push({...defaults,...values,id:id()});
    save('Saved');
  });
}
function remove(group, item) {
  if (!confirm('Delete this record from the demo?')) return;
  data[group] = data[group].filter(entry => entry.id !== item.id);
  if (group === 'people') for (const p of data.projects) p.team = p.team.filter(member => member !== item.id);
  save('Record deleted');
}
const roster = () => data.people.map(p => [p.id,p.name]);
const projectOptions = () => visible().map(p => [p.id,p.name]);
const statuses = ['Pending','In progress','Complete'];
const projectFields = () => [['name','Project name'],['location','Site location'],['contact','Site engineer contact','text',[],true],['start','Start date','date'],['status','Status','select',['Planning','Active','Complete','On hold']],['team','Assigned employees','multiple',roster(),true]];
const personFields = [['name','Full name'],['email','Email','email'],['title','Designation'],['role','Role','select',['Employee','Super Admin','Owner Admin']],['status','Status','select',['Working','Inactive','On leave']],['photo','Profile photo','file',[],true]];
function photo(box, src) {
  if (!src) return;
  const image = element('img', undefined, box, 'photo');
  image.src = src; image.alt = 'Demo record attachment';
}
function heading(parent, title, action, callback) {
  const row = element('div', undefined, parent, 'row');
  element('h2', title, row);
  if (action) button(row, action, callback);
}
function summary(parent, entries) {
  const grid = element('div', undefined, parent, 'metrics');
  for (const [label,value] of entries) {
    const box = element('div', label, grid, 'card');
    element('strong', String(value), box);
  }
}
function list(parent, rows, renderItem) {
  if (!rows.length) element('p', 'No records yet.', parent);
  rows.forEach(renderItem);
}
const duration = (start) => Math.max(0, Math.floor((Date.now() - start) / 60000));
const clock = start => new Date(Math.max(0, Date.now()-start)).toISOString().slice(11,19);
function endTimer() {
  const active = data.timers[actor()];
  if (!active) return;
  data.time.push({id:id(),person:actor(),project:active.project,date:active.date,minutes:duration(active.start)});
  delete data.timers[actor()];
}
function switchTimer(p) {
  if (data.timers[actor()]?.project === p.id) return;
  endTimer();
  data.shifts[actor()] ??= {start:Date.now(),date:date()};
  data.timers[actor()] = {project:p.id,date:date(),start:Date.now()};
  save('Project timer started');
}
function overview(root) {
  heading(root,'Studio overview');
  const available = visible();
  const done = data.drawings.filter(d => available.some(p=>p.id===d.project) && d.status === 'Complete');
  const today = data.time.filter(t => t.date === date() && (admin() || t.person === actor()));
  summary(root,[['Active projects',available.filter(p=>p.status==='Active').length],['Drawings complete',done.length],['Minutes today',today.reduce((a,t)=>a+Number(t.minutes),0)]] .concat(admin() ? [['Team members',data.people.length]] : []));
  if (admin()) {
    const team = card(root,'Live team activity');
    for (const member of data.people) {
      const active = data.timers[member.id];
      const status = active ? nameOf('projects',active.project) : data.shifts[member.id] ? 'Checked in' : 'Checked out';
      element('p',member.name + ' · ' + status,team);
    }
  }
  const activity = card(root,'Announcements');
  list(activity,data.messages.filter(m=>available.some(p=>p.id===m.project)),m=>{
    const box = card(activity,m.name,m.notes);
    const read = m.reads.includes(actor());
    if (!read) button(box,'Mark as read',()=>{m.reads.push(actor());save('Marked as read');});
    else element('p','Read',box);
    if (admin()) element('p','Read by ' + (m.reads.map(p=>nameOf('people',p)).join(', ') || 'no one yet'),box);
  });
}
function projects(root) {
  const p = visible().find(entry=>entry.id===project);
  if (!p) {
    heading(root,'Projects','New project',()=>edit('projects','New project',projectFields(),{}, {start:date(),status:'Planning',team:admin()?[]:[actor()]}));
    list(root,visible(),item=>{
      const box=card(root,item.name,item.location+' · '+item.status);
      element('p',item.team.map(t=>nameOf('people',t)).join(', ') || 'No team assigned',box);
      button(box,'Open project',()=>go('Projects',item.id));
    });
    return;
  }
  button(root,'← Projects',()=>go('Projects'));
  heading(root,p.name);
  const details = card(root,p.status,p.location+' · Started '+p.start);
  if (p.contact) element('p',p.contact,details);
  element('p',p.team.map(t=>nameOf('people',t)).join(', ') || 'No team assigned',details);
  const top=actions(details);
  button(top,data.timers[actor()]?.project===p.id?'Timer running':'Start / switch timer',()=>switchTimer(p));
  {
    button(top,'Edit project',()=>edit('projects','Edit project',projectFields(),p));
    button(top,'Post announcement',()=>edit('messages','Post announcement',[['name','Headline'],['notes','Message','area']],{}, {project:p.id,reads:[]}));
  }
  const rows = data.drawings.filter(d=>d.project===p.id);
  const drawings = card(root,'Drawing checklist',rows.filter(d=>d.status==='Complete').length+' of '+rows.length+' complete');
  const tools=actions(drawings);
  const drawingFields = [['name','Drawing'],['sheet','Sheet number','text',[],true],['group','Category'],['status','Status','select',statuses]];
  {
    button(tools,'Add item',()=>edit('drawings','Add drawing',drawingFields,{}, {project:p.id,status:'Pending'}));
    if (data.templates.length) button(tools,'Apply template',()=>fields('Apply template',[['template','Template','select',data.templates.map(t=>[t.id,t.name])]],{},values=>{
      const template=data.templates.find(t=>t.id===values.template);
      for(const name of template.items.split('\n').map(s=>s.trim()).filter(Boolean)) {
        if (!data.drawings.some(d=>d.project===p.id && d.group===template.name && d.name===name)) data.drawings.push({id:id(),project:p.id,group:template.name,name,status:'Pending'});
      }
      save('Checklist applied');
    }));
    if (rows.length) button(tools,'Delete category',()=>fields('Delete category',[['group','Category','select',[...new Set(rows.map(d=>d.group))]]],{},values=>{
      if (confirm('Delete every drawing in this category?')) {
        data.drawings=data.drawings.filter(d=>d.project!==p.id || d.group!==values.group);
        save('Category deleted');
      }
    }));
  }
  list(drawings,rows,(item)=>{
    const box=card(drawings,item.name,[item.sheet,item.group,item.status].filter(Boolean).join(' · '));
    const controls=actions(box);
    button(controls,'Update status',()=>fields('Drawing status',[['status','Status','select',statuses]],item,values=>{item.status=values.status;save('Status updated');}));
    {
      button(controls,'Edit',()=>edit('drawings','Edit drawing',drawingFields,item));
      for (const [offset,label] of [[-1,'Move up'],[1,'Move down']]) {
        const siblings=rows.filter(d=>d.group===item.group);
        const next=siblings[siblings.indexOf(item)+offset];
        if (next) button(controls,label,()=>{
          const a=data.drawings.indexOf(item),b=data.drawings.indexOf(next);
          [data.drawings[a],data.drawings[b]]=[data.drawings[b],data.drawings[a]];
          save('Drawing order updated');
        });
      }
      button(controls,'Delete',()=>remove('drawings',item));
    }
  });
  const files=card(root,'Project files','Sample drawing register');
  const folder = element('details', undefined, files);
  element('summary', 'Open project folder', folder);
  element('p', p.name + ' / Drawings', folder);
  for (const drawing of rows) {
    button(folder, (drawing.sheet || drawing.name) + ' · Download sheet record', () =>
      download(drawing.name,['Project','Drawing','Sheet','Category','Status'],[[p.name,drawing.name,drawing.sheet,drawing.group,drawing.status]]));
  }
  button(files,'Download drawing register',()=>download('drawing-register',['Drawing','Category','Status'],rows.map(d=>[d.name,d.group,d.status])));
  const logs=data.time.filter(t=>t.project===p.id && (admin() || t.person===actor()));
  const hours=card(root,'Project time',Math.round(logs.reduce((n,t)=>n+Number(t.minutes),0)/.6)/100+' hours logged');
  for (const [label,group] of [['Daily breakdown','date'],['Employee breakdown','person']]) {
    const totals=new Map();
    for (const log of logs) totals.set(log[group],(totals.get(log[group])||0)+Number(log.minutes));
    const section=element('details',undefined,hours);
    element('summary',label,section);
    for(const [value,total] of totals) element('p',(group==='person'?nameOf('people',value):value)+' · '+total+' min',section);
  }
  button(hours,'Open site visits',()=>go('Visits',p.id));
}
function time(root) {
  heading(root,'Time & attendance');
  const shift=data.shifts[actor()];
  const active=data.timers[actor()];
  const box=card(root,shift?'Checked in':'Not checked in');
  if (shift) {
    element('p',clock(shift.start),box).dataset.clock=shift.start;
    button(box,'Check out',()=>{
      endTimer();
      data.attendance.push({id:id(),person:actor(),date:shift.date,minutes:duration(shift.start)});
      delete data.shifts[actor()];
      save('Checked out');
    });
  } else button(box,'Check in',()=>{data.shifts[actor()]={start:Date.now(),date:date()};save('Checked in');});
  const timer=card(root,active?nameOf('projects',active.project):'No project timer');
  if (active) {
    element('p',clock(active.start),timer).dataset.clock=active.start;
    button(timer,'Stop timer',()=>{endTimer();save('Time logged');});
  }
  if (visible().length) button(timer,active?'Switch project':'Start project timer',()=>fields('Choose project',[['project','Project','select',projectOptions()]],{},values=>switchTimer(visible().find(p=>p.id===values.project))));
  const logs=data.time.filter(t=>admin() || t.person===actor());
  const current=card(root,'My projects today');
  const today=logs.filter(t=>t.person===actor() && t.date===date());
  for(const p of visible().filter(p=>today.some(t=>t.project===p.id) || active?.project===p.id)) {
    element('p',p.name+' · '+today.filter(t=>t.project===p.id).reduce((n,t)=>n+Number(t.minutes),0)+' min logged',current);
  }
  if(!current.querySelector('p')) element('p','No project time today.',current);
  const history=card(root,'Time logs');
  list(history,[...logs].reverse(),t=>{
    const row=card(history,nameOf('projects',t.project),nameOf('people',t.person)+' · '+t.date+' · '+t.minutes+' min');
    if(admin()) button(row,'Edit log',()=>edit('time','Edit time log',[['date','Date','date'],['minutes','Minutes','number']],t));
  });
  const attendance=card(root,'Attendance history');
  list(attendance,data.attendance.filter(t=>admin() || t.person===actor()),t=>element('p',nameOf('people',t.person)+' · '+t.date+' · '+t.minutes+' min',attendance));
}
function visits(root) {
  const specs=[['project','Project','select',projectOptions()],['date','Visit date','date'],['time','Visit time','time'],['notes','Meeting notes','area'],['photos','Site photos (replace existing)','file',[],true]];
  heading(root,'Site visits',visible().length?'Log visit':null,()=>edit('visits','Log site visit',specs,{}, {project:project||visible()[0].id,person:actor(),date:date(),time:'10:00'}));
  if(project) button(root,'Show all visits',()=>go('Visits'));
  list(root,data.visits.filter(v=>visible().some(p=>p.id===v.project) && (!project || v.project===project)),v=>{
    const box=card(root,nameOf('projects',v.project),v.date+' · '+v.time+' · '+nameOf('people',v.person));
    element('p',v.notes,box); for (const src of v.photos || [v.photo]) photo(box,src);
    if (admin() || v.person===actor()) {
      const controls=actions(box);
      button(controls,'Edit',()=>edit('visits','Edit site visit',specs,v));
      button(controls,'Delete',()=>remove('visits',v));
    }
  });
}
function tasks(root) {
  const specs=[['name','Task'],['status','Status','select',['Open','Complete']]];
  heading(root,'Personal tasks','Add task',()=>edit('tasks','New personal task',specs,{}, {person:actor(),status:'Open'}));
  list(root,data.tasks.filter(t=>t.person===actor()),t=>{
    const box=card(root,t.name,t.status);
    const controls=actions(box);
    button(controls,t.status==='Complete'?'Reopen':'Complete',()=>{t.status=t.status==='Complete'?'Open':'Complete';save('Task updated');});
    button(controls,'Edit',()=>edit('tasks','Edit personal task',specs,t));
    button(controls,'Delete',()=>remove('tasks',t));
  });
}
function team(root) {
  heading(root,'Team','Add employee',()=>edit('people','Add employee',personFields,{}, {role:'Employee',status:'Working'}));
  list(root,data.people,p=>{
    const box=card(root,p.name,p.title+' · '+p.role+' · '+p.status);
    element('p',p.email,box); photo(box,p.photo);
    const controls=actions(box);
    button(controls,'Edit employee',()=>edit('people','Edit employee',role===roles[0]?personFields:personFields.filter(f=>f[0]!=='role'),p));
    if (role===roles[0]) {
      button(controls,'Simulate password reset',()=>{p.resetAt=date();save('Demo password reset recorded');});
      button(controls,'Remove',()=>remove('people',p));
    }
  });
  const templates=card(root,'Checklist templates');
  const specs=[['name','Template name'],['items','Drawings, one per line','area']];
  button(templates,'New template',()=>edit('templates','New checklist template',specs));
  list(templates,data.templates,t=>{
    const box=card(templates,t.name,t.items.split('\n').filter(Boolean).length+' drawing items');
    const controls=actions(box);
    button(controls,'Edit',()=>edit('templates','Edit template',specs,t));
    button(controls,'Delete',()=>remove('templates',t));
  });
}
function download(name, headers, rows) {
  const escape=value=>'"'+String(value??'').replace(/^[\t\r\n =+@-]+(?=[=+@-])|^[=+@-]/,match=>"'"+match).replaceAll('"','""')+'"';
  const csv=[headers,...rows].map(row=>row.map(escape).join(',')).join('\r\n');
  const url=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}));
  const link=document.createElement('a'); link.href=url; link.download=name+'.csv'; link.click();
  setTimeout(()=>URL.revokeObjectURL(url),2000);
}
function reports(root) {
  heading(root,'Reports');
  element('p','Download spreadsheets as CSV files that open in Excel.',root);
  const allowed=projectOptions().map(([key])=>key);
  const reports=[
    ['Projects',['Project','Location','Status','Team'],visible().map(p=>[p.name,p.location,p.status,p.team.map(t=>nameOf('people',t)).join(', ')])],
    ['Site visits',['Project','Employee','Date','Time','Meeting notes'],data.visits.filter(v=>allowed.includes(v.project)).map(v=>[nameOf('projects',v.project),nameOf('people',v.person),v.date,v.time,v.notes])],
    ['Employee activity',['Employee','Project','Date','Minutes'],data.time.filter(t=>admin() || t.person===actor()).map(t=>[nameOf('people',t.person),nameOf('projects',t.project),t.date,t.minutes])]
  ];
  if (admin()) reports.push(
    ['Employees',['Name','Designation','Role','Status'],data.people.map(p=>[p.name,p.title,p.role,p.status])],
    ['Attendance',['Employee','Date','Minutes'],data.attendance.map(t=>[nameOf('people',t.person),t.date,t.minutes])]
  );
  for(const [title,headers,rows] of reports) {
    const box=card(root,title,rows.length+' records');
    const exportRows = records => download(title.toLowerCase().replaceAll(' ','-'),headers,records);
    button(box,'Download CSV',()=>exportRows(rows));
    if (title === 'Attendance' || title === 'Site visits') {
      const attendance = title === 'Attendance';
      const choices = attendance ? roster() : projectOptions();
      button(box,'Filter and download',()=>fields(title + ' report',[
        ['target',attendance?'Employee':'Project','select',[['','All'],...choices],true],
        ['from','From','date',[],true],['to','Through','date',[],true]
      ],{},filter=>{
        const records = attendance ? data.attendance : data.visits.filter(v=>allowed.includes(v.project));
        exportRows(rows.filter((row,index)=>{
          const record = records[index];
          return (!filter.target || filter.target === (attendance ? record.person : record.project))
            && (!filter.from || record.date >= filter.from) && (!filter.to || record.date <= filter.to);
        }));
      }));
    }
  }
}
const modules={Overview:overview,Projects:projects,Time:time,Visits:visits,Tasks:tasks,Team:team,Reports:reports};
function render(scroll = true) {
  const root=$('view');
  const position=scroll?0:root.scrollTop;
  const selected = document.activeElement?.textContent;
  const restoreFocus = root.contains(document.activeElement);
  root.replaceChildren(); $('tabs').replaceChildren();
  $('identity').textContent=role;
  for(const name of Object.keys(modules).filter(name=>name!=='Team'||admin())) {
    const item=button($('tabs'),name,()=>go(name));
    if (page===name) item.setAttribute('aria-current','page');
  }
  modules[page](root);
  if (restoreFocus && !scroll) [...root.querySelectorAll('button')].find(item=>item.textContent===selected)?.focus({preventScroll:true});
  root.scrollTop=position;
}
$('role').onchange=event=>{role=event.target.value;go('Overview');};
for(const [label,target] of [['Manage projects','Projects'],['Track work hours','Time'],['Document a site visit','Visits'],['Export a report','Reports']]) {
  button($('shortcuts'),label,()=>{go(target);$('device').scrollIntoView({block:'nearest'});});
}
$('theme').onclick=()=>{
  const enabled=$('device').classList.toggle('dark');
  $('theme').textContent=enabled?'Light mode':'Dark mode';
};
function expand(enabled) {
  $('device').classList.toggle('expanded',enabled);
  $('expand').textContent=enabled?'Collapse':'Expand';
  $('expand').setAttribute('aria-pressed',String(enabled));
}
$('expand').onclick=()=>expand(!$('device').classList.contains('expanded'));
document.addEventListener('keydown',event=>{
  if(event.key==='Escape' && !$('editor').open && !event.defaultPrevented) expand(false);
});
$('reset').onclick=()=>{
  if(confirm('Restore sample data? This clears your demo changes.')) {data=seed();go('Overview');save('Sample data restored');}
};
setInterval(()=>document.querySelectorAll('[data-clock]').forEach(node=>node.textContent=clock(Number(node.dataset.clock))),1000);
render();
