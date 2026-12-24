'use strict';
// 每張唱片對應的 CAVEDUCK 角色卡連結。
// 平常讀安谷屋那份試算表（上架、卡名、連結），改試算表這裡會跟著變。
// 「上架」沒勾的卡不顯示按鈕。讀不到試算表時，用下面這份備份。
const cardSheet='https://docs.google.com/spreadsheets/d/e/2PACX-1vTzhg8zmTb06tJ3RzMnSZ3a-fRKUF_ijFfGYWxs-95QBPNdYFtystnowLxLuuY-d6FC0Vec8pDiGp-T/pub?gid=0&single=true&output=csv';
const cardBackup={
 "貓大人，請上班": "53275480-487b-4f49-bb86-531057b89efc",
 "南街殷賑：1930偽人": "4cc4cf20-9ad3-4511-a764-5e5df912fb48",
 "梅花江湖易數算命師——狛胡": "fccf60b6-32d2-437f-a6bc-ac7aa5985777",
 "〈廟後〉": "c9f84106-f1fc-4e0f-8391-3759d5debb24",
 "黑白之吻：白兵與黑王的玫瑰戰爭": "bcfd0e87-1f6d-4049-90cc-609b461ec062",
 "潘": "679d53b2-b726-446b-afae-b118a07e808c",
 "牧神的地窖": "df928ef7-5e01-4393-9ac4-213eecc3052b",
 "UN/VEIL：白鎮 41 號": "cbf12788-8ee4-43ec-bb77-cae8caae9987",
 "卡斯托": "02009435-8465-4689-85ae-e9216bf845c3",
 "哈瓦那": "33fddca0-c08d-40f2-8500-d7e74456d71e",
 "諾斯托斯": "0b382a3c-9711-4448-be4a-d7e0d0ca0ea5",
 "羅赫": "35aa8134-382a-47e6-a725-6c0ad540927d",
 "南洋一": "cc8a316c-007e-4c07-a93e-c2e5581789dc",
 "放學後根本沒有鬼": "1fe07d26-e596-4601-8313-7b38097ad1e3",
 "相馬大輔": "97199d6f-cfc1-4548-80a2-9d747ba12ebb",
 "卡齊米日": "a3080cad-867c-4e66-af1c-3c824306a345",
 "《師父!這兩個鬼驅不動!》": "c9ec6c00-d4ad-46af-986d-1cc7b433e8d1",
 "元老院肥皂案": "7d4eed05-67f4-4fa4-ac4b-7430248fd6a5",
 "席多瑪": "4a769d54-6b86-482f-8b85-692a6160f455",
 "席多瑪EX": "fa73232f-89e0-4190-ae1f-ac835611e1e1",
 "凱文•許": "b2240538-b380-4ae3-b800-3d8815dc633f",
 "巴克・羅塞特": "95056203-3bbb-4371-831a-6b9e4aa30b0b",
 "微觀叛亂：阿爾法菌株進化論": "b29efa1b-dec7-41f9-962c-1959cac62528",
 "養一朵花": "dadc87a6-48f4-4e18-bcbf-39e30fc5b5ee",
 "薇拉": "22e56068-2a18-4525-aa5b-433514884409",
 "荒神朝歌": "791b44c6-1809-43d0-b0a1-9114adb7d272",
 "SHB-0": "8f6bdf97-c59d-4787-a2d5-bf67534754c5",
 "禁男島的粉紅三夜：Melongeno": "94b9872e-feb7-4987-bdb3-1fb585105f2c",
 "🦊💰狛胡的惡作劇猜拳✌️✊🖐️": "fbe0852a-6aa3-4900-a626-f1217a648001",
 "瘋帽的末路嘉年華": "7d0caa3e-0f1d-4fe2-8b46-f85a57d7e929",
 "絲絨囚籠EX": "e6a1db28-0c23-4d2d-bef9-128d8d2dafad"
};
const referral='ku1A1yGuNy';
const cardKey=name=>name.normalize('NFKC').replace(/[\s\uFE0F]/g,'').toLowerCase();
function cardURL(value){
 try{
  const url=new URL(value.trim());
  if(url.protocol!=='https:'||!/(^|\.)caveduck\.io$/.test(url.hostname))return '';
  const clean=new URL(url.origin+url.pathname);
  clean.searchParams.set('rc',url.searchParams.get('rc')||referral);
  return clean.href;
 }catch{return '';}
}
function parseCSV(text){
 const table=[];let row=[],cell='',quoted=false;
 for(let i=0;i<text.length;i++){
  const c=text[i];
  if(quoted){
   if(c!=='"')cell+=c;
   else if(text[i+1]==='"'){cell+='"';i++;}
   else quoted=false;
  }else if(c==='"')quoted=true;
  else if(c===','){row.push(cell);cell='';}
  else if(c==='\n'){row.push(cell);table.push(row);row=[];cell='';}
  else if(c!=='\r')cell+=c;
 }
 if(cell||row.length){row.push(cell);table.push(row);}
 return table;
}
let cardLinks=new Map(Object.entries(cardBackup).map(([name,id])=>[cardKey(name),cardURL('https://caveduck.io/zh-hant/share/characters/'+id)]));
const cardLink=name=>cardLinks.get(cardKey(name))||'';
async function loadCardLinks(){
 const response=await fetch(cardSheet);
 if(!response.ok)throw new Error(response.status);
 const [head,...body]=parseCSV(await response.text());
 const [shown,name,link]=['上架','卡名','連結'].map(title=>head.findIndex(cell=>cell.replace('\uFEFF','').trim()===title));
 if(name<0||link<0)throw new Error('columns');
 const next=new Map();
 for(const row of body){
  if(!row[name]?.trim()||(shown>=0&&!/^(true|是|1|v|✓)$/i.test((row[shown]||'').trim())))continue;
  const url=cardURL(row[link]||'');
  if(url)next.set(cardKey(row[name]),url);
 }
 if(next.size)cardLinks=next;
}
