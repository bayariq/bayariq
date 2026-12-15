/* ---------- الاتصال: Firebase (حقيقي) أو ذاكرة محلية للاختبار ---------- */
const CFG={apiKey:"AIzaSyDaWTIdD9MQsnuttStVq2lhaVFqhi3kNpk",authDomain:"bayariq-586ef.firebaseapp.com",projectId:"bayariq-586ef",storageBucket:"bayariq-586ef.firebasestorage.app",messagingSenderId:"457378664986",appId:"1:457378664986:web:865f31fcb8dbbc87e5b7a3"};
const clean=o=>JSON.parse(JSON.stringify(o));
const hexName=s=>Array.from(new TextEncoder().encode(s.trim().toLowerCase())).map(b=>b.toString(16).padStart(2,'0')).join('');
const unhex=h=>new TextDecoder().decode(new Uint8Array(h.match(/../g).map(x=>parseInt(x,16))));
const mailOf=n=>'u'+hexName(n)+'@bayariq.game';
const nameOfMail=m=>unhex(m.split('@')[0].slice(1));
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
  signUp:(e,pw)=>auth.createUserWithEmailAndPassword(e,pw).then(r=>r.user),
  signIn:(e,pw)=>auth.signInWithEmailAndPassword(e,pw).then(r=>r.user),
  signOut:()=>auth.signOut(),
  onAuth(cb){auth.onAuthStateChanged(u=>cb(u?{uid:u.uid,email:u.email}:null))}}}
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
  async signUp(e,pw){if(S.users[e])throw{code:'auth/email-already-in-use'};if(pw.length<6)throw{code:'auth/weak-password'};S.users[e]={pw,uid:'U'+Object.keys(S.users).length};S.cur=S.users[e].uid;S.authCb&&S.authCb({uid:S.users[e].uid,email:e});return{uid:S.users[e].uid,email:e}},
  async signIn(e,pw){const u=S.users[e];if(!u||u.pw!==pw)throw{code:'auth/invalid-credential'};S.authCb&&S.authCb({uid:u.uid,email:e});return{uid:u.uid,email:e}},
  async signOut(){S.authCb&&S.authCb(null)},
  onAuth(cb){S.authCb=cb;cb(null)}}}
const DB=location.search.includes('mock')?makeMock():makeReal();
