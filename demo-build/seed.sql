INSERT INTO users(name,email,password,designation,role) VALUES
('Kavya Rao','kavya@example.test','demo','Studio Principal','Admin'),
('Mira Shah','mira@example.test','demo','Studio Manager','Secondary Admin'),
('Aarav Mehta','aarav@example.test','demo','Project Architect','Employee');
INSERT INTO projects(name,location,site_engineer_contact,start_date,progress_percentage,created_by) VALUES
('Courtyard Residence','Jaipur','North site office',current_date-28,50,1),
('Palm Studio','Ahmedabad','Main site office',current_date-10,0,2);
INSERT INTO project_assignments(project_id,employee_id) VALUES (1,2),(1,3),(2,2);
INSERT INTO tasks(project_id,task_name) VALUES (1,'Design development');
INSERT INTO subtasks(task_id,subtask_name,sheet_no,status,position) VALUES (1,'Floor plan','A-101','Completed',1),(1,'East elevation','A-201','In Progress',2);
INSERT INTO checklist_templates(name,tasks,created_by) VALUES ('Site coordination','[{"task_name":"Site coordination","subtasks":[{"subtask_name":"Foundation plan","sheet_no":"S-101"},{"subtask_name":"Site levels","sheet_no":"S-102"}]}]',2);
INSERT INTO site_visits(project_id,employee_id,visit_date,visit_time,mom) VALUES(1,3,current_date,'10:30','Reviewed the courtyard levels with the site engineer.');
INSERT INTO announcements(project_id,created_by,content) VALUES(1,2,'The next drawing review is on Friday. Please update your sheets.');
INSERT INTO personal_tasks(user_id,title) SELECT id,'Review the courtyard drawing register' FROM users;
INSERT INTO time_logs(project_id,employee_id,start_time,end_time,duration_minutes) VALUES(1,3,now()-interval '2 hours',now()-interval '30 minutes',90);
INSERT INTO attendance(employee_id,date,login_time,logout_time,worked_seconds) VALUES(3,current_date-1,current_date-1+time '09:00',current_date-1+time '17:00',28800);
