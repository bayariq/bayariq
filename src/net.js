/* ---------- الاتصال: Firebase (حقيقي) أو ذاكرة محلية للاختبار ---------- */
const CFG={apiKey:"AIzaSyDaWTIdD9MQsnuttStVq2lhaVFqhi3kNpk",authDomain:"bayariq-586ef.firebaseapp.com",projectId:"bayariq-586ef",storageBucket:"bayariq-586ef.firebasestorage.app",messagingSenderId:"457378664986",appId:"1:457378664986:web:865f31fcb8dbbc87e5b7a3"};
const clean=o=>JSON.parse(JSON.stringify(o));
const hexName=s=>Array.from(new TextEncoder().encode(s.trim().toLowerCase())).map(b=>b.toString(16).padStart(2,'0')).join('');
/* الدخول بالاسم والرقم السري: فايربيس يبي إيميل، فنصنع له عنوان وهمي من بصمة الاسم. g يزيد إذا عطاه الأداري رقم جديد */
const pinMail=async(nm,g)=>{const b=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(nm.trim().toLowerCase()+(g?'#'+g:''))));return Array.from(b.slice(0,16)).map(x=>x.toString(16).padStart(2,'0')).join('')+'@bayariq.invalid'};
const nid=()=>Math.floor(Date.now()%1e9)*1000+Math.floor(Math.random()*1000);
const safe=o=>typeof o==='string'?o.replace(/[<>"'`&]/g,''):Array.isArray(o)?o.map(safe):o&&typeof o==='object'?Object.fromEntries(Object.entries(o).map(([k,v])=>[safe(k),safe(v)])):o;
function makeReal(){
 firebase.initializeApp(CFG);const auth=firebase.auth(),fs=firebase.firestore();
 const ref=p=>{const i=p.indexOf('/');return fs.collection(p.slice(0,i)).doc(p.slice(i+1))};
 return{
  async get(p){const s=await ref(p).get();return s.exists?safe(s.data()):null},
  async set(p,d){await ref(p).set(clean(d))},
  async del(p){await ref(p).delete()},
  async txn(fn){return fs.runTransaction(async t=>{const tx={async get(p){const s=await t.get(ref(p));return s.exists?safe(s.data()):null},set(p,d){t.set(ref(p),clean(d))}};return fn(tx)})},
  listen(coll,w,cb){let q=fs.collection(coll);if(w)q=q.where(w[0],w[1],w[2]);return q.onSnapshot(s=>cb(s.docs.map(d=>safe(d.data()))))},
  listenDoc(p,cb){return ref(p).onSnapshot(s=>cb(s.exists?safe(s.data()):null))},
  google(){const pv=new firebase.auth.GoogleAuthProvider();pv.setCustomParameters({prompt:'select_account'});return auth.signInWithPopup(pv).then(r=>r.user)},
  async pinIn(nm,pin,g){return(await auth.signInWithEmailAndPassword(await pinMail(nm,g),pin)).user},
  async pinNew(nm,pin,g){const u=(await auth.createUserWithEmailAndPassword(await pinMail(nm,g),pin)).user;await u.updateProfile({displayName:nm}).catch(()=>{});return u},
  /* الأداري يفتح حساب جديد للاعب من غير ما يطلع من حسابه */
  async pinFor(nm,pin,g){const a=(firebase.apps.find(x=>x.name==='np')||firebase.initializeApp(CFG,'np')).auth();await a.setPersistence('none');const u=(await a.createUserWithEmailAndPassword(await pinMail(nm,g),pin)).user,id=u.uid;await u.updateProfile({displayName:nm}).catch(()=>{});await a.signOut();return id},
  async dropMe(){const u=auth.currentUser;if(u)await u.delete()},
  signOut:()=>auth.signOut(),
  onAuth(cb){auth.onAuthStateChanged(u=>cb(u?{uid:u.uid,google:(u.providerData||[]).some(p=>p.providerId==='google.com'),pin:(u.providerData||[]).some(p=>p.providerId==='password'),name:u.displayName||''}:null))}}}
function makeMock(){
 const S=window.__MS__=window.__MS__||{docs:{},users:{},subs:[],cur:null,authCb:null};
 const fire=()=>S.subs.forEach(s=>s.run());
 const inColl=(k,c)=>k.startsWith(c+'/');
 const q=(c,w)=>Object.entries(S.docs).filter(([k,v])=>inColl(k,c)&&(!w||(w[1]==='=='?v[w[0]]===w[2]:w[1]==='array-contains'?(v[w[0]]||[]).includes(w[2]):false))).map(([k,v])=>clean(v));
 return{
  async get(p){return S.docs[p]?clean(S.docs[p]):null},
  async set(p,d){S.docs[p]=clean(d);fire()},
  async del(p){delete S.docs[p];fire()},
  async txn(fn){const w={};const tx={async get(p){return S.docs[p]?clean(S.docs[p]):null},set(p,d){w[p]=clean(d)}};const r=await fn(tx);Object.assign(S.docs,w);fire();return r},
  listen(coll,w,cb){let last='';const s={run(){const r=q(coll,w),j=JSON.stringify(r);if(j!==last){last=j;cb(r)}}};S.subs.push(s);s.run();return()=>S.subs.splice(S.subs.indexOf(s),1)},
  listenDoc(p,cb){let last='';const s={run(){const r=S.docs[p]?clean(S.docs[p]):null,j=JSON.stringify(r);if(j!==last){last=j;cb(r)}}};S.subs.push(s);s.run();return()=>S.subs.splice(S.subs.indexOf(s),1)},
  async google(id){const uid='U'+(id||0);S.cur=uid;S.authCb&&S.authCb({uid,google:true});return{uid}},
  async pinIn(nm,pin,g){const u=S.users[await pinMail(nm,g)];if(!u||u.pin!==pin)throw{code:'auth/invalid-credential'};S.cur=u.uid;S.authCb&&S.authCb({uid:u.uid,pin:true,name:u.name});return u},
  async pinFor(nm,pin,g){const k=await pinMail(nm,g);if(S.users[k])throw{code:'auth/email-already-in-use'};const uid='P'+nid();S.users[k]={uid,pin,name:nm};return uid},
  async pinNew(nm,pin,g){const uid=await this.pinFor(nm,pin,g);S.cur=uid;S.authCb&&S.authCb({uid,pin:true,name:nm});return{uid}},
  async dropMe(){for(const k in S.users)if(S.users[k].uid===S.cur)delete S.users[k]},
  async signOut(){S.authCb&&S.authCb(null)},
  onAuth(cb){S.authCb=cb;cb(null)}}}
const DB=location.search.includes('mock')?makeMock():makeReal();
