/* Lumen Law intake questionnaire. Runs in the visitor's browser: nothing is stored, and nothing is sent until they press send. */
(function(){
'use strict';
var root=document.getElementById('intake'); if(!root) return;
var EMAIL='info@lumenlawcorp.ca', PHONE='604-780-5565';
var ENDPOINT='';                       /* address of the receiving script; empty = send through the visitor's email app */
var DIRECT=/^https:/.test(ENDPOINT);
/* Farsi: labels are looked up here, answers are always stored in English so the firm's summary is in English */
var FA=document.documentElement.lang==='fa', DICT=window.INTAKE_FA||{};
function T(x){ return FA&&typeof x==='string'&&DICT.hasOwnProperty(x)?DICT[x]:x; }
function TF(x,a,b){ return T(x).replace('{a}',a).replace('{b}',b); }
var S={areas:[],v:{}}, step=0;

var YN=['Yes','No'], YNU=['Yes','No','Not sure'];
var MONEY=['Under $50,000','$50,000 to $250,000','$250,000 to $1 million','$1 million to $3 million','Over $3 million','Not sure'];
function has(k,x){ var v=S.v[k]; return Array.isArray(v)?v.indexOf(x)>-1:v===x; }
function any(k,xs){ return xs.some(function(x){return has(k,x);}); }

/* t: text, area, date, number, radio, check, select. w: show only when true */
var A={
family:{name:'Family law',eg:'Separation, children, support, property, safety',f:[
 {k:'fam_issue',t:'check',l:'What do you need help with?',req:1,o:['Separation or divorce','Parenting time or guardianship','Child support','Spousal support','Dividing property or debt','Protection order or safety','A parent wants to move with a child','Changing or enforcing an order','Reviewing or drafting an agreement','A child protection (MCFD) matter']},
 {k:'fam_safe',t:'radio',l:'Are you worried about your safety, or a child’s safety?',o:YN,note:function(){return has('fam_safe','Yes')?'If you are in danger now, call 911. VictimLinkBC gives free, confidential help 24 hours a day at 1-800-563-0808. If someone may check this device, consider calling us from a safe phone instead.':'';}},
 {k:'fam_rel',t:'radio',l:'What is your relationship with the other person?',o:['Married','Divorced','Lived together 2 years or more','Lived together less than 2 years','Never lived together','We are not a couple']},
 {k:'fam_start',t:'date',l:'When did you start living together, or marry?',h:'An approximate date is fine.',w:function(){return any('fam_rel',['Married','Divorced','Lived together 2 years or more','Lived together less than 2 years']);}},
 {k:'fam_sep',t:'date',l:'When did you separate?',h:'Leave blank if you have not separated.',w:function(){return any('fam_rel',['Married','Divorced','Lived together 2 years or more','Lived together less than 2 years']);}},
 {k:'fam_div',t:'date',l:'Date of the divorce order',w:function(){return has('fam_rel','Divorced');}},
 {k:'fam_kids',t:'radio',l:'Are there children involved?',o:YN},
 {k:'fam_kidages',t:'text',l:'How old are the children?',h:'Ages only, please. No names.',w:function(){return has('fam_kids','Yes');}},
 {k:'fam_live',t:'radio',l:'Where do the children live now?',o:['Mostly with me','Mostly with the other parent','About equal time','With someone else'],w:function(){return has('fam_kids','Yes');}},
 {k:'fam_order',t:'check',l:'Is there anything already in place?',o:['A court order','A written agreement','A protection order or no-contact condition','Nothing yet']},
 {k:'fam_court',t:'radio',l:'Has a court case been started?',o:['No','Yes, Provincial Court','Yes, Supreme Court','Yes, not sure which','Yes, outside BC']},
 {k:'fam_agree',t:'radio',l:'How much do the two of you agree on?',o:['Most things','Some things','Very little','We are not talking']},
 {k:'fam_inc',t:'select',l:'Your yearly income before tax',o:['Under $30,000','$30,000 to $60,000','$60,000 to $100,000','$100,000 to $200,000','Over $200,000','Prefer not to say'],w:function(){return any('fam_issue',['Child support','Spousal support','Changing or enforcing an order','Separation or divorce']);}},
 {k:'fam_inc2',t:'select',l:'The other person’s yearly income, if you know it',o:['Under $30,000','$30,000 to $60,000','$60,000 to $100,000','$100,000 to $200,000','Over $200,000','Do not know'],w:function(){return any('fam_issue',['Child support','Spousal support','Changing or enforcing an order','Separation or divorce']);}},
 {k:'fam_assets',t:'check',l:'What property or debt is there?',o:['Family home','Other real estate','Pensions or RRSPs','A business or company','Property outside Canada','Inheritance or gifts','Significant debts','None of these'],w:function(){return any('fam_issue',['Dividing property or debt','Separation or divorce','Reviewing or drafting an agreement']);}},
 {k:'fam_val',t:'select',l:'Rough total value of the property',o:MONEY,w:function(){return any('fam_issue',['Dividing property or debt','Separation or divorce','Reviewing or drafting an agreement']);}}
]},
immigration:{name:'Immigration or refugee',eg:'Claims, refusals, sponsorship, permits, removal',f:[
 {k:'imm_issue',t:'check',l:'What do you need help with?',req:1,o:['Making a refugee claim','A refugee hearing','A refused refugee claim','Pre-removal risk assessment (PRRA)','Humanitarian and compassionate application','Sponsoring a spouse or family member','Permanent residence','Visitor, study or work permit','A refusal of another application','Removal order or CBSA','Someone is detained','Criminal charge, or accused of misrepresentation','Citizenship']},
 {k:'imm_in',t:'radio',l:'Is the person who needs help in Canada now?',o:YN},
 {k:'imm_first',t:'date',l:'When did they first enter Canada after June 24, 2020?',h:'Give the first entry after that date, even if they visited before it or left and came back. It affects refugee claims. If they have been here since before then, leave this blank and tell us below.',w:function(){return has('imm_in','Yes')||any('imm_issue',['Making a refugee claim']);}},
 {k:'imm_status',t:'select',l:'Current status in Canada',o:['Visitor','Student','Worker','Refugee claimant','Protected person','Permanent resident','Citizen','Status has expired','No status','Not in Canada','Not sure'],w:function(){return has('imm_in','Yes');}},
 {k:'imm_exp',t:'date',l:'When does that status expire, or when did it expire?',w:function(){return any('imm_status',['Visitor','Student','Worker','Status has expired']);}},
 {k:'imm_cit',t:'text',l:'Country or countries of citizenship'},
 {k:'imm_dec',t:'radio',l:'Have you received a decision, refusal or removal letter?',o:YN},
 {k:'imm_decby',t:'select',l:'Who made the decision?',o:['Refugee Protection Division (IRB)','Refugee Appeal Division (IRB)','Immigration Appeal Division (IRB)','IRCC, inside Canada','IRCC or visa office, outside Canada','CBSA','Not sure'],w:function(){return has('imm_dec','Yes');}},
 {k:'imm_decdate',t:'date',l:'What date did you receive it?',w:function(){return has('imm_dec','Yes');}},
 {k:'imm_rem',t:'date',l:'If you have been given a date to leave Canada, what is it?',w:function(){return any('imm_issue',['Removal order or CBSA','Someone is detained','Pre-removal risk assessment (PRRA)','A refused refugee claim']);}},
 {k:'imm_past',t:'area',l:'Which applications have been made before, and what happened?',h:'A short list is enough. Please leave out UCI, passport and file numbers.'},
 {k:'imm_fam',t:'number',l:'How many family members need to be included?',h:'Enter 0 if none.'},
 {k:'imm_crim',t:'radio',l:'Has anyone included ever been charged with or convicted of a crime, in any country?',h:'Just yes or no. We can discuss details in private.',o:['Yes','No','Prefer to discuss'] }
]},
wills:{name:'Wills and estates',eg:'Making a will, probate, being left out of a will',f:[
 {k:'wil_issue',t:'check',l:'What do you need help with?',req:1,o:['Making or updating a will','Power of attorney or representation agreement','Probate or administering an estate','I was left out of a will, or given too little','Someone is challenging a will','A problem with an executor','Concerns about capacity or pressure']},
 {k:'wil_marital',t:'select',l:'Your marital status',o:['Single','Married','Common-law','Separated','Divorced','Widowed'],w:function(){return any('wil_issue',['Making or updating a will','Power of attorney or representation agreement']);}},
 {k:'wil_kids',t:'text',l:'Do you have children or dependants? How many, and what ages?',w:function(){return any('wil_issue',['Making or updating a will']);}},
 {k:'wil_blend',t:'check',l:'Do any of these apply?',o:['Children from another relationship','A dependant with a disability','A business','Property outside BC','I want to leave someone out','None of these'],w:function(){return any('wil_issue',['Making or updating a will']);}},
 {k:'wil_death',t:'date',l:'If someone has died, when?',w:function(){return any('wil_issue',['Probate or administering an estate','I was left out of a will, or given too little','Someone is challenging a will','A problem with an executor','Concerns about capacity or pressure']);}},
 {k:'wil_rel',t:'text',l:'How are you related to that person?',h:'For example: daughter, spouse, named executor.',w:function(){return !!S.v.wil_death;}},
 {k:'wil_has',t:'radio',l:'Did they leave a will?',o:YNU,w:function(){return !!S.v.wil_death;}},
 {k:'wil_grant',t:'radio',l:'Has the court issued a grant of probate or administration?',o:YNU,w:function(){return !!S.v.wil_death;}},
 {k:'wil_grantdate',t:'date',l:'What is the date on the grant?',w:function(){return !!S.v.wil_death&&has('wil_grant','Yes');}},
 {k:'wil_ben',t:'number',l:'About how many people inherit?',w:function(){return !!S.v.wil_death;}},
 {k:'wil_val',t:'select',l:'Rough value of the estate',o:MONEY},
 {k:'wil_land',t:'radio',l:'Is there real estate in BC?',o:YNU},
 {k:'wil_disp',t:'radio',l:'Is anyone in the family likely to disagree?',o:YNU}
]},
employment:{name:'Job or workplace',eg:'Fired, laid off, severance, contracts, discrimination',f:[
 {k:'emp_issue',t:'check',l:'What do you need help with?',req:1,o:['I was let go or laid off','Reviewing a severance offer','My pay or job was changed','I am thinking about resigning','Reviewing an employment contract','Unpaid wages, overtime or commission','Discrimination or harassment','Medical leave or accommodation','I am an employer']},
 {k:'emp_title',t:'text',l:'Job title'},
 {k:'emp_start',t:'date',l:'When did the job start?',h:'An approximate date is fine.'},
 {k:'emp_end',t:'date',l:'When was, or will be, the last day?',w:function(){return any('emp_issue',['I was let go or laid off','Reviewing a severance offer','I am an employer','Discrimination or harassment','Unpaid wages, overtime or commission']);}},
 {k:'emp_pay',t:'select',l:'Yearly pay, including bonus or commission',o:['Under $50,000','$50,000 to $80,000','$80,000 to $120,000','$120,000 to $200,000','Over $200,000']},
 {k:'emp_age',t:'select',l:'Age range of the employee',h:'Age affects how much notice a court may award.',o:['Under 30','30 to 39','40 to 49','50 to 59','60 or over','Prefer not to say']},
 {k:'emp_union',t:'radio',l:'Is the job covered by a union?',o:YNU,note:function(){return has('emp_union','Yes')?'Most union workplace disputes go through a grievance with short deadlines. Please also contact your union representative right away.':'';}},
 {k:'emp_fed',t:'radio',l:'Is the employer a bank, airline, telecom, interprovincial transport company or the federal government?',o:YNU},
 {k:'emp_contract',t:'radio',l:'Is there a written contract?',o:YNU},
 {k:'emp_reason',t:'radio',l:'What reason was given?',o:['Without cause or restructuring','For cause (misconduct or performance)','No reason given','Does not apply'],w:function(){return any('emp_issue',['I was let go or laid off','Reviewing a severance offer','I am an employer']);}},
 {k:'emp_offer',t:'text',l:'What has been offered?',h:'For example: 8 weeks’ pay and benefits. Write “nothing” if there is no offer.',w:function(){return any('emp_issue',['I was let go or laid off','Reviewing a severance offer']);}},
 {k:'emp_offerdate',t:'date',l:'Is there a deadline to accept?',w:function(){return any('emp_issue',['I was let go or laid off','Reviewing a severance offer']);}},
 {k:'emp_signed',t:'radio',l:'Have you signed anything?',o:YN,w:function(){return any('emp_issue',['I was let go or laid off','Reviewing a severance offer']);}},
 {k:'emp_new',t:'radio',l:'Have you found other work?',o:['Yes','No','Looking now'],w:function(){return any('emp_issue',['I was let go or laid off','Reviewing a severance offer']);}}
]},
disability:{name:'Disability benefits',eg:'Long-term disability, CPP disability, PWD',f:[
 {k:'dis_type',t:'check',l:'Which benefits is this about?',req:1,o:['Long-term disability insurance','Short-term disability insurance','CPP disability','BC Persons with Disabilities (PWD)','Not sure']},
 {k:'dis_stage',t:'radio',l:'Where do things stand?',o:['Thinking about applying','Applied and waiting','Denied','Benefits were stopped','Already appealed or asked for reconsideration']},
 {k:'dis_date',t:'date',l:'What date did you receive the decision?',w:function(){return any('dis_stage',['Denied','Benefits were stopped','Already appealed or asked for reconsideration']);}},
 {k:'dis_appeal',t:'date',l:'Does the letter give a date to appeal by?',w:function(){return any('dis_stage',['Denied','Benefits were stopped','Already appealed or asked for reconsideration']);}},
 {k:'dis_plan',t:'radio',l:'Is the insurance through work or bought privately?',o:['Through work','Bought privately','Not sure'],w:function(){return any('dis_type',['Long-term disability insurance','Short-term disability insurance']);}},
 {k:'dis_union',t:'radio',l:'Are you in a union?',o:YNU,w:function(){return has('dis_plan','Through work');},note:function(){return has('dis_union','Yes')?'Your collective agreement may set a very short deadline. Please contact your union representative now, as well as speaking to us.':'';}},
 {k:'dis_last',t:'date',l:'When did you last work?'},
 {k:'dis_job',t:'text',l:'What kind of work did you do?'},
 {k:'dis_doc',t:'radio',l:'Does your doctor support your claim?',o:['Yes','No','Have not discussed it','No regular doctor']},
 {k:'dis_reason',t:'area',l:'What reason did they give for the decision?',h:'You do not need to give your diagnosis here. We can discuss it in private.',w:function(){return any('dis_stage',['Denied','Benefits were stopped','Already appealed or asked for reconsideration']);}},
 {k:'dis_amt',t:'text',l:'Monthly benefit, if you know it'}
]},
injury:{name:'Personal injury',eg:'Falls, accidents, ICBC benefits',f:[
 {k:'inj_type',t:'radio',l:'How were you hurt?',req:1,o:['Slip, trip or fall','Car crash','Hit as a pedestrian or cyclist','Hurt at work','Dog or animal','Dangerous product','Something else']},
 {k:'inj_date',t:'date',l:'When did it happen?',req:1},
 {k:'inj_where',t:'text',l:'Where did it happen?',h:'City and type of place, such as a store or sidewalk.'},
 {k:'inj_city',t:'radio',l:'Was it on city or regional property, such as a public sidewalk, road or community centre?',o:YNU},
 {k:'inj_notice',t:'radio',l:'Has written notice been given to the city?',o:YNU,w:function(){return any('inj_city',['Yes','Not sure']);}},
 {k:'inj_icbc',t:'radio',l:'What is happening with ICBC?',o:['No claim opened yet','Receiving benefits','Benefits refused or cut','Does not apply'],w:function(){return any('inj_type',['Car crash','Hit as a pedestrian or cyclist']);}},
 {k:'inj_desc',t:'text',l:'What was injured, in a few words?',h:'For example: broken wrist, back injury.'},
 {k:'inj_now',t:'radio',l:'How are you now?',o:['Fully recovered','Still in treatment','Likely permanent','Not sure']},
 {k:'inj_work',t:'radio',l:'Have you missed work?',o:['No','Less than a month','1 to 6 months','More than 6 months','I do not work']},
 {k:'inj_minor',t:'radio',l:'Was the injured person under 19 at the time?',o:YN},
 {k:'inj_ev',t:'check',l:'What evidence do you have?',o:['Photos of the scene','Witness names','Incident report','Medical records','None yet']}
]},
negligence:{name:'Negligence or loss',eg:'Professional mistakes, property damage, contractors',f:[
 {k:'neg_type',t:'radio',l:'What went wrong?',req:1,o:['A professional made a mistake','Property was damaged','A contractor did poor work','Medical treatment','Something else']},
 {k:'neg_prof',t:'text',l:'What kind of professional or business was it?'},
 {k:'neg_date',t:'date',l:'When did it happen?',req:1},
 {k:'neg_found',t:'date',l:'When did you find out about the problem?'},
 {k:'neg_loss',t:'select',l:'Rough size of your loss',o:['Under $5,000','$5,000 to $35,000','$35,000 to $100,000','$100,000 to $500,000','Over $500,000','Not sure']},
 {k:'neg_city',t:'radio',l:'Is a city, regional district or other public body involved?',o:YNU},
 {k:'neg_ins',t:'radio',l:'Have you told your own insurer?',o:['Yes','No','No insurance','Does not apply']},
 {k:'neg_ev',t:'check',l:'What do you have in writing?',o:['Contract or agreement','Emails or texts','Invoices or receipts','Photos','Expert or repair report','A demand letter already sent','None yet']}
]},
realestate:{name:'Real estate',eg:'Buying, selling, transferring, refinancing',f:[
 {k:'re_type',t:'check',l:'What do you need help with?',req:1,o:['Buying','Selling','Refinancing or a new mortgage','Adding or removing someone from title','Reviewing a contract before I commit','A dispute about property']},
 {k:'re_prop',t:'select',l:'Type of property',o:['House','Condo or townhouse (strata)','Presale','Land','Commercial','Other']},
 {k:'re_city',t:'text',l:'City or town'},
 {k:'re_price',t:'select',l:'Price or value',o:['Under $500,000','$500,000 to $1 million','$1 million to $2 million','$2 million to $3 million','Over $3 million']},
 {k:'re_acc',t:'date',l:'When was the offer accepted?',h:'Leave blank if there is no accepted offer.',w:function(){return any('re_type',['Buying','Selling','Reviewing a contract before I commit']);}},
 {k:'re_subj',t:'date',l:'Subject removal date',w:function(){return any('re_type',['Buying','Selling','Reviewing a contract before I commit']);}},
 {k:'re_close',t:'date',l:'Completion (closing) date',w:function(){return any('re_type',['Buying','Selling','Refinancing or a new mortgage']);}},
 {k:'re_mort',t:'radio',l:'Is there a mortgage involved?',o:YNU},
 {k:'re_who',t:'number',l:'How many people will be, or are, on title?'},
 {k:'re_first',t:'radio',l:'Is anyone a first-time home buyer?',o:YNU,w:function(){return has('re_type','Buying');}},
 {k:'re_pr',t:'radio',l:'Are all the buyers Canadian citizens or permanent residents?',o:YNU,w:function(){return has('re_type','Buying');}},
 {k:'re_owned',t:'radio',l:'Have you owned the property for less than two years?',o:YNU,w:function(){return has('re_type','Selling');}},
 {k:'re_ten',t:'radio',l:'Is there a tenant?',o:YNU,w:function(){return any('re_type',['Buying','Selling']);}}
]},
unsure:{name:'I’m not sure',eg:'Tell us what happened and we will work it out',f:[
 {k:'uns_what',t:'area',l:'What is going on?',req:1,h:'Two or three sentences is plenty.'},
 {k:'uns_when',t:'date',l:'When did it start or happen?'}
]}
};
var COMMON={
timing:{name:'Dates and documents',f:[
 {k:'t_court',t:'radio',l:'Is there a court date, hearing or interview coming up?',o:YN},
 {k:'t_courtdate',t:'date',l:'When is it?',w:function(){return has('t_court','Yes');}},
 {k:'t_forum',t:'text',l:'Which court, tribunal or office?',w:function(){return has('t_court','Yes');}},
 {k:'t_dead',t:'text',l:'Any other deadline we should know about?',h:'For example: must reply by January 15.'},
 {k:'t_docs',t:'radio',l:'How much paperwork is there?',o:['None or very little','A few documents','A large file']},
 {k:'t_goal',t:'area',l:'What outcome are you hoping for?'},
 {k:'t_facts',t:'area',l:'In a few sentences, what has happened so far?',h:'Stick to the main facts. Please leave out ID, SIN, bank and passport numbers.'},
 {k:'t_help',t:'check',l:'What kind of help would suit you?',o:['Handle the whole matter','Advice on where I stand','Review or draft a document','Help with one hearing or step','A second opinion','Not sure']}
]},
people:{name:'Who else is involved',intro:'We must check that we have never acted for anyone on the other side. If we have, we may not be able to help you, so this comes before any advice.',f:[
 {k:'p_other',t:'area',l:'Full names of the other people, companies or insurers involved',h:'Include maiden or former names if you know them. Write “none” if there are none.',req:1},
 {k:'p_theirlaw',t:'text',l:'Their lawyer or representative, if they have one'},
 {k:'p_mylaw',t:'radio',l:'Do you already have a lawyer or consultant on this?',o:['No','Yes, now','Yes, in the past']}
]},
about:{name:'About you',f:[
 {k:'a_name',t:'text',l:'Your full name',req:1,ac:'name'},
 {k:'a_former',t:'text',l:'Any other names you have used',h:'We need this for the conflict check.'},
 {k:'a_phone',t:'tel',l:'Phone',ac:'tel',h:'We need a phone number or an email.'},
 {k:'a_email',t:'email',l:'Email',ac:'email'},
 {k:'a_city',t:'text',l:'City',ac:'address-level2'},
 {k:'a_for',t:'radio',l:'Who is this for?',o:['Me','A family member or friend','My business']},
 {k:'a_forname',t:'text',l:'Name of the person or business that needs help',w:function(){return any('a_for',['A family member or friend','My business']);}},
 {k:'a_contact',t:'radio',l:'Best way to reach you',o:['Phone','Text','Email']},
 {k:'a_vm',t:'radio',l:'Is it safe to leave a message or send you an email?',o:['Yes','No, please do not leave messages']},
 {k:'a_lang',t:'text',l:'Language you are most comfortable in',h:'Tell us if you would like an interpreter.'},
 {k:'a_meet',t:'radio',l:'How would you like to meet?',o:['Video','Phone','In person in Vancouver']},
 {k:'a_fund',t:'radio',l:'How do you expect to pay for legal help?',o:['Paying privately','Legal Aid BC has approved me','I have applied to Legal Aid BC','Not sure yet']},
 {k:'a_bud',t:'text',l:'Is there a budget you would like us to keep in mind?',h:'Optional. It helps us suggest the right scope.',w:function(){return any('a_fund',['Paying privately','Not sure yet']);}},
 {k:'a_ref',t:'text',l:'How did you hear about us?'}
]}};

/* ---------- dates ---------- */
function D(k){ var s=S.v[k]; if(!s) return null; var p=s.split('-'); var d=new Date(+p[0],+p[1]-1,+p[2]); return isNaN(d)?null:d; }
function addD(d,n){ var x=new Date(d); x.setDate(x.getDate()+n); return x; }
function addM(d,n){ var x=new Date(d), day=x.getDate(); x.setDate(1); x.setMonth(x.getMonth()+n); var last=new Date(x.getFullYear(),x.getMonth()+1,0).getDate(); x.setDate(Math.min(day,last)); return x; }
function addB(d,n){ var x=new Date(d); while(n>0){ x.setDate(x.getDate()+1); if(x.getDay()%6) n--; } return x; }
function fmt(d){ return d.toLocaleDateString('en-CA',{year:'numeric',month:'short',day:'numeric'}); }
function today(){ var t=new Date(); t.setHours(0,0,0,0); return t; }
function days(d){ return Math.round((d-today())/864e5); }
function limits(){
 var o=[]; function add(d,l){ if(d) o.push({d:d,l:l}); }
 var on=function(a){return S.areas.indexOf(a)>-1;}, vis=visible, x;
 if(D('t_courtdate')&&vis('t_courtdate')) add(D('t_courtdate'),'Court or hearing date');
 if(on('family')){
  if(any('fam_rel',['Lived together 2 years or more','Lived together less than 2 years'])&&(x=D('fam_sep'))) add(addM(x,24),'Property or spousal support claim, unmarried spouses: 2 years from separation (FLA s. 198)');
  if(vis('fam_div')&&(x=D('fam_div'))) add(addM(x,24),'Property or spousal support claim, married spouses: 2 years from divorce (FLA s. 198)');
 }
 if(on('immigration')){
  if(vis('imm_decdate')&&(x=D('imm_decdate'))){
   var b=S.v.imm_decby;
   if(b==='Refugee Protection Division (IRB)') add(addD(x,15),'RAD notice of appeal, or Federal Court if no RAD appeal: 15 days');
   else if(b==='IRCC or visa office, outside Canada') { add(addD(x,60),'Federal Court leave application, decision outside Canada: 60 days'); if(has('imm_issue','Sponsoring a spouse or family member')) add(addD(x,30),'IAD sponsorship appeal: 30 days'); }
   else { add(addD(x,15),'Federal Court leave application, decision in Canada: 15 days'); if(has('imm_issue','Sponsoring a spouse or family member')) add(addD(x,30),'IAD sponsorship appeal, if family class: 30 days'); }
  }
  if(vis('imm_exp')&&(x=D('imm_exp'))) { if(days(x)>=0) add(x,'Status expires: apply to extend before this date'); else add(addD(x,90),'Restoration of status: 90 days from loss'); }
  if(vis('imm_rem')&&D('imm_rem')) add(D('imm_rem'),'Date to leave Canada');
  if(vis('imm_first')&&has('imm_issue','Making a refugee claim')&&(x=D('imm_first'))&&x>new Date(2020,5,24)) add(addM(x,12),'Refugee claim one-year rule from first entry after June 24, 2020 (Bill C-12)');
 }
 if(on('wills')&&vis('wil_grantdate')&&(x=D('wil_grantdate'))){ add(addD(x,180),'Wills variation claim: 180 days from grant (WESA s. 61)'); add(addD(x,210),'Earliest usual distribution: 210 days from grant (WESA s. 155)'); }
 if(on('employment')){
  if(vis('emp_offerdate')&&D('emp_offerdate')) add(D('emp_offerdate'),'Severance offer expires');
  if(vis('emp_end')&&(x=D('emp_end'))){ if(any('emp_fed',['Yes','Not sure'])) add(addD(x,90),'Unjust dismissal complaint, if federally regulated: 90 days (CLC s. 240)'); if(!has('emp_fed','Yes')) add(addM(x,6),'Employment standards complaint: 6 months (ESA s. 74)'); add(addM(x,12),'Human rights complaint, if it applies: 1 year (HRC s. 22)'); add(addM(x,24),'Wrongful dismissal lawsuit: 2 years (Limitation Act s. 6)'); }
 }
 if(on('disability')){
  if(vis('dis_appeal')&&D('dis_appeal')) add(D('dis_appeal'),'Appeal date given in the decision letter');
  if(vis('dis_date')&&(x=D('dis_date'))){ if(has('dis_type','CPP disability')) add(addD(x,90),'CPP disability reconsideration or tribunal appeal: 90 days'); if(has('dis_type','BC Persons with Disabilities (PWD)')) add(addB(x,20),'PWD reconsideration or appeal: 20 business days, holidays ignored, so check'); if(any('dis_type',['Long-term disability insurance','Short-term disability insurance'])) add(addM(x,24),'Lawsuit against insurer: generally 2 years, check policy (Insurance Act s. 104)'); }
 }
 if(on('injury')&&(x=D('inj_date'))){ if(any('inj_city',['Yes','Not sure'])) add(addM(x,2),'Written notice to municipality: 2 months (LGA s. 736; Vancouver Charter s. 294)'), add(addM(x,6),'Lawsuit against municipality, for some claims: 6 months (LGA s. 735; Vancouver Charter s. 294)'); add(addM(x,24),(any('inj_type',['Car crash','Hit as a pedestrian or cyclist'])?'Injury lawsuit, if one is allowed: 2 years (Limitation Act s. 6)':'Injury lawsuit: 2 years (Limitation Act s. 6)')+(has('inj_minor','Yes')?' — minor, time may be postponed':'')); }
 if(on('negligence')&&(x=D('neg_date'))){ if(any('neg_city',['Yes','Not sure'])) add(addM(x,2),'Written notice to municipality: 2 months (LGA s. 736; Vancouver Charter s. 294)'), add(addM(x,6),'Lawsuit against municipality, for some claims: 6 months (LGA s. 735; Vancouver Charter s. 294)'); add(addM(D('neg_found')||x,24),'Negligence lawsuit: 2 years from discovery (Limitation Act s. 6)'); }
 if(on('realestate')){ if(vis('re_acc')&&(x=D('re_acc'))&&has('re_type','Buying')) { if(has('re_prop','Presale')) add(addD(x,7),'Presale right to cancel: 7 days (REDMA s. 21)'); else add(addB(x,3),'Buyer rescission period: 3 business days, holidays ignored, so check (PLA s. 42)'); } if(vis('re_subj')&&D('re_subj')) add(D('re_subj'),'Subject removal'); if(vis('re_close')&&D('re_close')) add(D('re_close'),'Completion date'); }
 return o.sort(function(a,b){return a.d-b.d;});
}
function urgent(){
 var u=[]; if(S.areas.indexOf('immigration')>-1&&has('imm_issue','Someone is detained')) u.push('Someone is detained');
 if(S.areas.indexOf('family')>-1&&(has('fam_safe','Yes')||has('fam_issue','Protection order or safety'))) u.push('Safety concern');
 limits().forEach(function(x){ var n=days(x.d), t=x.l.split(':')[0].split(' (')[0]; if(/^Earliest/.test(t)||n>60) return; u.push(t+(n<0?' (MAY HAVE PASSED, '+fmt(x.d)+')':n===0?' (TODAY)':' ('+n+(n===1?' day':' days')+' left)')); });
 return u;
}

/* ---------- structure ---------- */
function steps(){ return ['area'].concat(S.areas,['timing','people','about','review']); }
function def(id){ return A[id]||COMMON[id]; }
function field(k){ var r=null; [A,COMMON].forEach(function(G){ Object.keys(G).forEach(function(a){ G[a].f.forEach(function(f){ if(f.k===k) r=f; }); }); }); return r; }
function visible(k){ var f=field(k); return !f.w||!!f.w(); }
function el(t,a,c){ var e=document.createElement(t); if(a) Object.keys(a).forEach(function(k){ if(k==='text') e.textContent=T(a[k]); else if(k==='raw') e.textContent=a[k]; else if(k==='aria-label') e.setAttribute(k,T(a[k])); else if(k.slice(0,2)==='on') e.addEventListener(k.slice(2),a[k]); else if(a[k]!==null&&a[k]!==undefined&&a[k]!==false) e.setAttribute(k,a[k]===true?'':a[k]); }); (c||[]).forEach(function(x){ if(x) e.appendChild(x); }); return e; }

/* ---------- summary ---------- */
function val(f){ var v=S.v[f.k]; if(v===undefined||v===''||(Array.isArray(v)&&!v.length)) return ''; if(f.t==='date'){ return fmt(D(f.k)); } return Array.isArray(v)?v.join('; '):String(v).trim(); }
function summary(){
 var L=[], u=urgent(), lim=limits(); function sec(t){ L.push('',t.toUpperCase()); }
 L.push('LUMEN LAW INTAKE','Completed '+fmt(new Date())+(FA?', on the Farsi form. Typed answers may be in Farsi.':''));
 sec('At a glance');
 L.push('Name: '+(S.v.a_name||''),'Area: '+S.areas.map(function(a){return A[a].name;}).join(', '));
 L.push('Time-sensitive: '+(u.length?u.join('; '):'Nothing flagged from the answers'));
 L.push('Conflict check: '+[S.v.p_other,S.v.p_theirlaw?'their lawyer: '+S.v.p_theirlaw:'',S.v.a_former?'client also known as: '+S.v.a_former:'',visible('a_forname')&&S.v.a_forname?'on behalf of: '+S.v.a_forname:''].filter(Boolean).join('; '));
 L.push('Funding: '+(S.v.a_fund||'not stated')+(visible('a_bud')&&S.v.a_bud?' (budget: '+S.v.a_bud+')':''));
 L.push('Scope wanted: '+((S.v.t_help||[]).join('; ')||'not stated'));
 L.push('Paperwork: '+(S.v.t_docs||'not stated'));
 if(has('a_vm','No, please do not leave messages')) L.push('CONTACT CAUTION: do not leave messages or send email without checking first');
 if(lim.length){ sec('Dates for the lawyer to verify'); L.push('Worked out automatically from the answers. Not legal advice. Do not rely on them.'); lim.forEach(function(x){ L.push('- '+fmt(x.d)+': '+x.l); }); }
 steps().slice(1,-1).forEach(function(id){ var d=def(id), rows=d.f.filter(function(f){return (!f.w||f.w())&&val(f);}); if(!rows.length) return; sec(d.name); rows.forEach(function(f){ L.push(f.l+(/[?.]$/.test(f.l)?' ':': ')+val(f)); }); });
 return L.join('\n').replace(/\n{3,}/g,'\n\n');
}

/* Farsi visitors check their answers in Farsi; the English summary is shown below it */
function answers(){
 var secs=[]; steps().slice(1,-1).forEach(function(id){ var d=def(id), rows=d.f.filter(function(f){return (!f.w||f.w())&&val(f);}); if(!rows.length) return;
  secs.push(el('h3',{text:d.name})); secs.push(el('dl',{},rows.reduce(function(o,f){ var v=S.v[f.k]; o.push(el('dt',{text:f.l})); o.push(el('dd',{dir:'auto',raw:f.o?(Array.isArray(v)?v:[v]).map(T).join('، '):f.t==='date'?v:val(f)})); return o; },[]))); });
 return el('div',{'class':'ansfa'},secs);
}

/* ---------- render ---------- */
var wraps=[];
function set(k,v){ S.v[k]=v; refresh(); }
function refresh(){ wraps.forEach(function(x){ x.el.hidden=!!(x.f.w&&!x.f.w()); if(x.f.note){ var n=x.f.note(); x.note.textContent=T(n); x.note.hidden=!n; } }); }
function control(f){
 var id='f_'+f.k, body, group=f.t==='radio'||f.t==='check';
 var ht=FA&&f.t==='date'?(f.h?T(f.h)+' ':'')+'تاریخ را به میلادی وارد کنید.':f.h?T(f.h):'';
 if(FA&&f.k==='a_name') ht='لطفاً نام را به حروف انگلیسی، مانند مدارک شناسایی، بنویسید.';
 var hint=ht?el('p',{'class':'q-hint',id:id+'_h',raw:ht}):null, d=ht?id+'_h':null;
 var label=f.l;
 if(group){
  body=el('div',{'class':'opts'},f.o.map(function(o,i){
   var inp=el('input',{type:f.t==='radio'?'radio':'checkbox',name:id,id:id+i,value:o});
   inp.checked=has(f.k,o);
   inp.addEventListener('change',function(){ if(f.t==='radio') set(f.k,o); else { var c=(S.v[f.k]||[]).filter(function(y){return y!==o;}); if(inp.checked) c.push(o); c.sort(function(a,b){return f.o.indexOf(a)-f.o.indexOf(b);}); set(f.k,c); } clear(w); });
   return el('label',{'class':'opt','for':id+i},[inp,el('span',{text:o})]);
  }));
 } else if(f.t==='select'){
  body=el('select',{id:id,'aria-describedby':d,onchange:function(){ set(f.k,this.value); clear(w); }},[el('option',{value:'',text:'Choose one'})].concat(f.o.map(function(o){ return el('option',{value:o,text:o}); }))); body.value=S.v[f.k]||'';
 } else if(f.t==='area'){
  body=el('textarea',{id:id,rows:4,maxlength:1200,'aria-describedby':d,oninput:function(){ set(f.k,digits(this.value)); clear(w); }}); body.value=S.v[f.k]||'';
 } else {
  body=el('input',{id:id,type:f.t,autocomplete:f.ac||'off','aria-describedby':d,min:f.t==='number'?'0':null,max:f.t==='date'?'2099-12-31':null,oninput:function(){ set(f.k,digits(this.value)); clear(w); }}); body.value=S.v[f.k]||'';
 }
 var err=el('p',{'class':'q-err',role:'alert',hidden:true}), note=el('p',{'class':'q-note',role:'status',hidden:true});
 var kids=group?[el('legend',{text:label}),hint,body,note,err]:[el('label',{'for':id,'class':'q-label',text:label}),hint,body,note,err];
 var w=el(group?'fieldset':'div',{'class':'q q-'+f.t,'data-k':f.k},kids); wraps.push({el:w,f:f,note:note}); return w;
}
function clear(w){ var e=w.querySelector('.q-err'); e.hidden=true; w.classList.remove('bad'); }
function digits(s){ return s.replace(/[\u06F0-\u06F9\u0660-\u0669]/g,function(c){ return String.fromCharCode(48+(c.charCodeAt(0)&15)); }); }
function fail(k,msg){ var w=root.querySelector('[data-k="'+k+'"]'); if(!w) return; var e=w.querySelector('.q-err'); e.textContent=T(msg); e.hidden=false; w.classList.add('bad'); return w; }
function check(id){
 var first=null, d=def(id); if(!d) return true;
 d.f.forEach(function(f){ if(f.req&&(!f.w||f.w())&&!val(f)){ var w=fail(f.k,f.t==='check'?'Choose at least one.':f.t==='radio'?'Choose one.':'Fill this in to continue.'); first=first||w; } });
 if(id==='about'){ if(!val(field('a_phone'))&&!val(field('a_email'))){ var w=fail('a_phone','Add a phone number or an email so we can reach you.'); first=first||w; } else if(S.v.a_email&&!/^\S+@\S+\.\S+$/.test(S.v.a_email)){ var w2=fail('a_email','Check the email address. It should look like name@example.com.'); first=first||w2; } }
 if(first){ first.scrollIntoView({block:'center'}); var i=first.querySelector('input,select,textarea'); if(i) i.focus({preventScroll:true}); return false; }
 return true;
}
function go(n){ step=Math.max(0,Math.min(n,steps().length-1)); render(); root.scrollIntoView({block:'start'}); var h=root.querySelector('h2'); if(h) h.focus({preventScroll:true}); }
function progress(){
 var s=steps(), t=S.areas.length?s.length:6;
 return el('div',{'class':'prog'},[el('p',{raw:TF('Step {a} of {b}',step+1,t)}),el('div',{'class':'bar',role:'progressbar','aria-label':'Progress','aria-valuemin':1,'aria-valuemax':t,'aria-valuenow':step+1},[el('span',{style:'width:'+Math.round((step+1)/t*100)+'%'})])]);
}
function nav(next,label){ return el('div',{'class':'q-nav'},[step?el('button',{type:'button','class':'btn btn-quiet',text:'Back',onclick:function(){go(step-1);}}):null,el('button',{type:'submit','class':'btn btn-ink',text:label||'Continue'})]); }
function form(kids,ok){ return el('form',{novalidate:true,onsubmit:function(e){ e.preventDefault(); ok(); }},kids); }
function render(){
 wraps=[]; root.textContent=''; var id=steps()[step]; root.appendChild(progress());
 if(id==='area'){
  var err=el('p',{'class':'q-err',role:'alert',hidden:true});
  var grid=el('div',{'class':'areas'},Object.keys(A).map(function(a){
   var c=el('input',{type:'checkbox',id:'ar_'+a}); c.checked=S.areas.indexOf(a)>-1;
   c.addEventListener('change',function(){ S.areas=Object.keys(A).filter(function(b){ return b===a?c.checked:S.areas.indexOf(b)>-1; }); err.hidden=true; });
   return el('label',{'class':'area-opt','for':'ar_'+a},[c,el('span',{'class':'an',text:A[a].name}),el('span',{'class':'ae',text:A[a].eg})]); }));
  var ok=el('input',{type:'checkbox',id:'consent'}); ok.checked=!!S.ok; ok.addEventListener('change',function(){ S.ok=ok.checked; cerr.hidden=true; });
  var cerr=el('p',{'class':'q-err',role:'alert',hidden:true,text:'Tick the box to continue.'});
  root.appendChild(form([el('fieldset',{'class':'q'},[el('legend',{},[el('h2',{tabindex:'-1',text:'What do you need help with?'})]),el('p',{'class':'q-hint',text:'Choose one or more. Many problems overlap, such as separation and immigration.'}),grid,err]),
   el('div',{'class':'consent'},[el('label',{'for':'consent'},[ok,el('span',{text:'I understand that this form does not make Lumen Law my lawyer, that no time limit is protected until we agree in writing, and that email is not completely secure.'})]),cerr]),nav()],function(){
   if(!S.areas.length){ err.textContent=T('Choose at least one. Pick “I’m not sure” if nothing fits.'); err.hidden=false; err.scrollIntoView({block:'center'}); return; }
   if(!S.ok){ cerr.hidden=false; ok.focus(); return; } go(1); }));
 } else if(id==='review') review();
 else { var d=def(id); root.appendChild(form([el('h2',{tabindex:'-1',text:d.name}),d.intro?el('p',{'class':'q-intro',text:d.intro}):null].concat(d.f.map(control),[nav(null,id==='about'?'Review my answers':'Continue')]),function(){ if(check(id)) go(step+1); })); refresh(); }
}
function review(){
 var text=summary(), u=urgent(), st=el('p',{'class':'q-status',role:'status'});
 var subj='Intake: '+S.areas.map(function(a){return a==='unsure'?'General':A[a].name;}).join(', ')+' - '+(S.v.a_name||'');
 function copy(done){ var ta=pre; function sel(){ if(eng) eng.open=true; var r=document.createRange(); r.selectNodeContents(ta); var s=getSelection(); s.removeAllRanges(); s.addRange(r); st.textContent=T('Your answers are selected. Copy them with your keyboard or the menu.'); }
  try{ navigator.clipboard.writeText(text).then(done,sel); }catch(e){ sel(); } }
 function byEmail(){
  var full='mailto:'+EMAIL+'?subject='+encodeURIComponent(subj)+'&body='+encodeURIComponent(text);
  var short='mailto:'+EMAIL+'?subject='+encodeURIComponent(subj)+'&body='+encodeURIComponent('[Paste your answers here. They have been copied for you.]\n');
  var long=full.length>7500;
  copy(function(){ st.textContent=T(long?'Your answers are long, so we copied them. Paste them into the email, then press send.':'Your email app should open now. Press send there.')+' '+TF('If nothing opens, paste your copied answers into an email to {a}.',EMAIL); });
  location.href=long?short:full; }
 var trap=el('input',{type:'text',name:'website',tabindex:'-1',autocomplete:'off','aria-hidden':'true','class':'hp'});
 var mail=el('button',{type:'button','class':'btn btn-quiet',text:'Email my answers instead',hidden:true,onclick:byEmail});
 var emailBtn=DIRECT?null:el('button',{type:'button','class':'btn btn-gold',text:'Email my answers',onclick:byEmail});
 var sendBtn=el('button',{type:'button','class':'btn btn-gold',text:'Send my answers',onclick:function(){
  sendBtn.disabled=true; sendBtn.textContent=T('Sending'); st.textContent='';
  var ctl=window.AbortController?new AbortController():null, tm=setTimeout(function(){ if(ctl) ctl.abort(); },25000);
  var name=S.v.a_name||'', email=S.v.a_email||'';
  fetch(ENDPOINT,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},signal:ctl?ctl.signal:undefined,body:JSON.stringify({summary:text,name:name,email:email,canEmail:!has('a_vm','No, please do not leave messages'),areas:S.areas.map(function(a){return a==='unsure'?'General':A[a].name;}).join(', '),urgent:u.length>0,website:trap.value})})
  .then(function(r){ return r.json(); }).then(function(r){ clearTimeout(tm); if(!r||!r.ok) throw new Error('refused'); sent(u.length>0); })
  .catch(function(){ clearTimeout(tm); sendBtn.disabled=false; sendBtn.textContent=T('Try again'); mail.hidden=false; st.textContent=TF('Your answers may not have reached us. Try again, email them instead, or call {a}.',PHONE); });
 }});
 var pre=el('pre',{'class':'sum',id:'sum',tabindex:'0','aria-label':'Your answers',raw:text});
 var eng=FA?el('details',{'class':'eng'},[el('summary',{text:'See the English summary we receive'}),pre]):null;
 root.appendChild(el('div',{'class':'rev'},[
  el('h2',{tabindex:'-1',text:'Review and send'}),
  u.length?el('div',{'class':'alert',role:'note'},[el('p',{},[el('strong',{text:'Your matter may be time-sensitive.'})]),el('p',{raw:TF('Please send this now and also call {a}. A form or an email does not stop a deadline. If a date has already passed, still call, because exceptions sometimes apply.',PHONE)})]):null,
  el('p',{'class':'q-intro',text:DIRECT?'Nothing has been sent yet. Check your answers, then send them to us. We will check for conflicts and get back to you about next steps and cost.':'Nothing has been sent yet. “Email my answers” opens your email app with everything filled in, and you press send there. We will check for conflicts and get back to you about next steps and cost.'}),
  el('div',{'class':'q-nav rev-act'},[
   DIRECT?sendBtn:emailBtn,
   el('button',{type:'button','class':'btn btn-quiet',text:'Copy my answers',onclick:function(){ copy(function(){ st.textContent=TF('Copied. Paste into an email to {a}.',EMAIL); }); }}),
   el('button',{type:'button','class':'btn btn-quiet',text:'Print or save as PDF',onclick:function(){ window.print(); }})]),
  trap,st,mail,FA?answers():pre,eng,
  el('div',{'class':'q-nav'},[el('button',{type:'button','class':'btn btn-quiet',text:'Back',onclick:function(){go(step-1);}}),el('button',{type:'button','class':'btn btn-quiet',text:'Erase my answers',onclick:function(){ S={areas:[],v:{}}; go(0); }})])
 ]));
}
function sent(urgentNow){
 S={areas:[],v:{}}; step=0; root.textContent='';
 root.appendChild(el('div',{'class':'rev'},[
  el('h2',{tabindex:'-1',text:'Your answers have been sent'}),
  el('p',{'class':'q-intro',text:'Thank you. We will check for conflicts first, then contact you about next steps and cost. We are not acting for you until we both agree in writing.'}),
  urgentNow?el('div',{'class':'alert',role:'note'},[el('p',{},[el('strong',{raw:TF('Your matter may be time-sensitive. Please also call {a} today.',PHONE)})]),el('p',{text:'Sending this form does not stop a deadline.'})]):null,
  el('p',{'class':'q-intro',text:'Your answers have been cleared from this page.'}),
  el('div',{'class':'q-nav'},[el('a',{'class':'btn btn-ink',href:'tel:+16047805565',raw:TF('Call {a}',PHONE)}),el('a',{'class':'btn btn-quiet',href:FA?'/fa/questions/':'/questions/',text:'Read common questions'})])
 ]));
 root.scrollIntoView({block:'start'}); root.querySelector('h2').focus({preventScroll:true});
}
var q=(/[?&]area=([a-z]+)/.exec(location.search)||[])[1]; if(q&&A[q]) S.areas=[q];
render();
/* Quick exit: replaces the page so Back does not return here */
var ex=document.getElementById('quick-exit'); if(ex) ex.addEventListener('click',function(){ S={areas:[],v:{}}; root.textContent=''; window.open('https://weather.gc.ca/','_blank','noopener'); location.replace('https://www.google.ca/'); });
})();
