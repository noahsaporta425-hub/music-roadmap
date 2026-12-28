import{initializeApp}from'firebase/app';
import{getAuth,onAuthStateChanged,signInWithPopup,GoogleAuthProvider,createUserWithEmailAndPassword,signInWithEmailAndPassword,sendPasswordResetEmail,signOut,deleteUser}from'firebase/auth';
import{getFirestore,doc,getDoc,setDoc,deleteDoc,getDocs,collection}from'firebase/firestore/lite';
/* Accounts: one private document per person. The rules in firestore.rules decide who can read what. */
export function connect(cfg){const app=initializeApp(cfg),au=getAuth(app),db=getFirestore(app),d=(...p)=>doc(db,...p),get=async(...p)=>{const s=await getDoc(d(...p));return s.exists()?s.data():null};
return{
 onUser:f=>onAuthStateChanged(au,u=>f(u?{uid:u.uid,email:u.email||'',name:u.displayName||''}:null)),
 google:()=>signInWithPopup(au,new GoogleAuthProvider()),
 join:(e,p)=>createUserWithEmailAndPassword(au,e,p),
 enter:(e,p)=>signInWithEmailAndPassword(au,e,p),
 reset:e=>sendPasswordResetEmail(au,e),
 out:()=>signOut(au),
 load:u=>get('users',u),
 save:(u,s,at)=>setDoc(d('users',u),{s,at}),
 img:(u,k)=>get('users',u,'img',k),
 setImg:(u,k,o)=>setDoc(d('users',u,'img',k),o),
 sug:u=>get('sug',u),
 setSug:(u,items)=>setDoc(d('sug',u),{items}),
 allSug:async()=>Object.fromEntries((await getDocs(collection(db,'sug'))).docs.map(x=>[x.id,x.data()])),
 setPub:s=>setDoc(d('pub','roadmap'),{s}),
 /* only the owner's email may read this address, so being allowed to look is the answer */
 boss:()=>getDoc(d('admin','me')).then(()=>true,()=>false),
 /* the account goes last: if Google wants a fresh sign-in first, nothing has been lost yet */
 async remove(u){const t=au.currentUser;if(Date.now()-Date.parse(t.metadata.lastSignInTime)>240000)throw{code:'auth/requires-recent-login'};for(const p of[['users',u,'img','pf'],['users',u,'img','bn'],['sug',u],['users',u]])await deleteDoc(d(...p));await deleteUser(t)}
}}
