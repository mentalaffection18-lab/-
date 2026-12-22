(() => {
const $ = id => document.getElementById(id);
const db = window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY);
const institutes = [
 {id:"iyafit",name:"ИЯФиТ",full:"Институт ядерной физики и технологий",desc:"Там, где атомная энергия встречается с инженерной точностью."},
 {id:"laplaz",name:"ЛаПлаз",full:"Институт лазерных и плазменных технологий",desc:"Лазеры, плазма и технологии, которые звучат как научная фантастика."},
 {id:"ifib",name:"ИФИБ",full:"Инженерно-физический институт биомедицины",desc:"На стыке инженерии, физики и технологий для медицины."},
 {id:"intel",name:"ИНТЭЛ",full:"Институт нанотехнологий в электронике, спинтронике и фотонике",desc:"Мир настолько маленький, что обычная линейка уже не в теме."},
 {id:"iiks",name:"ИИКС",full:"Институт интеллектуальных кибернетических систем",desc:"Искусственный интеллект, кибербезопасность и программная инженерия. Технологии, которые задают правила игры.",featured:true},
 {id:"iftis",name:"ИФТИС",full:"Институт физико-технических интеллектуальных систем",desc:"Робототехника, приборостроение и киберфизические системы."},
 {id:"if teb",name:"ИФТЭБ",full:"Институт финансовых технологий и экономической безопасности",desc:"Финансы, технологии и безопасность в одном флаконе."},
 {id:"imo",name:"ИМО",full:"Институт международных отношений",desc:"Международная повестка, переговоры и связи без границ."},
 {id:"fbiuks",name:"ФБИУКС",full:"Факультет бизнес-информатики и управления комплексными системами",desc:"Бизнес, информатика и управление сложными системами."},
 {id:"vish",name:"ВИШ",full:"Высшая инжиниринговая школа",desc:"Практическая инженерия и работа с реальными задачами."}
];
let user=null, finished=false, selected=null;
function show(id){["screen-home","screen-institutes","screen-result"].forEach(x=>$(x).classList.toggle("hidden",x!==id));window.scrollTo({top:0,behavior:"smooth"});}
function openModal(title,body,buttons){$("modal-title").textContent=title;$("modal-text").textContent=body;$("modal-actions").innerHTML="";buttons.forEach(b=>{const el=document.createElement("button");el.className=b.primary?"modal-primary":"modal-secondary";el.textContent=b.label;el.onclick=()=>{ $("modal").classList.add("hidden");b.action();};$("modal-actions").append(el);});$("modal").classList.remove("hidden");}
async function loadOptions(){
 const {data,error}=await db.rpc("poll_options_with_counts");
 if(error){$("home-status").textContent="Не удалось загрузить варианты. Обнови страницу.";return;}
 const options=data||[];
 $("choices").innerHTML="";
 options.forEach(item=>{
  const b=document.createElement("button");b.className="choice"+(item.option_id==="best"?" choice-gold":"");b.innerHTML=`<span class="choice-icon">${item.option_id==="best"?"✦":"↗"}</span><span class="choice-copy"><b></b><small>${item.option_id==="best"?"МИФИ — лучший вуз мира":"Другой университет"}</small></span><span class="arrow">↗</span>`;
  b.querySelector("b").textContent=item.label;
  b.onclick=()=> item.option_id==="best" ? show("screen-institutes") : finish("poor",null,"other");
  $("choices").append(b);
 });
}
function renderInstitutes(){
 $("institutes").innerHTML="";
 institutes.forEach(inst=>{
  const b=document.createElement("button");b.className="institute"+(inst.featured?" institute-featured":"");
  b.innerHTML=`<span class="institute-top"><span class="institute-name"></span>${inst.featured?'<span class="featured-mark">✦</span>':""}</span><span class="institute-full"></span><span class="institute-desc"></span>`;
  b.querySelector(".institute-name").textContent=inst.name;b.querySelector(".institute-full").textContent=inst.full;b.querySelector(".institute-desc").textContent=inst.desc;
  b.onclick=()=>chooseInstitute(inst);$("institutes").append(b);
 });
}
function chooseInstitute(inst){
 selected=inst;
 if(inst.id==="iiks"){finish("cool",inst.name,"legend");return;}
 openModal("Точно не ИИКС???","Ты уверен в своём выборе? ИИКС всё ещё ждёт.",[
  {label:"Вернуться к институтам",action:()=>{}},
  {label:"Точно",primary:true,action:()=>{if(inst.id==="fbiuks")askVera(inst);else if(inst.id==="laplaz")finish("poor",inst.name,"laplaz");else finish("okay",inst.name,"institute");}}
 ]);
}
function askVera(inst){
 openModal("Тебя зовут Вера?","Вопрос исключительно для статистики. Честно-честно.",[
  {label:"Нет",action:()=>finish("okay",inst.name,"institute")},
  {label:"Да",primary:true,action:()=>finish("cool",inst.name,"vera")}
 ]);
}
async function finish(category,institute,kind){
 if(finished)return;finished=true;
 const {error}=await db.from("votes").insert({user_id:user.id,choice:category,institute:institute});
 if(error){finished=false;alert(error.code==="23505"?"Твой голос уже учтён.":"Не удалось записать результат. Обнови страницу и попробуй снова.");return;}
 if(kind==="legend"){$("result-symbol").textContent="✦";$("result-title").textContent="ЧЕЛИК, ТЫ ЛЕГЕНДА";$("result-message").textContent="Ты сделал самый правильный выбор в своей жизни. ИИКС — это сильно."; }
 else if(kind==="vera"){$("result-symbol").textContent="✦";$("result-title").textContent="ВЕРА, ЭТО ТВОЙ ЗНАК";$("result-message").textContent="Выбор принят. Вера знает, что делает."; }
 else if(kind==="laplaz"){$("result-symbol").textContent="…";$("result-title").textContent="КАПЕЦ, ТЫ СТРАННЫЙ ЧЕЛ";$("result-message").textContent="ЛаПлаз? Ну ладно. Народный рейтинг всё запомнит."; }
 else if(kind==="other"){$("result-symbol").textContent="↗";$("result-title").textContent="ТЫ СТРАННЫЙ ЧЕЛ";$("result-message").textContent="Выбрать другой вуз на сайте МИФИ — смелый ход. Голос записан."; }
 else {$("result-symbol").textContent="✓";$("result-title").textContent="ВЫБОР ПРИНЯТ";$("result-message").textContent=`Ты выбрал ${institute}. Всё же МИФИ — одна большая семья.`;}
 await showResults();show("screen-result");
}
async function showResults(){
 const {data,error}=await db.rpc("outcome_totals");if(error)return;
 const t=data?.[0]||{cool:0,okay:0,poor:0,total:0};
 const rows=[["cool","Крутые челики","cool"],["okay","Ну пойдёт, всё же в МИФИ","okay"],["poor","Нищета","poor"]];
 $("result-total").textContent=`${t.total} голосов`;$("outcome-results").innerHTML="";
 rows.forEach(([key,label,cls])=>{const n=Number(t[key]),p=t.total?Math.round(n/Number(t.total)*100):0;const row=document.createElement("div");row.className="result-row";row.innerHTML=`<div class="result-label"><span>${label}</span><b>${n} · ${p}%</b></div><div class="track"><div class="bar ${cls}" style="width:${p}%"></div></div>`;$("outcome-results").append(row);});
}
async function init(){
 const {data:{session}}=await db.auth.getSession();if(!session){const {error}=await db.auth.signInAnonymously();if(error){$("home-status").textContent="Не удалось начать голосование. Попробуй позже.";return;}}
 const {data:{user:u}}=await db.auth.getUser();user=u;
 const {data:existing}=await db.from("votes").select("choice").eq("user_id",user.id).maybeSingle();
 if(existing){$("home-status").textContent="Твой голос уже учтён. Вот текущий результат.";await showResults();show("screen-result");$("result-title").textContent="ТВОЙ ГОЛОС УЖЕ УЧТЁН";$("result-message").textContent="Повторно проголосовать нельзя.";return;}
 renderInstitutes();await loadOptions();
}
$("proposal-form").addEventListener("submit",async e=>{e.preventDefault();const input=$("proposal-label"),label=input.value.trim(),btn=$("proposal-submit");if(label.length<2||label.length>70)return;btn.disabled=true;$("proposal-status").textContent="Отправляем на модерацию…";const {error}=await db.from("poll_proposals").insert({label});btn.disabled=false;if(error){$("proposal-status").textContent="Не удалось отправить. Попробуй позже.";}else{input.value="";$("proposal-status").textContent="Предложение отправлено! Оно появится после одобрения модератором."; }});
init();
})();