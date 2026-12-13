/* Hockeystyrke – PWA. Data og figurer er genbrugt fra hockeystyrke.html. */
'use strict';
(()=>{
const $=s=>document.querySelector(s);
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const MON=['jan','feb','mar','apr','maj','jun','jul','aug','sep','okt','nov','dec'];

/* Poser: hoved, nakke, hofte, albue1, hånd1, albue2, hånd2, knæ1, fod1, knæ2, fod2 (x,y i 200×200, gulv y=186) */
const P={
stand:[100,38,100,55,100,105,100,80,100,106,103,80,103,106,100,145,100,185,103,145,104,185],
hinge:[137,62,125,72,78,110,125,96,124,134,128,96,127,134,96,148,100,185,99,148,103,185],
gobUp:[100,38,100,55,100,105,108,82,113,68,111,82,116,68,100,145,100,185,103,145,104,185],
gobDn:[106,58,102,74,78,140,112,96,118,82,115,96,121,82,120,140,102,185,123,140,105,185],
splUp:[102,40,100,57,98,108,100,82,100,108,103,82,103,108,118,146,126,185,80,150,60,140],
splDn:[100,64,98,81,95,130,98,106,98,130,101,106,101,130,126,134,126,185,88,172,60,140],
latUp:[100,38,100,55,100,105,112,82,104,98,88,82,96,98,92,145,90,185,108,145,110,185],
latDn:[114,66,116,83,120,135,106,106,114,116,126,106,120,116,92,160,62,185,145,150,142,185],
skA:[126,62,124,79,122,125,108,100,98,118,140,95,150,80,112,158,132,176,132,152,130,185],
skB:[76,62,78,79,80,125,94,95,104,80,64,100,54,118,70,152,72,185,90,158,70,176],
hipDn:[52,112,70,120,100,162,86,138,100,158,88,140,102,160,130,140,140,185,133,142,143,185],
hipUp:[52,110,70,120,106,122,88,116,104,120,90,118,106,122,138,124,140,185,141,126,143,185],
copDn:[30,150,45,162,100,180,45,185,68,185,70,165,92,172,130,163,160,140,126,184,152,185],
copUp:[28,140,45,152,100,158,45,185,68,185,70,150,94,155,130,150,160,140,130,153,158,153],
palA:[102,40,100,57,98,108,106,82,116,72,109,82,119,72,108,146,102,185,112,146,106,185],
palB:[102,40,100,57,98,108,122,66,146,66,125,66,149,66,108,146,102,185,112,146,106,185],
carA:[100,38,100,55,100,105,99,81,99,108,103,81,103,108,110,145,120,185,92,147,82,185],
carB:[100,38,100,55,100,105,99,81,99,108,103,81,103,108,92,147,82,185,110,145,120,185],
thrA:[96,42,100,58,100,110,88,84,76,104,90,86,78,106,112,148,124,185,88,148,76,185],
thrB:[108,42,106,58,100,110,126,70,148,64,128,72,150,66,112,148,124,185,90,150,78,185],
slA:[100,38,100,55,100,105,100,80,100,106,103,80,103,106,100,145,100,185,94,145,88,182],
slB:[150,90,136,96,100,106,136,114,136,136,139,114,139,136,103,146,100,185,70,104,40,102],
puDn:[100,44,100,62,100,112,84,40,80,14,116,40,120,14,96,150,98,182,104,150,102,182],
puUp:[100,12,100,30,100,80,72,34,80,14,128,34,120,14,96,118,98,150,104,118,102,150],
bpDn:[44,124,60,130,122,130,66,150,70,112,69,150,73,112,150,118,158,185,153,120,162,185],
bpUp:[44,124,60,130,122,130,68,108,70,80,71,108,73,80,150,118,158,185,153,120,162,185],
rwDn:[148,90,132,96,84,100,140,114,150,132,130,116,130,142,88,146,92,185,80,146,76,185],
rwUp:[148,90,132,96,84,100,140,114,150,132,112,84,120,108,88,146,92,185,80,146,76,185]
};

const EX=[
{id:'dl',day:'A',name:'Dødløft',sub:'med kettlebell eller trapbar',dose:'4 × 5',rest:'Pause 2–3 min',sets:4,u:'reps',a:'hinge',b:'stand',eq:'kb',
why:'Bygger kraft i baglår, baller og ryg – motoren bag hvert skøjteskub og hver nærkamp ved banden.',
steps:['Stil fødderne hoftebredt med vægten mellem fødderne.','Skub hoften bagud, til du kan gribe håndtaget med rank ryg.','Spænd maven og træk skuldrene ned, så armene hænger som reb.','Pres gulvet væk og rejs dig, til hofte og knæ er strakte.','Sænk kontrolleret ved at skubbe hoften bagud igen.'],
cue:'Ryggen skal være neutral hele vejen. Runder den, er sættet slut.',start:'Vælg en vægt, du kunne løfte 8 gange, og lav 5. Fx 24–32 kg kettlebell eller ca. 60 kg på trapbar.'},
{id:'bss',day:'A',name:'Bulgarsk split squat',sub:'bageste fod på bænk',dose:'3 × 8 pr. ben',rest:'Pause 90 sek',sets:3,u:'reps',a:'splUp',b:'splDn',eq:'db',bench:[30,140,48,46],
why:'Etbens-styrke og balance, præcis som når du står på én skøjte i et skub. Afslører og retter forskelle mellem benene.',
steps:['Stil dig en lang skridtlængde foran en bænk, og læg den bageste fod oven på bænken.','Hold en håndvægt i hver hånd, eller start uden vægt.','Sænk dig lige ned, til det bageste knæ næsten rører gulvet.','Hold forreste knæ over foden og vægten fordelt på hele forreste fod.','Pres op gennem forreste hæl.'],
cue:'Let foroverlæn i overkroppen giver mere baller, lige overkrop giver mere lår.',start:'Kropsvægt den første uge, derefter 2 × 8–12 kg.'},
{id:'lat',day:'A',name:'Sideudfald',sub:'skøjteskubbet i slowmotion',dose:'3 × 8 pr. side',rest:'Pause 60–90 sek',sets:3,u:'reps',a:'latUp',b:'latDn',eq:'kb',
why:'Styrker inderlår og lyske i den sidelæns bevægelse fra skøjteskubbet – og beskytter mod lyskeskader.',
steps:['Stå med samlede fødder og hold en kettlebell foran brystet.','Tag et langt skridt ud til siden med tæerne pegende fremad.','Skub hoften bagud og bøj i det ben, du trådte ud på. Det andet ben er strakt.','Pres dig tilbage til start med det bøjede ben.'],
cue:'Hælen bliver i gulvet, og knæet peger samme vej som tæerne.',start:'Kropsvægt, derefter 8–16 kg kettlebell.'},
{id:'hip',day:'A',name:'Hip thrust',sub:'skuldrene på en bænk',dose:'3 × 10',rest:'Pause 90 sek',sets:3,u:'reps',a:'hipDn',b:'hipUp',eq:'kb',bench:[22,124,46,62],
why:'Stærke baller giver et kraftigere skøjteskub og aflaster lænden.',
steps:['Sid på gulvet med øverste del af ryggen mod en bænk og vægten hen over hofterne.','Sæt fødderne i gulvet, så knæene er ca. 90° i toppen.','Pres hoften op, til krop og lår danner en lige linje.','Hold et sekund og klem ballerne.','Sænk kontrolleret.'],
cue:'Hagen mod brystet og ribbenene nede. Bevægelsen sker i hoften, ikke i lænden.',start:'Kropsvægt, derefter 20–40 kg vægtstang med pude.'},
{id:'cop',day:'A',name:'Copenhagen plank',sub:'lyskens bedste ven',dose:'3 × 15–30 sek pr. side',rest:'Pause 60 sek',sets:3,u:'sek',a:'copDn',b:'copUp',bench:[150,140,42,46],
why:'Udviklet i Danmark og vist at mindske lyskeproblemer hos fodboldspillere. Lysken er også et udsat sted for skøjteløbere.',
steps:['Lig på siden med albuen under skulderen og den øverste fod på en bænk.','Start med knæet på bænken (lettere) og gå senere til foden (sværere).','Løft hoften, så kroppen danner en lige linje.','Hold positionen, eller løft og sænk hoften roligt.'],
cue:'Start let. Lysken skal vænnes til det, og lidt ømhed næste dag er normalt.',start:'Knæ-versionen, 3 × 15 sek pr. side.'},
{id:'pal',day:'A',name:'Pallof press',sub:'core der ikke drejer',dose:'3 × 10 pr. side',rest:'Pause 60 sek',sets:3,u:'reps',a:'palA',b:'palB',
why:'Træner maven i at modstå rotation, så du står stabilt i tacklinger og skyder fra en fast krop.',
steps:['Fastgør et elastikbånd eller kabel i brysthøjde, og stil dig sidelæns til det.','Hold håndtaget med begge hænder ind mod brystet.','Pres armene lige frem uden at lade kroppen dreje.','Hold 2 sek, og før hænderne tilbage.'],
cue:'Jo længere du står fra ankeret, jo sværere bliver det.',start:'Let elastik eller 5–10 kg i kablet.'},
{id:'car',day:'A',name:'Farmers walk',sub:'tungt i begge hænder',dose:'3 × 30 m',rest:'Pause 60–90 sek',sets:3,u:'m',a:'carA',b:'carB',eq:'db',
why:'Greb til staven, stærk core og skuldre, der kan tage et skub.',
steps:['Tag en tung håndvægt eller kettlebell i hver hånd.','Stå rank med skuldrene trukket ned og tilbage.','Gå med korte, rolige skridt uden at læne til siden.','Sæt vægtene kontrolleret ned.'],
cue:'Gå, til grebet er ved at give op. Det er her, grebet bliver stærkere.',start:'2 × 20–24 kg.'},
{id:'sk',day:'B',name:'Skøjtehop',sub:'sidelæns spring',dose:'4 × 5 pr. side',rest:'Pause 60–90 sek',sets:4,u:'reps',a:'skA',b:'skB',
why:'Eksplosiv sidelæns kraft og landing på ét ben – det tætteste, du kommer på et skøjteskub på land.',
steps:['Stå på højre ben med let bøjet knæ.','Spring langt ud til venstre, og land blødt på venstre ben.','Stå stille 1 sek i landingen, før du hopper tilbage.','Sving med armene for at få fart.'],
cue:'Lav dem først i træningen, mens du er frisk. Bløde landinger skåner knæene.',start:'Kropsvægt. Gør hoppet længere, før du gør det hurtigere.'},
{id:'gob',day:'B',name:'Goblet squat',sub:'vægten ind mod brystet',dose:'4 × 6–8',rest:'Pause 2 min',sets:4,u:'reps',a:'gobUp',b:'gobDn',eq:'kb',
why:'Grundstyrke i lår og hofte til den dybe skøjtestilling – og nem at lære med god teknik.',
steps:['Hold en kettlebell eller håndvægt lodret ind mod brystet.','Stå lidt bredere end hoftebredde med tæerne let udad.','Sæt dig ned mellem hælene, så dybt du kan med rank ryg.','Pres op gennem hele foden.'],
cue:'Albuerne går ned mellem knæene i bunden og skubber dem let ud.',start:'16–24 kg kettlebell.'},
{id:'sl',day:'B',name:'Etbens-RDL',sub:'baglår og balance',dose:'3 × 8 pr. ben',rest:'Pause 90 sek',sets:3,u:'reps',a:'slA',b:'slB',eq:'db',
why:'Baglår, balance og hoftekontrol på ét ben. Stabiliserer knæet og forebygger baglårsskader.',
steps:['Stå på ét ben med en håndvægt i den modsatte hånd.','Vip fremover fra hoften, mens det frie ben går lige bagud.','Gå ned, til overkroppen er næsten vandret, eller du mærker baglåret.','Pres hoften frem, og rejs dig.'],
cue:'Hofterne skal pege mod gulvet og ikke åbne op til siden.',start:'Uden vægt, derefter 8–16 kg.'},
{id:'pu',day:'B',name:'Pull-ups / pulldown',sub:'træk til brystet',dose:'3 × 6–10',rest:'Pause 2 min',sets:3,u:'reps',a:'puDn',b:'puUp',bar:1,
why:'En stærk ryg holder dig oprejst i kampen om pucken og balancerer alt det pres, skuddene giver forsiden.',
steps:['Grib stangen lidt bredere end skulderbredde.','Træk skulderbladene ned og tilbage, før du bøjer armene.','Træk brystet op mod stangen.','Sænk dig kontrolleret helt ned.'],
cue:'Kan du ikke tage pull-ups endnu, så brug lat pulldown-maskinen eller et elastikbånd. Log maskinens kg.',start:'Lat pulldown: start omkring 40–50 kg.'},
{id:'bp',day:'B',name:'Håndvægtsbænkpres',sub:'bryst, skuldre, triceps',dose:'3 × 8',rest:'Pause 90 sek',sets:3,u:'reps',a:'bpDn',b:'bpUp',eq:'db',bench:[30,136,124,9],
why:'Styrke til at vinde dueller og holde modstandere væk ved banden.',
steps:['Lig på bænken med en håndvægt i hver hånd over brystet.','Sænk vægtene til siden af brystet med albuerne ca. 45° fra kroppen.','Pres op og lidt indad, til armene er strakte.','Hold fødderne i gulvet og skuldrene trukket tilbage.'],
cue:'Håndvægte er skånsomme for skuldrene og træner hver arm for sig.',start:'2 × 16–22 kg.'},
{id:'rw',day:'B',name:'Etarms-roning',sub:'hånd og knæ på bænk',dose:'3 × 10 pr. arm',rest:'Pause 60–90 sek',sets:3,u:'reps',a:'rwDn',b:'rwUp',eq:'db1',bench:[118,132,70,9],
why:'Ryg og greb til at styre staven og vinde duellerne langs banden.',
steps:['Støt den ene hånd på en bænk med ryggen vandret.','Lad håndvægten hænge lige under skulderen.','Træk albuen op mod hoften.','Sænk langsomt, til armen er strakt.'],
cue:'Drej ikke overkroppen for at hive vægten op.',start:'16–24 kg.'},
{id:'th',day:'B',name:'Rotationskast',sub:'medicinbold mod væg',dose:'3 × 6 pr. side',rest:'Pause 60 sek',sets:3,u:'reps',a:'thrA',b:'thrB',eq:'ball',
why:'Træner kraften fra hofte til hænder – den samme kæde som i et slapshot eller wristshot.',
steps:['Stå sidelæns 1–2 m fra en solid væg med bolden ved hoften.','Drej overkroppen væk fra væggen, og bøj let i knæene.','Pres med bagerste ben, drej hoften først og så skuldrene, og kast bolden hårdt i væggen.','Grib bolden, og nulstil før næste kast.'],
cue:'Kraften kommer fra benene og hoften. Armene styrer bare.',start:'3–5 kg medicinbold.'}
];

/* Muskler: p = primære, s = sekundære. [navn, hvad det giver på isen] */
const M={
dl:{p:[['Baller (gluteus maximus)','Strækker hoften i hvert skøjteskub – her kommer farten fra.'],['Baglår (hamstrings)','Kraft i afsættet og beskyttelse mod forstrækninger i sprint.']],s:[['Rygstrækkere','Holder ryggen stabil i den foroverbøjede skøjtestilling.'],['Lårets forside (quadriceps)','Hjælper i det første eksplosive afsæt.'],['Greb og underarme','Fast greb om staven i dueller.'],['Trapezius','Stærk nakke og skuldre i nærkampe.']]},
bss:{p:[['Lårets forside (quadriceps)','Power i hvert enkelt skøjteskub.'],['Baller (gluteus maximus)','Strækker hoften helt i afsættet.']],s:[['Inderlår (adduktorer)','Stabiliserer knæet, når du står på ét ben.'],['Hoftebøjere (bageste ben)','Smidighed og længere skridt.'],['Lægge','Balance på skøjtejernet.'],['Core','Holder overkroppen rolig i fart.']]},
lat:{p:[['Inderlår (adduktorer)','Lysken er et af de mest skadesudsatte steder for skøjteløbere.'],['Baller (gluteus medius og maximus)','Sidelæns kraft i skøjteskubbet.']],s:[['Lårets forside (quadriceps)','Styrke i den dybe knæbøjning.'],['Baglår','Kontrol, når du sænker dig.'],['Core','Holder overkroppen oprejst.']]},
hip:{p:[['Baller (gluteus maximus)','Hovedmotoren i skøjteskubbet og i at vinde dueller langs banden.']],s:[['Baglår','Hjælper med at strække hoften.'],['Core og rygstrækkere','Stabilt bækken og en rolig lænd.'],['Lårets forside','Arbejder lidt med i toppen.']]},
cop:{p:[['Inderlår (adduktorer)','Den bedste beskyttelse mod lyskeskader fra skøjteskubbet.']],s:[['Skrå mavemuskler','Stabilitet i tacklinger.'],['Gluteus medius (underste ben)','Stabile hofter og knæ.'],['Skuldre','Bærer kroppen i planken.']]},
pal:{p:[['Skrå mavemuskler og dyb core','Modstår rotation, så du står fast i tacklinger og skyder fra en stabil krop.']],s:[['Lige mavemuskel','Stiv overkrop i kontakt.'],['Baller','Fast stand på isen.'],['Skuldre og bryst','Holder armene stabile frem foran kroppen.']]},
car:{p:[['Greb og underarme','Bedre kontrol på staven og hårdere wristshots.'],['Trapezius','Nakke og skuldre, der kan tåle kontakt.']],s:[['Core (især skrå mavemuskler)','Stabil overkrop i fart.'],['Baller og ben','Stabile skridt under belastning.'],['Skuldre','Holder skulderleddet stabilt.']]},
sk:{p:[['Baller (gluteus medius og maximus)','Eksplosiv sidelæns kraft i skubbet.'],['Lårets forside (quadriceps)','Afsæt og blød landing.']],s:[['Inderlår (adduktorer)','Kontrol og stabilitet i landingen.'],['Lægge','Hurtigt afsæt fra forfoden.'],['Core','Balance, når du lander på ét ben.']]},
gob:{p:[['Lårets forside (quadriceps)','Styrke til at holde den dybe skøjtestilling hele skiftet.'],['Baller (gluteus maximus)','Kraft op fra bunden.']],s:[['Inderlår (adduktorer)','Holder knæene ude i bunden.'],['Core og øvre ryg','Holder dig rank med vægten foran.'],['Ankler og lægge','Mobilitet til en dybere stilling.']]},
sl:{p:[['Baglår (hamstrings)','Forebygger baglårsskader i sprint og hurtige stop.'],['Baller (gluteus maximus)','Hoftekontrol på ét ben.']],s:[['Gluteus medius','Holder knæet pegende den rigtige vej.'],['Rygstrækkere','Neutral ryg i den fremadbøjede stilling.'],['Ankler og fodens små muskler','Balance som på et skøjtejern.'],['Greb','Holder vægten.']]},
pu:{p:[['Brede rygmuskel (latissimus)','Trækkraft i skuddet og i at holde modstanderen.'],['Biceps','Armstyrke i dueller og afleveringer.']],s:[['Rhomboideus og nedre trapezius','Sunde skuldre og rank holdning.'],['Greb og underarme','Kontrol på staven.'],['Core','Holder kroppen stille.']]},
bp:{p:[['Bryst (pectoralis major)','Skub modstanderen væk ved banden.'],['Triceps','Kraft i skub og i slutningen af skuddet.']],s:[['Forreste skulder (deltoid)','Stærke skuldre i kontakt.'],['Rotator cuff','Skulderstabilitet, når du falder eller tackles.'],['Core','Stabil krop på bænken.']]},
rw:{p:[['Brede rygmuskel (latissimus)','Trækbevægelsen i skuddet.'],['Rhomboideus og midterste trapezius','Rank holdning og sunde skuldre.']],s:[['Biceps','Armstyrke.'],['Bageste skulder','Balancerer alt presset forfra fra skud og tacklinger.'],['Greb','Fast hånd om staven.'],['Core','Modstår rotation.']]},
th:{p:[['Skrå mavemuskler','Rotationskraften i slapshot og wristshot.'],['Baller og hofter','Kraften starter i hoften, ikke i armene.']],s:[['Skuldre og bryst','Fører kraften ud i hænderne.'],['Brede rygmuskel','Hjælper rotationen.'],['Ben og lægge','Afsæt fra bagerste ben, som i et skud.']]}
};
const short=n=>n.split(' (')[0];
/* Muskelkort: primære (p) og sekundære (s) områder på kroppen */
const MK={dl:[['glute','ham'],['erec','quad','fore','trap']],bss:[['quad','glute'],['add','hipf','calf','abs','obl']],lat:[['add','glute'],['quad','ham','abs']],hip:[['glute'],['ham','erec','abs','quad']],cop:[['add'],['obl','glute','delt']],pal:[['obl','abs'],['glute','delt','pec']],car:[['fore','trap'],['obl','abs','glute','quad','delt']],sk:[['glute','quad'],['add','calf','abs']],gob:[['quad','glute'],['add','abs','rhomb','calf']],sl:[['ham','glute'],['erec','calf','fore']],pu:[['lat','bic'],['rhomb','trap','fore','abs']],bp:[['pec','tri'],['delt','abs']],rw:[['lat','rhomb'],['bic','rdelt','fore','obl']],th:[['obl','glute'],['delt','pec','lat','quad','calf']]};
const OUT=[74,48,58,56,46,60,40,70,38,90,38,118,32,156,34,164,40,164,46,140,50,120,54,100,56,120,56,150,54,172,52,220,56,256,53,300,54,322,66,326,68,300,70,262,74,240,78,206,80,180];
const REG=[
['trap','f',[74,50,58,58,74,61]],['delt','f',[58,58,46,62,42,76,48,86,56,72,60,62]],['pec','f',[78,62,61,62,55,74,59,88,78,92]],
['bic','f',[46,88,42,92,40,112,46,118,52,108,54,92]],['fore','f',[40,122,36,132,33,154,38,158,46,140,49,124]],
['abs','f',[79,95,67,95,67,146,79,150]],['obl','f',[65,95,59,95,57,120,60,148,65,148]],['hipf','f',[67,152,61,154,66,170,76,174]],
['quad','f',[58,172,54,182,53,220,58,248,68,252,73,236,75,192,68,176]],['add','f',[79,176,76,190,75,224,79,214]],
['trap','b',[80,48,62,58,70,70,80,96]],['rdelt','b',[58,58,46,62,42,76,48,86,56,72,60,62]],['rhomb','b',[78,64,71,70,73,92,78,96]],
['lat','b',[68,74,57,80,58,112,66,136,75,128,73,100]],['erec','b',[79,99,74,101,74,146,79,150]],['tri','b',[46,88,42,92,40,112,46,118,52,108,54,92]],
['fore','b',[40,122,36,132,33,154,38,158,46,140,49,124]],['glute','b',[79,152,63,151,55,166,59,184,72,188,79,182]],
['ham','b',[57,190,54,202,56,240,66,250,74,236,76,194]],['calf','b',[57,260,53,278,56,300,64,304,68,280,66,262]]];
const mir=(a,dx)=>{const L=[],R=[];for(let i=0;i<a.length;i+=2){L.push((a[i]+dx)+','+a[i+1]);R.unshift((160-a[i]+dx)+','+a[i+1])}return[L,R]};
function bodySVG(id){
  const[p,s]=MK[id]||[[],[]];
  const fig=(v,dx)=>{const[L,R]=mir(OUT,dx);
    let h=`<polygon class="sil" points="${L.concat(R).join(' ')}"/><ellipse class="sil" cx="${80+dx}" cy="27" rx="14" ry="17"/>`;
    REG.filter(r=>r[1]===v).forEach(r=>{const c=p.includes(r[0])?'mp':s.includes(r[0])?'ms':'m0';const[a,b]=mir(r[2],dx);h+=`<polygon class="${c}" points="${a.join(' ')}"/><polygon class="${c}" points="${b.join(' ')}"/>`});
    return h+`<text x="${80+dx}" y="344" text-anchor="middle">${v==='f'?'Forfra':'Bagfra'}</text>`};
  return `<svg class="body" viewBox="0 0 330 352" role="img" aria-label="Muskelkort: primære og sekundære muskler">${fig('f',0)}${fig('b',170)}</svg><p class="leg"><i class="lp"></i>Primære <i class="ls2"></i>Sekundære</p>`;
}

const SEG=[[1,5],[5,6],[2,9],[9,10],[1,2],[1,3],[3,4],[2,7],[7,8]];
const UL={reps:'reps',sek:'sek',m:'m'};

function poseSVG(p,cls){
  return `<g class="${cls}">`+SEG.map(s=>`<line x1="${p[s[0]*2]}" y1="${p[s[0]*2+1]}" x2="${p[s[1]*2]}" y2="${p[s[1]*2+1]}"/>`).join('')+`<circle cx="${p[0]}" cy="${p[1]}" r="11"/></g>`;
}
function fig(svg,e,ghost){
  svg.setAttribute('viewBox','0 0 200 200');
  let h='<line class="gr" x1="0" y1="187" x2="200" y2="187"/>';
  if(e.bench)h+=`<rect class="bn" x="${e.bench[0]}" y="${e.bench[1]}" width="${e.bench[2]}" height="${e.bench[3]}" rx="3"/>`;
  if(e.bar)h+='<line class="br" x1="50" y1="14" x2="150" y2="14" stroke-width="5"/>';
  if(ghost)h+=poseSVG(P[e.a],'gh');
  const eq={kb:'<circle class="eq" r="9"/>',db:'<rect class="eq" width="18" height="9" rx="3"/><rect class="eq" width="18" height="9" rx="3"/>',db1:'<rect class="eq" width="18" height="9" rx="3"/>',ball:'<circle class="eq" r="11"/>'}[e.eq]||'';
  h+='<g class="fg">'+SEG.map((s,i)=>`<line${i<4?' class="far"':''}/>`).join('')+'<circle class="hd" r="12"/>'+eq+'</g>';
  svg.innerHTML=h;
  const g=svg.querySelector('.fg'),ls=g.querySelectorAll('line'),hd=g.querySelector('.hd'),eqs=g.querySelectorAll('.eq');
  const A=P[e.a],B=P[e.b];
  return t=>{
    const p=A.map((v,i)=>v+(B[i]-v)*t);
    SEG.forEach((s,i)=>{const l=ls[i];l.setAttribute('x1',p[s[0]*2]);l.setAttribute('y1',p[s[0]*2+1]);l.setAttribute('x2',p[s[1]*2]);l.setAttribute('y2',p[s[1]*2+1])});
    hd.setAttribute('cx',p[0]);hd.setAttribute('cy',p[1]);
    if(!eqs.length)return;
    const mx=(p[8]+p[12])/2,my=(p[9]+p[13])/2;
    if(e.eq==='kb'){eqs[0].setAttribute('cx',mx);eqs[0].setAttribute('cy',my+8)}
    else if(e.eq==='ball'){eqs[0].setAttribute('cx',mx);eqs[0].setAttribute('cy',my)}
    else if(e.eq==='db'){eqs[0].setAttribute('x',p[8]-9);eqs[0].setAttribute('y',p[9]-4);eqs[1].setAttribute('x',p[12]-9);eqs[1].setAttribute('y',p[13]-4)}
    else if(e.eq==='db1'){eqs[0].setAttribute('x',p[12]-9);eqs[0].setAttribute('y',p[13]-4)}
  };
}

const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const fmt=s=>{const a=String(s).split('-');return (+a[2])+'. '+(MON[+a[1]-1]||'')};
const entries=id=>logs.filter(l=>l&&l.ex===id&&Array.isArray(l.s)).sort((a,b)=>a.t-b.t);
const best=l=>{const kg=Math.max(0,...l.s.map(x=>+x[0]||0));return kg>0?{v:kg,u:'kg'}:{v:Math.max(0,...l.s.map(x=>+x[1]||0)),u:null}};

const DAYS={A:'Ben, hofte og core',B:'Kraft og overkrop'};
const WU={
A:[
{n:'Cykel og hofter',s:[['Kondicykel, let til moderat','5 min'],['90/90 hofteskift','8 pr. side'],['Cossack squat uden vægt','6 pr. side'],['Glute bridge','12'],['Dead bug','8 pr. side'],['Lette sæt dødløft','2 × 5']]},
{n:'Romaskine og mobilitet',s:[['Romaskine, roligt tempo','5 min'],['World’s greatest stretch','5 pr. side'],['Sideudfald uden vægt','8 pr. side'],['Copenhagen plank på knæ, let','10 sek pr. side'],['Kettlebell swing, let','2 × 10'],['Lette sæt dødløft','2 × 5']]},
{n:'Elastik, ingen maskine',s:[['Monster walk med miniband','10 skridt hver vej × 2'],['Clamshells med miniband','12 pr. side'],['Squat uden vægt','15'],['Hip airplane med støtte','5 pr. side'],['Bird dog','8 pr. side'],['Lette sæt dødløft','2 × 5']]}
],
B:[
{n:'Cykel og skuldre',s:[['Kondicykel, let til moderat','5 min'],['Band pull-apart','15'],['Skulderrotationer med elastik','10'],['Armstrækninger','2 × 8'],['Pogohop på stedet','2 × 15'],['Korte skøjtehop','3 pr. side']]},
{n:'Romaskine og rotation',s:[['Romaskine, roligt tempo','5 min'],['Åben bog (brystrygsrotation)','8 pr. side'],['Inchworm til armstrækning','5'],['Let rotationskast med bold','5 pr. side'],['Lave squat jumps','2 × 5'],['Korte skøjtehop','3 pr. side']]},
{n:'Sjippetov',s:[['Sjippetov','3 × 1 min'],['Band pull-apart','15'],['Scapula pull-ups (hæng og træk skuldrene ned)','8'],['Goblet squat, hold i bunden','2 × 20 sek'],['Sidelæns hop over en linje','2 × 10'],['Korte skøjtehop','3 pr. side']]}
]};
let wuSel={A:0,B:0};

/* ---------- Tilstand ---------- */
let cur='dl',logs=[],ready=false,mode='',detFig=null,lastDel=null,raf=0;
const drafts={};               // ikke-gemte tal i felterne: drafts[øvelse]['k0'|'r0'...]
const openD=new Set();
const num=v=>{const n=parseFloat(String(v??'').replace(',','.'));return isFinite(n)&&n>=0?n:0};
const show=v=>v===''||v==null?'':String(v).replace('.',',');
const UNIT_INPUT={reps:'numeric',sek:'numeric',m:'decimal'};

/* ---------- IndexedDB ---------- */
const DB_NAME='hockeystyrke',DB_VER=1;
let dbp=null;
function openDB(){
  if(dbp)return dbp;
  dbp=new Promise((res,rej)=>{
    if(!('indexedDB' in window))return rej(new Error('Ingen IndexedDB'));
    const r=indexedDB.open(DB_NAME,DB_VER);
    r.onupgradeneeded=()=>{const d=r.result;
      if(!d.objectStoreNames.contains('logs'))d.createObjectStore('logs',{keyPath:'id'});
      if(!d.objectStoreNames.contains('kv'))d.createObjectStore('kv')};
    r.onsuccess=()=>res(r.result);
    r.onerror=()=>rej(r.error);
    r.onblocked=()=>rej(new Error('blocked'));
  });
  return dbp;
}
function tx(store,rw,fn){
  return openDB().then(d=>new Promise((res,rej)=>{
    const t=d.transaction(store,rw?'readwrite':'readonly'),q=fn(t.objectStore(store));let out;
    if(q)q.onsuccess=()=>{out=q.result};
    t.oncomplete=()=>res(out);t.onerror=t.onabort=()=>rej(t.error);
  }));
}
const idb={
  all:()=>tx('logs',0,s=>s.getAll()),
  put:l=>tx('logs',1,s=>s.put(l)),
  del:id=>tx('logs',1,s=>s.delete(id)),
  putMany:L=>tx('logs',1,s=>{L.forEach(l=>s.put(l))}),
  clear:()=>Promise.all([tx('logs',1,s=>s.clear()),tx('kv',1,s=>s.clear())]),
  get:k=>tx('kv',0,s=>s.get(k)),
  set:(k,v)=>tx('kv',1,s=>s.put(v,k))
};
const failSave=()=>toast('Kunne ikke gemme på telefonen – prøv igen.');
function saveLog(l){logs.push(l);refresh();if(mode==='idb')idb.put(l).catch(failSave)}
function delLog(l){logs=logs.filter(x=>x.id!==l.id);refresh();if(mode==='idb')idb.del(l.id).catch(failSave)}
const newId=()=>'l'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);

/* ---------- Forside ---------- */
const wuList=d=>WU[d][wuSel[d]].s.map(x=>`<li><div><span>${esc(x[0])}</span><b>${esc(x[1])}</b></div></li>`).join('');
function val(id,key,fallback){const d=drafts[id];return d&&key in d?d[key]:show(fallback)}
function renderList(){
  $('#list').innerHTML=Object.keys(DAYS).map(d=>{
    const list=EX.filter(e=>e.day===d),mx=Math.max(...list.map(e=>e.sets));
    const rows=list.map(e=>{
      const last=entries(e.id).slice(-1)[0],ul=UL[e.u];
      const cells=Array.from({length:mx},(_,i)=>{
        if(i>=e.sets)return '<td class="st nx"></td>';
        const s=last&&last.s[i]||['',''];
        return `<td class="st"><em>Sæt ${i+1}</em><label><input type="text" inputmode="decimal" autocomplete="off" data-k="${i}" value="${esc(val(e.id,'k'+i,s[0]))}" placeholder="0" aria-label="${esc(e.name)} sæt ${i+1} kg"${ready?'':' disabled'}><i>kg</i></label> <label><input type="text" inputmode="${UNIT_INPUT[e.u]}" autocomplete="off" data-r="${i}" value="${esc(val(e.id,'r'+i,s[1]))}" placeholder="0" aria-label="${esc(e.name)} sæt ${i+1} ${ul}"${ready?'':' disabled'}><i>${ul}</i></label></td>`;
      }).join('');
      return `<tr data-id="${e.id}"><td class="nm"><a href="#ex-${e.id}">${esc(e.name)}</a><small>${esc(e.dose)} · ${esc(M[e.id].p.map(x=>short(x[0])).join(', '))}</small><small class="ls" data-ls="${e.id}"></small></td>${cells}<td class="go"><button class="sv" type="button" data-sv="${e.id}"${ready?'':' disabled'}>Gem</button><span class="ok" role="status"></span></td></tr>`;
    }).join('');
    return `<details class="day" data-d="${d}"${openD.has(d)?' open':''}><summary><h2>Dag ${d}</h2><span>${DAYS[d]} · ${list.length} øvelser</span></summary>
<div class="wu"><h3>Opvarmning <span>ca. 10 min · vælg en</span></h3><div class="seg" role="radiogroup" aria-label="Opvarmning dag ${d}">${WU[d].map((w,i)=>`<button type="button" role="radio" aria-checked="${i===wuSel[d]}" data-wu="${d}:${i}">${esc(w.n)}</button>`).join('')}</div><ol class="wul" data-wl="${d}">${wuList(d)}</ol></div><table><thead><tr><th>Øvelse</th>${Array.from({length:mx},(_,i)=>`<th>Sæt ${i+1}</th>`).join('')}<th></th></tr></thead><tbody>${rows}</tbody></table></details>`;
  }).join('');
  $('#list').querySelectorAll('details').forEach(el=>el.addEventListener('toggle',()=>{el.open?openD.add(el.dataset.d):openD.delete(el.dataset.d);idb.set('open',[...openD]).catch(()=>{})}));
  badges();
}
function badges(){
  document.querySelectorAll('[data-ls]').forEach(el=>{const L=entries(el.dataset.ls);el.textContent=L.length?`Sidst ${fmt(L[L.length-1].d)} · ${L.length} gang${L.length>1?'e':''}`:''});
}
function readSets(root,e){
  const s=[];
  for(let i=0;i<e.sets;i++){
    const kg=num(root.querySelector(`[data-k="${i}"]`).value),n=num(root.querySelector(`[data-r="${i}"]`).value);
    if(n>0)s.push([kg,n]);
  }
  return s;
}

/* ---------- Øvelsesside ---------- */
function renderDetail(){
  const e=EX.find(x=>x.id===cur),last=entries(e.id).slice(-1)[0],ul=UL[e.u];
  const rows=Array.from({length:e.sets},(_,i)=>{const s=last&&last.s[i]||['',''];return `<div class="srow"><span>Sæt ${i+1}</span><label><input type="text" inputmode="decimal" autocomplete="off" data-k="${i}" value="${esc(val(e.id,'k'+i,s[0]))}" placeholder="0" aria-label="Sæt ${i+1} kg"><i>kg</i></label><label><input type="text" inputmode="${UNIT_INPUT[e.u]}" autocomplete="off" data-r="${i}" value="${esc(val(e.id,'r'+i,s[1]))}" placeholder="0" aria-label="Sæt ${i+1} ${ul}"><i>${ul}</i></label></div>`}).join('');
  $('#detail').innerHTML=`<button class="back" type="button" data-back="1">← Alle øvelser</button><div class="dtop"><svg id="dfig" role="img" aria-label="Animation af ${esc(e.name)}"></svg><div>
<h2>${esc(e.name)}</h2><div class="dose"><span class="a">${esc(e.dose)}</span><span>${esc(e.rest)}</span><span>${esc(e.sub)}</span></div>
<p>${esc(e.why)}</p><h3>Sådan gør du</h3><ol>${e.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>
<p class="cue"><strong>Fokus:</strong> ${esc(e.cue)}</p><p class="start"><strong>Startvægt (forslag):</strong> ${esc(e.start)}</p></div></div>
<h3>Muskler</h3><div class="mus"><div class="bodyw">${bodySVG(e.id)}</div><div><h4>Primære</h4><ul>${M[e.id].p.map(x=>`<li class="p"><b>${esc(x[0])}</b><span>${esc(x[1])}</span></li>`).join('')}</ul></div><div><h4>Sekundære</h4><ul>${M[e.id].s.map(x=>`<li><b>${esc(x[0])}</b><span>${esc(x[1])}</span></li>`).join('')}</ul></div></div>
<div class="cols"><form id="log" data-id="${e.id}" novalidate><h3>Log træning</h3>${rows}<button class="save" type="submit"${ready?'':' disabled'}>Gem træning</button><span id="msg" role="status"></span>
<p class="start">Kropsvægtsøvelser: skriv 0 kg eller den ekstra vægt.</p></form>
<div><h3>Udvikling</h3><svg id="chart" role="img" aria-label="Graf over udvikling"></svg><ul id="hist"></ul></div></div>`;
  detFig=fig($('#dfig'),e,true);
  animate();
  ro.disconnect();ro.observe($('#chart'));
  $('#log').addEventListener('submit',ev=>{
    ev.preventDefault();if(!ready)return;
    const s=readSets($('#log'),e);
    if(!s.length){$('#msg').textContent='Udfyld mindst ét sæt.';return}
    delete drafts[e.id];
    saveLog({id:newId(),ex:e.id,d:today(),t:Date.now(),s});
    $('#msg').textContent='Gemt ✓';setTimeout(()=>{const m=$('#msg');if(m&&m.textContent==='Gemt ✓')m.textContent=''},2500);
  });
  refresh();
}
function drawChart(){
  const svg=$('#chart');if(!svg)return;
  const e=EX.find(x=>x.id===cur),L=entries(cur),W=svg.clientWidth||600,H=190;
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
  if(!L.length){svg.innerHTML=`<text x="${W/2}" y="${H/2}" text-anchor="middle">Ingen logs endnu – gem dit første sæt.</text>`;return}
  const pts=L.map(best),unit=pts.some(p=>p.u)?'kg':UL[e.u],vals=pts.map(p=>p.v);
  let lo=Math.min(...vals),hi=Math.max(...vals);if(hi===lo){lo=Math.max(0,lo-5);hi=hi+5}
  const pl=44,pr=26,pt=22,pb=30,x=i=>L.length===1?(pl+W-pr)/2:pl+i*(W-pl-pr)/(L.length-1),y=v=>pt+(hi-v)*(H-pt-pb)/(hi-lo);
  const r1=v=>show(Math.round(v*10)/10);
  let h='';
  [lo,(lo+hi)/2,hi].forEach(v=>{h+=`<line class="gl" x1="${pl}" x2="${W-pr}" y1="${y(v)}" y2="${y(v)}"/><text x="${pl-8}" y="${y(v)+4}" text-anchor="end">${r1(v)}</text>`});
  h+=`<text x="${pl}" y="14">${esc(unit)}</text>`;
  if(L.length>1)h+=`<polyline class="ln" points="${vals.map((v,i)=>x(i)+','+y(v)).join(' ')}"/>`;
  h+=vals.map((v,i)=>`<circle class="pt" cx="${x(i)}" cy="${y(v)}" r="5"/>`).join('');
  const li=L.length-1;h+=`<text class="v" x="${x(li)}" y="${y(vals[li])-10}" text-anchor="${L.length>1?'end':'middle'}">${r1(vals[li])} ${esc(unit)}</text>`;
  h+=`<text x="${x(0)}" y="${H-8}" text-anchor="${L.length>1?'start':'middle'}">${esc(fmt(L[0].d))}</text>`;
  if(L.length>1)h+=`<text x="${x(li)}" y="${H-8}" text-anchor="end">${esc(fmt(L[li].d))}</text>`;
  svg.innerHTML=h;
}
function renderHist(){
  const ul=$('#hist');if(!ul)return;
  const e=EX.find(x=>x.id===cur),L=entries(cur).slice(-8).reverse(),u=UL[e.u];
  let h=L.map(l=>`<li><b>${esc(fmt(l.d))}</b><span>${l.s.map(s=>(+s[0]?esc(show(s[0]))+' kg × ':'')+esc(show(s[1]))+' '+u).join(' · ')}</span><button type="button" data-del="${esc(l.id)}" aria-label="Slet log fra ${esc(fmt(l.d))}">×</button></li>`).join('');
  if(lastDel&&lastDel.ex===cur)h=`<li><span>Log slettet.</span><button type="button" class="undo" data-undo="1">Fortryd</button></li>`+h;
  if(!h)h='<li><span>Ingen logs endnu.</span></li>';
  ul.innerHTML=h;
}
const trainingDays=()=>new Set(logs.map(l=>l&&l.d)).size;
function refresh(){
  badges();drawChart();renderHist();
  if(document.body.classList.contains('set'))renderSettings();
  if(!ready)return;
  const days=trainingDays();
  $('#status').textContent=(mode==='idb'?'Gemmes på denne telefon':'Kan ikke gemme i denne browser – logs forsvinder, når appen lukkes')+(days?` · ${days} træningsdag${days>1?'e':''} logget`:'');
}
const ro=new ResizeObserver(()=>drawChart());

/* Animation – kun når øvelsessiden er åben, og ikke ved reduceret bevægelse */
function animate(){
  cancelAnimationFrame(raf);raf=0;
  if(!detFig)return;
  if(reduce){detFig(1);return}
  const step=ts=>{if(!detFig){raf=0;return}detFig((1-Math.cos(ts/1400*Math.PI))/2);raf=requestAnimationFrame(step)};
  raf=requestAnimationFrame(step);
}

/* ---------- Indstillinger ---------- */
let persisted=null;
function renderSettings(){
  const days=trainingDays(),sorted=logs.slice().sort((a,b)=>a.t-b.t);
  const first=sorted[0],last=sorted[sorted.length-1];
  const offline=navigator.serviceWorker&&navigator.serviceWorker.controller;
  const box=$('#settings');
  const keep=box.querySelector('#setmsg')?.textContent||'';
  box.innerHTML=`<button class="back" type="button" data-back="1">← Tilbage</button>
<h2 id="set-h">Indstillinger</h2>
<p>Alle dine logs ligger kun på denne telefon. Tag en backup en gang imellem – fx hver måned – så du ikke mister dem, hvis du skifter telefon eller sletter appen.</p>
<div class="box"><h3>Dine data</h3><ul class="facts">
<li><span>Logs i alt</span><b>${logs.length}</b></li>
<li><span>Træningsdage</span><b>${days}</b></li>
<li><span>Første log</span><b>${first?esc(fmt(first.d)+' '+first.d.slice(0,4)):'–'}</b></li>
<li><span>Seneste log</span><b>${last?esc(fmt(last.d)+' '+last.d.slice(0,4)):'–'}</b></li>
<li><span>Virker offline</span><b>${offline?'Ja':'Ikke endnu'}</b></li>
<li><span>Beskyttet mod oprydning</span><b>${persisted===true?'Ja':persisted===false?'Nej (tag backup)':'Ukendt'}</b></li>
</ul></div>
<div class="box"><h3>Backup</h3><p>Eksportér gemmer alle logs og dine opvarmningsvalg i én JSON-fil. Gem den i Filer, iCloud, Google Drev eller send den til dig selv.</p>
<button class="btn" type="button" data-export="1">Eksportér backup</button></div>
<div class="box"><h3>Gendan</h3><p>Vælg en backup-fil. Logs fra filen lægges sammen med dem, der allerede er på telefonen – intet bliver dobbelt.</p>
<label class="btn ghost" for="importfile">Importér fra fil</label><input id="importfile" type="file" accept="application/json,.json" hidden></div>
<div class="box"><h3>Slet alle data</h3><p>Fjerner alle logs og valg fra denne telefon. Det kan ikke fortrydes, så tag en backup først.</p>
<button class="btn danger" type="button" data-wipe="1">Slet alle data</button></div>
<span id="setmsg" role="status">${esc(keep)}</span>`;
}
function setMsg(t){const m=$('#setmsg');if(m)m.textContent=t;toast(t)}
async function exportData(){
  const data={app:'hockeystyrke',version:1,exported:new Date().toISOString(),wu:wuSel,logs:logs.slice().sort((a,b)=>a.t-b.t)};
  const name=`hockeystyrke-backup-${today()}.json`,text=JSON.stringify(data,null,1);
  const file=new File([text],name,{type:'application/json'});
  if(matchMedia('(pointer:coarse)').matches&&navigator.canShare&&navigator.canShare({files:[file]})){
    try{await navigator.share({files:[file],title:'Hockeystyrke backup'});setMsg(`Backup med ${logs.length} logs er klar.`);return}
    catch(err){if(err&&err.name==='AbortError')return}
  }
  const url=URL.createObjectURL(file),a=document.createElement('a');
  a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),4000);
  setMsg(`Backup med ${logs.length} logs er gemt som ${name}.`);
}
function cleanLog(l){
  if(!l||typeof l!=='object'||!EX.some(e=>e.id===l.ex)||!Array.isArray(l.s))return null;
  const d=String(l.d||'');if(!/^\d{4}-\d{2}-\d{2}$/.test(d))return null;
  const s=l.s.filter(x=>Array.isArray(x)).map(x=>[num(x[0]),num(x[1])]).filter(x=>x[1]>0).slice(0,10);
  if(!s.length)return null;
  const t=+l.t||Date.parse(d)||Date.now();
  return {id:typeof l.id==='string'&&l.id?l.id.slice(0,40):newId(),ex:l.ex,d,t,s};
}
async function importFile(f){
  if(!f)return;
  let data;
  try{data=JSON.parse(await f.text())}catch(err){setMsg('Filen kunne ikke læses. Er det en backup fra Hockeystyrke?');return}
  const raw=Array.isArray(data)?data:data&&Array.isArray(data.logs)?data.logs:null;
  if(!raw){setMsg('Filen indeholder ingen logs fra Hockeystyrke.');return}
  const L=raw.map(cleanLog).filter(Boolean);
  if(!L.length){setMsg('Der var ingen gyldige logs i filen.');return}
  const have=new Set(logs.map(l=>l.id)),fresh=L.filter(l=>!have.has(l.id)).length;
  const byId=new Map(logs.map(l=>[l.id,l]));L.forEach(l=>byId.set(l.id,l));logs=[...byId.values()];
  if(data&&data.wu&&WU.A[data.wu.A]&&WU.B[data.wu.B]){wuSel={A:+data.wu.A,B:+data.wu.B};if(mode==='idb')idb.set('wu',wuSel).catch(()=>{})}
  try{if(mode==='idb')await idb.putMany(L)}catch(err){setMsg('Import mislykkedes – prøv igen.');return}
  refresh();
  setMsg(`Importerede ${L.length} logs (${fresh} nye).`);
}
async function wipe(){
  if(!confirm('Slet ALLE logs og valg fra denne telefon?\n\nDet kan ikke fortrydes. Tag en backup først, hvis du vil kunne gendanne.'))return;
  try{if(mode==='idb')await idb.clear()}catch(err){setMsg('Kunne ikke slette – prøv igen.');return}
  logs=[];lastDel=null;wuSel={A:0,B:0};openD.clear();Object.keys(drafts).forEach(k=>delete drafts[k]);
  refresh();setMsg('Alle data er slettet.');
}

