import React,{useState,useEffect} from 'react';
import {View,Text,TouchableOpacity,ScrollView,TextInput,Modal,StyleSheet,Alert,StatusBar} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

const MENU=[['plan','মাসিক পরিকল্পনা গ্রহণ করুন'],['daily','ডেইলি টার্গেট পূরণ করুন'],['month','মাসের রিপোর্ট'],['avg','রানিং মাসের গড়'],['plans','গ্রহণ করা পরিকল্পনা সমূহ'],['all','সকল রিপোর্ট সমূহ'],['allavg','সকল রিপোর্টের গড় সমূহ'],['tq','তাফহিমুল কুরআন'],['hadith','হাদিস সমূহ'],['lit','ইসলামি সাহিত্য সমূহ'],['note','ব্যক্তিগত নোট'],['dev','Developer অপশন']];
const PR=['ফজর','যোহর','আসর','মাগরিব','এশা'];
const P=[['quran','কুরআন (আয়াত)'],['hadith','হাদিস (সংখ্যা)'],['lit','সাহিত্য (পৃষ্ঠা)'],['paper','পাঠ্যপুস্তক (মিনিট)'],['contact','যোগাযোগ (সংখ্যা)'],['call','আহবানমূলক কাজ (মিনিট)'],['org','সাংগঠনিক কাজ (মিনিট)']];
const LB=[['quran','কুরআন (আয়াত)'],['hadith','হাদিস'],['j','জামায়াতে নামাজ'],['a','একাকী নামাজ'],['q','কাজা নামাজ'],['lit','সাহিত্য (পৃষ্ঠা)'],['paper','পাঠ্যপুস্তক (মিনিট)'],['contact','যোগাযোগ'],['call','আহবানমূলক (মিনিট)'],['org','সাংগঠনিক (মিনিট)'],['news','পত্রিকা পাঠ (দিন)'],['exer','শরীর চর্চা (দিন)'],['self','আত্মসমালোচনা (দিন)']];
const pad=n=>String(n).padStart(2,'0');
const today=()=>{const d=new Date();return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`};
const ym=d=>d.slice(0,7);
const dim=d=>{const [y,m]=d.split('-').map(Number);return new Date(y,m,0).getDate()};
const num=v=>parseFloat(v)||0;
const get=async k=>{try{const v=await AsyncStorage.getItem(k);return v?JSON.parse(v):null}catch(e){return null}};
const set=(k,v)=>AsyncStorage.setItem(k,JSON.stringify(v));
const loadAll=async()=>{const ks=(await AsyncStorage.getAllKeys()).filter(k=>k.startsWith('rep:')).sort();const kv=await AsyncStorage.multiGet(ks);return kv.map(([k,v])=>({d:k.slice(4),...JSON.parse(v)}))};
const agg=L=>{const t={n:L.length,quran:0,hadith:0,j:0,a:0,q:0,lit:0,paper:0,contact:0,call:0,org:0,news:0,exer:0,self:0};
 L.forEach(r=>{t.quran+=num(r.quran);t.hadith+=num(r.hadith);(r.pr||[]).forEach(p=>{t.j+=p[0]?1:0;t.a+=p[1]?1:0;t.q+=p[2]?1:0});t.lit+=num(r.lit);t.paper+=num(r.paper);t.contact+=num(r.contact);t.call+=num(r.call);t.org+=num(r.org);t.news+=r.news?1:0;t.exer+=r.exer?1:0;t.self+=r.self?1:0});return t};
const rows=(t,avg)=>LB.map(([k,l])=>[l,avg?(t.n?(t[k]/t.n).toFixed(1):'0'):String(t[k])]);
const toPdf=async(title,body)=>{const {uri}=await Print.printToFileAsync({html:`<html><body style="font-family:sans-serif"><h2>${title}</h2>${body}</body></html>`});await Sharing.shareAsync(uri)};
const tbl=r=>'<table border="1" cellpadding="6" style="border-collapse:collapse;width:100%">'+r.map(x=>`<tr><td>${x[0]}</td><td>${x[1]}</td></tr>`).join('')+'</table>';

const Chk=({on,onPress,label})=><TouchableOpacity onPress={onPress} style={{flexDirection:'row',alignItems:'center',marginRight:12,marginVertical:4}}><Text style={{fontSize:24}}>{on?'☑':'☐'}</Text><Text> {label}</Text></TouchableOpacity>;
const In=({label,value,onChange,kb})=><View style={{marginBottom:10}}><Text style={s.lbl}>{label}</Text><TextInput style={s.inp} value={String(value??'')} onChangeText={onChange} keyboardType={kb?'numeric':'default'}/></View>;
const Btn=({t,onPress})=><TouchableOpacity style={s.btn} onPress={onPress}><Text style={{color:'#fff',fontSize:16}}>{t}</Text></TouchableOpacity>;

function Home({go}){const d=today();const [p,setP]=useState(undefined);useEffect(()=>{get('plan:'+ym(d)).then(setP)},[]);
 return <View><Text style={s.h}>{d}</Text>
 {p===null&&<View style={s.card}><Text>এই মাসে {dim(d)} দিনের পরিকল্পনা রাখুন</Text><Btn t="পরিকল্পনা নিন" onPress={()=>go('plan')}/></View>}
 {p&&<View style={s.card}><Text>আজকের টার্গেট পূরণ করুন</Text><Btn t="ডেইলি টার্গেট" onPress={()=>go('daily')}/></View>}</View>}

function Plan(){const d=today(),m=ym(d);const [p,setP]=useState({});useEffect(()=>{get('plan:'+m).then(x=>x&&setP(x))},[]);
 return <View><Text style={s.h}>এই মাসে {dim(d)} দিনের পরিকল্পনা রাখুন ({m})</Text>
 {P.map(([k,l])=><In key={k} label={l} kb value={p[k]} onChange={v=>setP({...p,[k]:v})}/>)}
 <Btn t="পরিকল্পনা সংরক্ষণ" onPress={async()=>{await set('plan:'+m,p);Alert.alert('সংরক্ষিত হয়েছে')}}/></View>}

function Daily(){const d=today(),m=ym(d);const [r,setR]=useState(null);const [tg,setTg]=useState({quran:0,hadith:0});
 useEffect(()=>{(async()=>{const p=await get('plan:'+m);const all=(await loadAll()).filter(x=>ym(x.d)===m&&x.d<d);const left=dim(d)-Number(d.slice(8))+1;
  const t=k=>p?Math.max(0,Math.ceil((num(p[k])-all.reduce((a,x)=>a+num(x[k]),0))/left)):0;
  setTg({quran:t('quran'),hadith:t('hadith')});setR(await get('rep:'+d)||{pr:PR.map(()=>[0,0,0])})})()},[]);
 if(!r)return <Text>লোড হচ্ছে...</Text>;
 const up=(k,v)=>setR({...r,[k]:v});
 const tp=(i,j)=>{const n=r.pr.map(x=>[...x]);n[i][j]=n[i][j]?0:1;up('pr',n)};
 return <View><Text style={s.h}>{d}</Text>
 <View style={s.card}><Chk on={num(r.quran)>0} label={`কুরআন অধ্যয়ন: আজ ${tg.quran} আয়াত`} onPress={()=>up('quran',num(r.quran)>0?0:tg.quran)}/></View>
 <View style={s.card}><Chk on={num(r.hadith)>0} label={`হাদিস অধ্যয়ন: আজ ${tg.hadith} টি`} onPress={()=>up('hadith',num(r.hadith)>0?0:tg.hadith)}/></View>
 <View style={s.card}><Text style={s.lbl}>নামাজ</Text>{PR.map((n,i)=><View key={n}><Text>{n}</Text><View style={{flexDirection:'row',flexWrap:'wrap'}}>
  <Chk on={r.pr[i][0]} label="জামায়াতে" onPress={()=>tp(i,0)}/><Chk on={r.pr[i][1]} label="নিজে" onPress={()=>tp(i,1)}/><Chk on={r.pr[i][2]} label="কাজা" onPress={()=>tp(i,2)}/></View></View>)}</View>
 <In label="সাহিত্য অধ্যয়ন (পৃষ্ঠা)" kb value={r.lit} onChange={v=>up('lit',v)}/><In label="সাহিত্যের নাম" value={r.litName} onChange={v=>up('litName',v)}/>
 <In label="পাঠ্যপুস্তক অধ্যয়ন (মিনিট)" kb value={r.paper} onChange={v=>up('paper',v)}/>
 <In label="যোগাযোগ (সংখ্যা)" kb value={r.contact} onChange={v=>up('contact',v)}/><In label="কার কার সাথে" value={r.contactNames} onChange={v=>up('contactNames',v)}/>
 <In label="আহবানমূলক কাজ (মিনিট)" kb value={r.call} onChange={v=>up('call',v)}/><In label="অন্যান্য সাংগঠনিক কাজ (মিনিট)" kb value={r.org} onChange={v=>up('org',v)}/>
 <View style={s.card}><Chk on={r.news} label="পত্রিকা পাঠ (হ্যাঁ)" onPress={()=>up('news',r.news?0:1)}/><Chk on={r.exer} label="শরীর চর্চা (হ্যাঁ)" onPress={()=>up('exer',r.exer?0:1)}/><Chk on={r.self} label="আত্মসমালোচনা (হ্যাঁ)" onPress={()=>up('self',r.self?0:1)}/></View>
 <Btn t="সংরক্ষণ করুন" onPress={async()=>{await set('rep:'+d,r);Alert.alert('আজকের রিপোর্ট সংরক্ষিত')}}/></View>}

function Reports({mode}){const [L,setL]=useState(null);useEffect(()=>{loadAll().then(setL)},[]);
 if(!L)return <Text>লোড হচ্ছে...</Text>;
 const cur=ym(today()),avg=mode==='avg'||mode==='allavg';
 const months=mode==='month'||mode==='avg'?[cur]:[...new Set(L.map(r=>ym(r.d)))];
 const B=months.map(m=>({m,t:agg(L.filter(r=>ym(r.d)===m))}));
 return <View>{B.map(b=><View key={b.m} style={s.card}><Text style={s.h}>{b.m} ({b.t.n} দিনের রিপোর্ট)</Text>
  {rows(b.t,avg).map(x=><Text key={x[0]}>{x[0]}: {x[1]}</Text>)}</View>)}
 {!B.length&&<Text>কোনো রিপোর্ট নেই</Text>}
 <Btn t="PDF ডাউনলোড" onPress={()=>toPdf(avg?'গড় রিপোর্ট':'রিপোর্ট',B.map(b=>`<h3>${b.m} (${b.t.n} দিন)</h3>`+tbl(rows(b.t,avg))).join(''))}/></View>}

function Plans(){const [L,setL]=useState(null);useEffect(()=>{(async()=>{const ks=(await AsyncStorage.getAllKeys()).filter(k=>k.startsWith('plan:')).sort();setL((await AsyncStorage.multiGet(ks)).map(([k,v])=>[k.slice(5),JSON.parse(v)]))})()},[]);
 if(!L)return <Text>লোড হচ্ছে...</Text>;
 return <View>{L.map(([m,p])=><View key={m} style={s.card}><Text style={s.h}>{m}</Text>{P.map(([k,l])=><Text key={k}>{l}: {p[k]||0}</Text>)}
  <Btn t="PDF ডাউনলোড" onPress={()=>toPdf('মাসিক পরিকল্পনা '+m,tbl(P.map(([k,l])=>[l,p[k]||0])))}/></View>)}{!L.length&&<Text>কোনো পরিকল্পনা নেই</Text>}</View>}

function Note(){const [t,setT]=useState('');useEffect(()=>{get('note').then(x=>x&&setT(x))},[]);
 return <View><TextInput multiline style={[s.inp,{minHeight:300,textAlignVertical:'top'}]} value={t} onChangeText={v=>{setT(v);set('note',v)}} placeholder="আপনার নোট লিখুন..."/></View>}

export default function App(){const [scr,setScr]=useState('home');const [open,setOpen]=useState(false);const go=k=>{setScr(k);setOpen(false)};
 const V={home:<Home go={go}/>,plan:<Plan/>,daily:<Daily/>,month:<Reports mode="month"/>,avg:<Reports mode="avg"/>,all:<Reports mode="all"/>,allavg:<Reports mode="allavg"/>,plans:<Plans/>,note:<Note/>};
 return <View style={{flex:1,backgroundColor:'#f4f7f5',paddingTop:StatusBar.currentHeight||30}}>
 <View style={s.bar}><TouchableOpacity onPress={()=>setOpen(true)}><Text style={s.ham}>☰</Text></TouchableOpacity><Text style={s.title}>{(MENU.find(m=>m[0]===scr)||['','হোম'])[1]}</Text></View>
 <ScrollView contentContainerStyle={{padding:14,paddingBottom:60}} key={scr}>{V[scr]||<Text>এই ফিচার পরের ধাপে যুক্ত হবে।</Text>}</ScrollView>
 <Modal visible={open} transparent animationType="fade" onRequestClose={()=>setOpen(false)}><View style={{flex:1,flexDirection:'row'}}>
  <View style={s.drawer}><ScrollView><TouchableOpacity onPress={()=>go('home')}><Text style={s.item}>🏠 হোম</Text></TouchableOpacity>
  {MENU.map(([k,l])=><TouchableOpacity key={k} onPress={()=>go(k)}><Text style={s.item}>{l}</Text></TouchableOpacity>)}</ScrollView></View>
  <TouchableOpacity style={{flex:1,backgroundColor:'#0006'}} onPress={()=>setOpen(false)}/></View></Modal></View>}

const s=StyleSheet.create({bar:{flexDirection:'row',alignItems:'center',backgroundColor:'#1b6b4a',padding:14},ham:{fontSize:28,color:'#fff',marginRight:14},title:{color:'#fff',fontSize:18,fontWeight:'bold'},
 h:{fontSize:17,fontWeight:'bold',marginBottom:8},lbl:{fontWeight:'bold',marginBottom:4},inp:{borderWidth:1,borderColor:'#bbb',borderRadius:8,padding:10,backgroundColor:'#fff'},
 card:{backgroundColor:'#fff',borderRadius:10,padding:12,marginBottom:12},btn:{backgroundColor:'#1b6b4a',padding:14,borderRadius:8,alignItems:'center',marginTop:8},
 drawer:{width:'75%',backgroundColor:'#fff',paddingTop:50},item:{padding:16,fontSize:16,borderBottomWidth:1,borderColor:'#eee'}});
