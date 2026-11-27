import {PGlite} from './index.js';
import schema from './generated/schema.sql';
import seed from './seed.sql';
let db;
export async function initialize(){
  db=new PGlite('idb://radhabrij-studio-v1');
  if (!(await db.query("select to_regclass('public.users') as users")).rows[0].users) {
    await db.exec('BEGIN;'+schema+seed+'COMMIT;');
  }
}
export const query=(sql,args)=>db.query(sql,args);
export async function reset(){await db.exec('BEGIN; DROP SCHEMA public CASCADE; CREATE SCHEMA public;'+schema+seed+'COMMIT;')}
