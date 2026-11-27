import {query} from './db';
const statements={
 projects:'SELECT p.name,p.location,p.start_date,p.site_engineer_contact,p.status,p.progress_percentage,u.name AS creator,coalesce(sum(t.duration_minutes),0)/60.0 AS hours FROM projects p LEFT JOIN users u ON u.id=p.created_by LEFT JOIN time_logs t ON p.id=t.project_id GROUP BY p.id,u.name ORDER BY p.name',
 employees:'SELECT name,email,designation,phone_number,emergency_contact,role FROM users WHERE NOT is_deleted ORDER BY name',
 attendance:'SELECT u.name,a.date,a.login_time,a.logout_time,a.worked_seconds,a.status FROM attendance a JOIN users u ON a.employee_id=u.id WHERE ($1::int IS NULL OR u.id=$1) AND ($2::date IS NULL OR a.date >= $2) AND ($3::date IS NULL OR a.date <= $3) ORDER BY a.date,u.name',
 'site-visits':'SELECT p.name AS project,u.name AS employee,v.visit_date,v.visit_time,v.mom FROM site_visits v JOIN projects p ON v.project_id=p.id LEFT JOIN users u ON u.id=v.employee_id WHERE ($1::int IS NULL OR p.id=$1) AND ($2::date IS NULL OR v.visit_date >= $2) AND ($3::date IS NULL OR v.visit_date <= $3) ORDER BY v.visit_date',
 'employee-activity':'SELECT u.name AS employee,p.name AS project,max(t.start_time) AS last_active,sum(coalesce(t.duration_minutes,0))/60.0 AS hours FROM time_logs t JOIN projects p ON p.id=t.project_id LEFT JOIN users u ON u.id=t.employee_id GROUP BY u.id,u.name,p.id,p.name'
};
export async function report(type,params){
 const args=['site-visits','attendance'].includes(type)?[params.get(type==='attendance'?'employeeId':'projectId'),params.get('startDate'),params.get('endDate')]:[];
 const {fields,rows}=await query(statements[type],args);
 const headers=fields.map(f=>f.name);
 const quote=value=>{let s=value instanceof Date?value.toISOString():String(value??'');if(/^\s*[=+@-]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'};
 return new Blob(['\ufeff'+[headers,...rows.map(row=>headers.map(key=>row[key]))].map(row=>row.map(quote).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'});
}