/* ---------- Toast ---------- */
let toastT=0;
function toast(t,btn,fn){
  const el=$('#toast');el.innerHTML=esc(t)+(btn?`<button type="button">${esc(btn)}</button>`:'');
  if(btn)el.querySelector('button').onclick=fn;
  el.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>el.classList.remove('on'),btn?10000:3200);
}

/* ---------- Navigation ---------- */
let navigated=false,listY=0;
function goBack(){
  if(navigated)history.back();
  else location.replace(location.pathname+location.search+'#');
}
function route(){
  const h=location.hash,m=h.match(/^#ex-(\w+)$/),e=m&&EX.find(x=>x.id===m[1]);
  const wasList=!document.body.classList.contains('det')&&!document.body.classList.contains('set');
  if(wasList)listY=scrollY;
  document.body.classList.remove('det','set');
  if(e){
    cur=e.id;lastDel=null;openD.add(e.day);
    $('#settings').innerHTML='';
    document.body.classList.add('det');renderDetail();scrollTo(0,0);
  }else if(h==='#indstillinger'){
    detFig=null;animate();ro.disconnect();$('#detail').innerHTML='';
    document.body.classList.add('set');renderSettings();scrollTo(0,0);
  }else{
    detFig=null;animate();ro.disconnect();$('#detail').innerHTML='';$('#settings').innerHTML='';
    if(!wasList){renderList();scrollTo(0,listY)}
  }
}
addEventListener('hashchange',()=>{navigated=true;route()});

/* ---------- Hændelser ---------- */
function onDraft(ev){
  const inp=ev.target.closest('input[data-k],input[data-r]');if(!inp)return;
  const id=inp.closest('[data-id]').dataset.id,key=inp.dataset.k!=null?'k'+inp.dataset.k:'r'+inp.dataset.r;
  (drafts[id]||(drafts[id]={}))[key]=inp.value;
}
$('#list').addEventListener('input',onDraft);
$('#detail').addEventListener('input',onDraft);
$('#list').addEventListener('click',ev=>{
  const w=ev.target.closest('[data-wu]');
  if(w){const[d,i]=w.dataset.wu.split(':');wuSel[d]=+i;
    w.parentNode.querySelectorAll('[data-wu]').forEach(x=>x.setAttribute('aria-checked',x===w));
    $(`[data-wl="${d}"]`).innerHTML=wuList(d);
    if(mode==='idb')idb.set('wu',wuSel).catch(()=>{});
    return}
  const b=ev.target.closest('[data-sv]');if(!b||!ready)return;
  const tr=b.closest('tr'),e=EX.find(x=>x.id===b.dataset.sv),ok=tr.querySelector('.ok'),s=readSets(tr,e);
  if(!s.length){ok.textContent='Udfyld mindst ét sæt';return}
  delete drafts[e.id];
  saveLog({id:newId(),ex:e.id,d:today(),t:Date.now(),s});
  ok.textContent='Gemt ✓';setTimeout(()=>{if(ok.textContent==='Gemt ✓')ok.textContent=''},2500);
});
$('#detail').addEventListener('click',ev=>{
  if(ev.target.closest('[data-back]')){goBack();return}
  const d=ev.target.closest('[data-del]'),u=ev.target.closest('[data-undo]');
  if(d){const l=logs.find(x=>x.id===d.dataset.del);if(l){lastDel=l;delLog(l)}}
  if(u&&lastDel){const l=lastDel;lastDel=null;saveLog(l)}
});
$('#settings').addEventListener('click',ev=>{
  if(ev.target.closest('[data-back]')){goBack();return}
  if(ev.target.closest('[data-export]'))exportData();
  if(ev.target.closest('[data-wipe]'))wipe();
});
$('#settings').addEventListener('change',ev=>{
  if(ev.target.id==='importfile'){const f=ev.target.files[0];ev.target.value='';importFile(f)}
});
// Enter i et felt hopper videre i stedet for at sende formularen for tidligt
document.addEventListener('keydown',ev=>{
  if(ev.key!=='Enter'||!ev.target.matches('input[data-k],input[data-r]'))return;
  const all=[...ev.target.closest('tr,form').querySelectorAll('input[data-k],input[data-r]')],i=all.indexOf(ev.target);
  if(i<all.length-1){ev.preventDefault();all[i+1].focus()}
});

/* ---------- Opstart ---------- */
function enable(){
  ready=true;
  if(document.body.classList.contains('det'))document.querySelectorAll('#detail .save').forEach(x=>x.disabled=false);
  renderList();refresh();
}
async function initStore(){
  try{
    const[all,wu,open]=await Promise.all([idb.all(),idb.get('wu'),idb.get('open')]);
    mode='idb';
    logs=(all||[]).filter(x=>x&&x.ex&&Array.isArray(x.s));
    if(wu&&WU.A[wu.A]&&WU.B[wu.B])wuSel=wu;
    if(Array.isArray(open))open.forEach(d=>DAYS[d]&&openD.add(d));
  }catch(err){mode='mem';logs=[]}
  enable();
  if(navigator.storage&&navigator.storage.persist){
    try{persisted=await navigator.storage.persisted();if(!persisted)persisted=await navigator.storage.persist()}catch(err){}
  }
}

renderList();route();initStore();

if('serviceWorker' in navigator){
  const hadController=!!navigator.serviceWorker.controller;
  addEventListener('load',()=>{navigator.serviceWorker.register('service-worker.js').catch(()=>{})});
  navigator.serviceWorker.addEventListener('controllerchange',()=>{
    if(hadController)toast('Ny version af appen er klar.','Genindlæs',()=>location.reload());
    if(document.body.classList.contains('set'))renderSettings();
  });
}
})();
