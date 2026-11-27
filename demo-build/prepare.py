"""Assemble the browser edition from the checked-in ERP without editing the upstream tree."""
from pathlib import Path
import json, re, shutil
home = Path(__file__).resolve().parent
source = home.parent / 'employee-and-projects_tracker-main 2'
out = home / 'generated'
out.mkdir(exist_ok=True)
public = home.parent / 'erp/workspace'
client = source / 'client/src'
server = source / 'server'
shutil.copy(client/'assets/logo.png', public/'logo.png')
(public/'product.css').write_text(re.sub(r'^@import[^\n]+;', '', (client/'index.css').read_text(),count=1,flags=re.M))
for page in (client/'pages').glob('*Dashboard.jsx'):
    code = page.read_text().replace('../context/AuthContext', '../identity').replace('../services/api','../api').replace("import logoImg from '../assets/logo.png';","const logoImg='./logo.png';")
    code = re.sub(r"const ext = .*?;", "const ext = 'csv';",code)
    code = re.sub(r'const handleOpenNetworkFolder = .*?const (fetchProjectSiteVisits|loadDashboard) =', "const handleOpenNetworkFolder = () => window.dispatchEvent(new Event('demo-files'));\n    const \\1 =",code,flags=re.S)
    code = re.sub(r'\{showLdpModal && \(.*?\n            \)\}', '',code,flags=re.S)
    code = re.sub(r'(.+\b(?:src|onClick)=\{[^\n]+\n)\1',r'\1',code)
    code=code.replace('All Employees (Multi-sheet Excel)','All employees').replace('Excel/CSV','CSV').replace('Excel spreadsheet','CSV spreadsheet')
    if page.name!='AdminDashboard.jsx':
        nav="""<button type="button" className={`nav-item ${activeTab === 'projects' ? 'active' : ''}`} onClick={() => setActiveTab('projects')}>Projects</button>"""
        code=code.replace('<div className="nav-section-header">Operations</div>',nav+'<div className="nav-section-header">Operations</div>',1)
    code=code.replace('tab-separated CSV/Excel logs','CSV reports').replace('Multi-sheet Excel','CSV')
    code=code.replace('<div className={`nav-item ', '<div role="button" tabIndex={0} onKeyDown={e=>{if(e.key==="Enter" || e.key===" "){e.preventDefault();e.currentTarget.click()}}} className={`nav-item ')
    project_form='<form onSubmit={handleCreateProject}>'
    if project_form in code:
        picker = '<label className="form-group">Assigned team<select className="form-input" name="team" multiple>{liveEmployees.map(member=><option key={member.id} value={member.id}>{member.name}</option>)}</select></label>'
        code=code.replace(project_form,project_form+picker)
        code=code.replace("await API.post('/projects', {","await API.post('/projects', {\n                assigned_employees: new FormData(e.currentTarget).getAll('team').map(Number),")
    lines=code.splitlines()
    code='\n'.join(line for i,line in enumerate(lines) if not (i and line.strip().startswith(('src=', 'onClick=')) and line.strip()==lines[i-1].strip()))
    (out/page.name).write_text(code)
routes=[]
mounts={'user':'users','project':'projects','siteVisit':'site-visits','personalTask':'personal-tasks','time':'time','task':'tasks','announcement':'announcements','checklist':'checklists'}
for kind,mount in mounts.items():
    route=(server/'routes'/f'{kind}Routes.js').read_text()
    route=route.replace(').get(', ')\n.get(').replace(').post(', ')\n.post(')
    prefix=''
    for m in re.finditer(r"(?:router\.)?(route|get|put|post|delete)\((?:'([^']+)'(?:, )?)?([^;\n]*)\)",route):
        method,path,handlers=m.groups()
        if method=='route':
            prefix=path
            continue
        handler=handlers.split(', ')[-1].strip()
        if handler in ('loginUser','openNetworkFolder','listNetworkFiles','downloadNetworkFile','getNetworkFolderPath'):continue
        routes.append([method,('/'+mount+(path or prefix)).rstrip('/'),handler,'owner' if ', admin,' in ', '+handlers else 'manager' if 'superAdmin,' in handlers else 'all'])
(out/'routes.json').write_text(json.dumps(routes,indent=2))
for kind in mounts:
    code=(server/'controllers'/f'{kind}Controller.js').read_text()
    if kind in ['user','siteVisit']:
        body=[]
        for m in re.finditer(r'^const (\w+) = (?:async )?\([^\n]*?\) => \{.*?^\};',code,re.M|re.S):
            name=m[1]
            if name=='getLocalDateString' or any(r[2]==name for r in routes):
                body.append(m[0])
        code="const pool=require('../db');\nconst bcrypt=require('../password');\n"+'\n'.join(body)
        code=re.sub(r'for \(const (?:url of toDelete|photoUrl of currentPhotos)\) \{.*?^            \}', '',code,flags=re.S|re.M)
        code=re.sub(r"const filePath = path.join[^;]+;\s*if \(fs.existsSync\(filePath\)\) \{.*?^                \}", '',code,flags=re.S|re.M)
        code=code.replace('`/uploads/profiles/${req.file.filename}`','req.file.url').replace('`/uploads/site-visits/${file.filename}`','file.url')
        names=[r[2] for r in routes if any(s.startswith('const '+r[2]+' =') for s in body)]
        code+='\nmodule.exports={'+','.join(names)+'};'
    else: code=code.replace('../config/db','../db')
    (out/f'{kind}.cjs').write_text(code)
(out/'controllers.js').write_text('export default Object.assign({},'+','.join("require('./"+k+".cjs')" for k in mounts)+')')
shutil.copy(server/'models/schema.sql',out/'schema.sql')
