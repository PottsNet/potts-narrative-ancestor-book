import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const root=process.env.WT_TEST_ROOT;
assert.ok(root && root.startsWith(process.env.RUNNER_TEMP+'/'));
const base='http://127.0.0.1:8793/webtrees';
const index=base+'/index.php';
const route=(name,params={})=>index+'?'+new URLSearchParams({route:'/webtrees'+name,...params});
const book=(params={})=>route('/tree/narrative-fixture/potts-narrative-ancestor-book',params);
const opts={xref:'I1',generations:'3',story_detail:'research',include_media:'0',wording:'neutral'};
const moduleName='_potts_narrative_ancestor_book_';
const cli=(...args)=>execFileSync('php',[path.join(root,'index.php'),...args],{cwd:root,stdio:'inherit'});
const sql=(script,...args)=>execFileSync('python3',['-c',script,path.join(root,'data/narrative_fixture.sqlite'),...args],{encoding:'utf8'});
const gedcom=[
'0 HEAD','1 SOUR NarrativeFixture','1 GEDC','2 VERS 5.5.1','2 FORM LINEAGE-LINKED','1 CHAR UTF-8',
'0 @I1@ INDI','1 NAME RestrictedNameToken /RestrictedSurnameToken/','2 RESN privacy','1 NAME Visible /Example/','1 SEX M',
'1 BIRT','2 DATE 1 JAN 1850','2 PLAC Ballarat, Victoria, Australia',
'1 RESI','2 DATE 1 JAN 1880','2 PLAC RestrictedPlaceToken','2 RESN privacy',
'1 NOTE RestrictedNoteToken','2 RESN privacy',
'1 OCCU PublicOccupationToken','1 DEAT Y','1 FAMC @F1@','1 FAMC @F2@',
'0 @I2@ INDI','1 NAME VisibleParentToken /Example/','1 SEX M','1 BIRT','2 DATE 1 JAN 1820','1 DEAT Y','1 FAMS @F1@',
'0 @I3@ INDI','1 NAME RestrictedParentToken /Example/','1 SEX M','1 BIRT','2 DATE 1 JAN 1819','1 DEAT Y','1 FAMS @F2@',
'0 @I4@ INDI','1 NAME RestrictedLivingToken /Example/','1 BIRT','2 DATE 1 JAN 2000','1 RESN privacy',
'0 @F1@ FAM','1 HUSB @I2@','1 CHIL @I1@',
'0 @F2@ FAM','1 HUSB @I3@','1 CHIL @I1@','1 RESN privacy','0 TRLR',''].join('\n');
const browser=await chromium.launch({headless:true});
const makeContext=async()=>{
 const c=await browser.newContext();
 await c.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 return c;
};
const admin=await makeContext();
let guest;
const privateTokens=['RestrictedNameToken','RestrictedSurnameToken','RestrictedPlaceToken','RestrictedNoteToken','RestrictedParentToken','RestrictedLivingToken'];
function checkGuest(content){
 for(const token of privateTokens) assert.ok(!content.includes(token),'Restricted synthetic data appeared: '+token);
 assert.match(content,/Visible Example/);
 assert.match(content,/Ballarat/);
 assert.match(content,/PublicOccupationToken/i);
 assert.match(content,/VisibleParentToken/);
}
async function checkBook(context, authorised){
 const p=await context.newPage();
 const res=await p.goto(book(opts),{waitUntil:'domcontentloaded'});
 assert.ok(res?.ok(),'Book request failed: '+res?.status());
 const article=p.locator('.nab-book');
 await article.waitFor({state:'attached',timeout:20000});
 const html=await article.innerText();
 const download=await context.request.get(book({...opts,download:'html'}));
 assert.ok(download.ok(),'HTML export failed: '+download.status());
 assert.match(download.headers()['content-disposition']??'',/attachment/);
 const exported=await download.text();
 if(authorised){
   for(const token of privateTokens.slice(0,-1)) {
     assert.match(html,new RegExp(token,'i'),'Administrator could not view authorised fact');
     assert.match(exported,new RegExp(token,'i'),'Administrator export omitted authorised fact');
   }
 }else{
   checkGuest(html);checkGuest(exported);
 }
 await p.close();
}
try{
 const setup=await admin.request.post(index,{form:{
   step:'6',lang:'en-US',dbtype:'sqlite',dbname:'narrative_fixture',tblpfx:'wt_',baseurl:base,
   wtname:'Fixture Admin',wtuser:'narrative-fixture-admin',wtpass:'fixture-only-password-29',wtemail:'admin@example.invalid'
 },maxRedirects:0});
 assert.equal(setup.status(),302,(await setup.text()).slice(0,1000));
 assert.ok(fs.existsSync(path.join(root,'data/config.ini.php')));
 cli('tree','narrative-fixture','--create','--title=Narrative Synthetic Fixture');
 sql(
 "import sqlite3,sys\nwith sqlite3.connect(sys.argv[1]) as db:\n rows=db.execute(\"SELECT gedcom_id FROM wt_gedcom WHERE gedcom_name='narrative-fixture'\").fetchall()\n assert len(rows)==1\n ident=rows[0][0]\n db.execute(\"UPDATE wt_gedcom SET private=0,imported=1 WHERE gedcom_id=?\",(ident,))\n db.execute(\"INSERT INTO wt_module (module_name,status) VALUES (?,?) ON CONFLICT(module_name) DO UPDATE SET status=excluded.status\",(sys.argv[2],'enabled'))\n db.execute(\"INSERT INTO wt_module_privacy (gedcom_id,interface,module_name,access_level) VALUES (?,?,?,?)\",(ident,r'Fisharebest\\Webtrees\\Module\\ModuleMenuInterface',sys.argv[2],2))\n for name,value in [('SHOW_LIVING_NAMES','0'),('SHOW_PRIVATE_RELATIONSHIPS','1')]:\n  db.execute(\"INSERT INTO wt_gedcom_setting (gedcom_id,setting_name,setting_value) VALUES (?,?,?) ON CONFLICT(gedcom_id,setting_name) DO UPDATE SET setting_value=excluded.setting_value\",(ident,name,value))",moduleName);
 const fixture=path.join(process.env.RUNNER_TEMP,'narrative-fixture.ged');
 fs.writeFileSync(fixture,gedcom);cli('tree-import','narrative-fixture',fixture);
 guest=await makeContext();
 await checkBook(guest,false);
 const search=async(c,q)=>{
  const r=await c.request.get(book({action:'search',q}));
  assert.ok(r.ok());return r.json();
 };
 assert.equal((await search(guest,'RestrictedNameToken')).length,0,'Restricted name must not be discoverable by search');
 assert.ok((await search(guest,'Visible')).some(row=>row.xref==='I1'&&row.name==='Visible Example'));
 assert.equal((await search(guest,'I4')).length,0);
 const gp=await guest.newPage();
 await gp.goto(book({...opts,xref:'I4'}));
 assert.equal(await gp.locator('.nab-book').count(),0);
 const page=await admin.newPage();
 await page.goto(route('/login'));
 if(await page.locator('input[name=password]').count()){
  await page.locator('input[name=username]').fill('narrative-fixture-admin');
  await page.locator('input[name=password]').fill('fixture-only-password-29');
  await page.locator('form').filter({has:page.locator('input[name=password]')}).locator('button[type=submit]').first().click();
 }
 await checkBook(admin,true);
 assert.ok((await search(admin,'RestrictedNameToken')).some(row=>row.xref==='I1'));
 // Menu permissions must also govern direct search, book and export requests.
 sql("import sqlite3,sys\nwith sqlite3.connect(sys.argv[1]) as db:\n ident=db.execute(\"SELECT gedcom_id FROM wt_gedcom WHERE gedcom_name='narrative-fixture'\").fetchone()[0]\n interface=chr(92).join(['Fisharebest','Webtrees','Module','ModuleMenuInterface'])\n db.execute(\"DELETE FROM wt_module_privacy WHERE gedcom_id=? AND module_name=? AND interface=?\",(ident,sys.argv[2],interface))\n db.execute(\"INSERT INTO wt_module_privacy (gedcom_id,interface,module_name,access_level) VALUES (?,?,?,0)\",(ident,interface,sys.argv[2]))\n row=db.execute(\"SELECT access_level FROM wt_module_privacy WHERE gedcom_id=? AND module_name=? AND interface=?\",(ident,sys.argv[2],interface)).fetchone()\n assert row==(0,),row",moduleName);
 // Start a new guest context to avoid cached access settings in the existing session.
 const restrictedGuest=await makeContext();
 try{
  // The first browser request completes webtrees' cookie-check redirect.
  const warmup=await restrictedGuest.newPage();
  await warmup.goto(route('/tree/narrative-fixture'),{waitUntil:'domcontentloaded'});
  await warmup.waitForFunction(()=>document.title!=='Cookie check');
  await warmup.close();
  for(const params of [opts,{...opts,download:'html'},{action:'search',q:'Visible'}]){
   const result=await restrictedGuest.request.get(book(params),{maxRedirects:0});
   assert.ok([302,401,403,404].includes(result.status()),'Direct request bypassed disabled guest access: '+result.status()+' '+(await result.text()).slice(0,700));
  }
 }finally{await restrictedGuest.close();}
 console.log('PASS real webtrees narrative visibility, private names, facts, family links, direct access and HTML export');
}finally{
 await guest?.close();await admin.close();await browser.close();
}
