const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const store = {
  get(key, fallback){try{return JSON.parse(localStorage.getItem('fittrack_'+key)) ?? fallback}catch{return fallback}},
  set(key,value){localStorage.setItem('fittrack_'+key,JSON.stringify(value))}
};
let profile=store.get('profile',{name:'Alex Morgan',age:24,height:175,weight:72.4,target:68,level:'Intermediate'});
let water=store.get('water',6), meals=store.get('meals',[
  {name:'Greek yogurt & berries',type:'Breakfast',kcal:320,emoji:'🥣'},
  {name:'Grilled chicken bowl',type:'Lunch',kcal:560,emoji:'🥗'},
  {name:'Almonds & banana',type:'Snack',kcal:210,emoji:'🍌'},
  {name:'Salmon & roasted vegetables',type:'Dinner',kcal:330,emoji:'🍽️'}
]);
let workoutHistory=store.get('history',[
  {name:'Full Body Strength',detail:'Yesterday · Strength',time:'45 min'},
  {name:'Morning Cardio',detail:'Monday · Cardio',time:'30 min'},
  {name:'Core & Stability',detail:'Sunday · Core',time:'20 min'}
]);
let selectedGoal=store.get('goal','Build muscle');
const workouts=[
 {name:'Full Body Strength',category:'Strength',duration:45,level:'Intermediate',sets:'4 sets · 10 reps',emoji:'🏋️',desc:'A balanced strength session for your whole body.'},
 {name:'Morning Cardio Blast',category:'Cardio',duration:25,level:'Beginner',sets:'5 rounds · 3 moves',emoji:'🏃',desc:'Get your heart rate up with an energising cardio session.'},
 {name:'Core & Stability',category:'Core',duration:20,level:'Beginner',sets:'3 sets · 12 reps',emoji:'🧘',desc:'Build a stronger core with controlled movements.'},
 {name:'Upper Body Builder',category:'Strength',duration:40,level:'Intermediate',sets:'4 sets · 8–12 reps',emoji:'💪',desc:'Focus on chest, shoulders, back and arms.'},
 {name:'Home HIIT Circuit',category:'Home',duration:18,level:'Intermediate',sets:'4 rounds · 40 sec',emoji:'⚡',desc:'A quick equipment-free full body workout.'},
 {name:'Leg Day Essentials',category:'Strength',duration:35,level:'Advanced',sets:'4 sets · 10 reps',emoji:'🦵',desc:'Train your lower body with foundational movements.'},
 {name:'Low Impact Walk',category:'Cardio',duration:30,level:'Beginner',sets:'Steady pace',emoji:'🚶',desc:'A gentle cardio option for active recovery.'},
 {name:'Abs Finisher',category:'Core',duration:15,level:'Intermediate',sets:'3 rounds · 4 moves',emoji:'🔥',desc:'A focused core finisher to round out your session.'},
 {name:'No-Equipment Workout',category:'Home',duration:22,level:'Beginner',sets:'3 rounds · 5 moves',emoji:'🏠',desc:'Simple movements you can do in a small space.'}
];
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove('show'),2400)}
function updateProfileUI(){
 const first=profile.name.trim().split(/\s+/)[0]||'there',initial=first[0].toUpperCase();
 $('#welcomeName').textContent=first;$('#sideName').textContent=profile.name;$('#profileHeading').textContent=profile.name;
 $('#topAvatar').textContent=initial;$('#profileAvatar').textContent=initial;$('.avatar').textContent=initial;
 $('#nameInput').value=profile.name;$('#ageInput').value=profile.age;$('#heightInput').value=profile.height;
 $('#weightInput').value=profile.weight;$('#targetInput').value=profile.target;$('#levelInput').value=profile.level;
 $('#currentWeightStat').textContent=Number(profile.weight).toFixed(1);$('#targetWeightStat').textContent=Number(profile.target).toFixed(1);
}
function navigate(page){
 $$('.page').forEach(p=>p.classList.toggle('active',p.id===page));
 $$('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.page===page));
 $('#crumb').textContent=({dashboard:'Dashboard',workouts:'Workouts',nutrition:'Nutrition',progress:'My progress',goals:'My goals',profile:'Profile'})[page]||'Dashboard';
 $('#sidebar').classList.remove('open');window.scrollTo({top:0,behavior:'smooth'});
}
$$('.nav-item').forEach(b=>b.addEventListener('click',()=>navigate(b.dataset.page)));
$$('[data-go]').forEach(b=>b.addEventListener('click',()=>navigate(b.dataset.go)));
$('#menuToggle').addEventListener('click',()=>$('#sidebar').classList.toggle('open'));
$('#todayLabel').textContent=new Intl.DateTimeFormat('en',{weekday:'short',month:'short',day:'numeric'}).format(new Date()).toUpperCase();
function workoutCard(w,compact=false){return `<article class="${compact?'recommend-card':'workout-card'}"><div class="workout-visual ${w.category==='Cardio'?'cardio':w.category==='Core'?'core':''}"><span>${w.emoji}</span></div><div class="${compact?'recommend-info':'workout-info'}"><h3>${w.name}</h3><p>${w.desc}</p><div class="card-meta"><span>◷ ${w.duration} min</span><b>${w.level}</b></div>${compact?'':`<div class="card-meta" style="margin-top:8px"><span>${w.sets}</span><span>${w.category}</span></div><button data-workout="${w.name}">Start workout →</button>`}</div></article>`}
function renderWorkouts(filter='All'){$('#workoutGrid').innerHTML=workouts.filter(w=>filter==='All'||w.category===filter).map(w=>workoutCard(w)).join('')}
$('#dashboardWorkouts').innerHTML=[workouts[0],workouts[1],workouts[2]].map(w=>workoutCard(w,true)).join('');
renderWorkouts();
$('#workoutFilters').addEventListener('click',e=>{const b=e.target.closest('[data-filter]');if(!b)return;$$('.filter').forEach(x=>x.classList.toggle('active',x===b));renderWorkouts(b.dataset.filter)});
function openModal(html){$('#modalContent').innerHTML=html;$('#modalBackdrop').classList.add('open')}
function closeModal(){$('#modalBackdrop').classList.remove('open')}
$('#modalClose').addEventListener('click',closeModal);$('#modalBackdrop').addEventListener('click',e=>{if(e.target.id==='modalBackdrop')closeModal()});
let timerInterval=null,remaining=0;
document.addEventListener('click',e=>{
 const start=e.target.closest('[data-workout]');if(start){const w=workouts.find(x=>x.name===start.dataset.workout);remaining=0;openModal(`<p class="eyebrow">YOU'VE GOT THIS</p><h2>${w.name}</h2><p>${w.desc}</p><p><b>${w.sets}</b> · ${w.duration} minutes · ${w.level}</p><div class="timer-display" id="timerDisplay">00:00</div><div class="timer-controls"><button class="outline-btn" id="restStart">Start 60 sec rest</button><button class="primary-btn" id="completeWorkout">Complete workout</button></div>`);$('#restStart').onclick=()=>{clearInterval(timerInterval);remaining=60;updateTimer();timerInterval=setInterval(()=>{remaining--;updateTimer();if(remaining<=0){clearInterval(timerInterval);toast('Rest finished — you’re ready!')}},1000)};$('#completeWorkout').onclick=()=>{clearInterval(timerInterval);workoutHistory.unshift({name:w.name,detail:'Today · '+w.category,time:w.duration+' min'});store.set('history',workoutHistory);store.set('workoutCount',store.get('workoutCount',12)+1);renderHistory();$('#workoutCount').textContent=store.get('workoutCount',13);closeModal();toast('Workout completed. Great work!')}}
});
function updateTimer(){const m=String(Math.floor(remaining/60)).padStart(2,'0'),s=String(remaining%60).padStart(2,'0');const el=$('#timerDisplay');if(el)el.textContent=`${m}:${s}`}
function renderMeals(){const icons={Breakfast:'🥣',Lunch:'🥗',Dinner:'🍽️',Snack:'🍌'};$('#mealList').innerHTML=meals.map((m,i)=>`<div class="meal-item"><div class="meal-emoji">${m.emoji||icons[m.type]||'🍎'}</div><div><strong>${m.name}</strong><small>${m.type}</small></div><b class="meal-kcal">${m.kcal} kcal</b><button class="dots" data-remove-meal="${i}" aria-label="Remove meal">×</button></div>`).join('');const total=meals.reduce((a,m)=>a+Number(m.kcal),0);$('#calorieTotal').textContent=total.toLocaleString();$('#remainingCalories').textContent=Math.max(0,2200-total)+' kcal';$('#calorieProgress').style.width=Math.min(100,total/2200*100)+'%'}
$('#addMealBtn').addEventListener('click',()=>{openModal(`<h2>Add food</h2><p>Log a meal or snack to update your daily nutrition.</p><label>Food name<input id="foodName" placeholder="e.g. Apple and peanut butter"></label><label>Meal type<select id="foodType"><option>Breakfast</option><option>Lunch</option><option>Dinner</option><option>Snack</option></select></label><label>Calories (kcal)<input id="foodKcal" type="number" min="1" placeholder="250"></label><button class="primary-btn" id="saveFood">Add to diary</button>`);$('#saveFood').onclick=()=>{const name=$('#foodName').value.trim(),kcal=Number($('#foodKcal').value);if(!name||kcal<=0){toast('Enter a food name and valid calories');return}const type=$('#foodType').value;meals.push({name,type,kcal,emoji:'🍎'});store.set('meals',meals);renderMeals();closeModal();toast('Food added to your diary') }});
$('#mealList').addEventListener('click',e=>{const b=e.target.closest('[data-remove-meal]');if(!b)return;meals.splice(Number(b.dataset.removeMeal),1);store.set('meals',meals);renderMeals();toast('Meal removed')});
function renderWater(){const cups=$('#waterCups');cups.innerHTML=Array.from({length:12},(_,i)=>`<span class="water-cup" style="--fill:${i<water?'100%':'0%'}"></span>`).join('');const litres=(water*.25).toFixed(2).replace(/0$/,'');$('#hydrationText').textContent=litres;$('#waterStat').textContent=litres;$('#waterProgress').style.width=Math.min(100,water/12*100)+'%'}
$('#addWater').addEventListener('click',()=>{water=Math.min(12,water+1);store.set('water',water);renderWater();toast('250 ml water added')});
function renderHistory(){$('#historyList').innerHTML=workoutHistory.map(h=>`<div class="history-item"><div class="history-icon">✦</div><div><strong>${h.name}</strong><small>${h.detail}</small></div><b>${h.time}</b></div>`).join('')}
$$('.goal-option').forEach(b=>b.addEventListener('click',()=>{$$('.goal-option').forEach(x=>x.classList.toggle('selected',x===b));selectedGoal=b.dataset.goal;$('#selectedGoal').textContent=selectedGoal}));
$('#saveGoals').addEventListener('click',()=>{const steps=Number($('#stepGoal').value),mins=Number($('#timeGoal').value);if(steps<1000||mins<5){toast('Choose a realistic goal');return}store.set('goal',selectedGoal);store.set('targets',{steps,mins});toast('Your goals have been saved')});
$('#profileForm').addEventListener('submit',e=>{e.preventDefault();profile={name:$('#nameInput').value.trim(),age:Number($('#ageInput').value),height:Number($('#heightInput').value),weight:Number($('#weightInput').value),target:Number($('#targetInput').value),level:$('#levelInput').value};if(!profile.name||!profile.age||!profile.height||!profile.weight||!profile.target){toast('Please complete all profile fields');return}store.set('profile',profile);updateProfileUI();$('#profileSaved').textContent='Saved successfully';toast('Profile updated')});
$('#logWeight').addEventListener('click',()=>{openModal(`<h2>Log your weight</h2><p>Record today's measurement. Progress can vary from day to day.</p><label>Weight (kg)<input id="newWeight" type="number" min="25" max="300" step=".1" value="${profile.weight}"></label><button class="primary-btn" id="saveWeight">Save weight</button>`);$('#saveWeight').onclick=()=>{const v=Number($('#newWeight').value);if(v<25||v>300){toast('Enter a valid weight');return}profile.weight=v;store.set('profile',profile);updateProfileUI();closeModal();toast('Weight entry saved') }});
$('#currentWeightStat').textContent=Number(profile.weight).toFixed(1);
$('#workoutCount').textContent=store.get('workoutCount',12);
$('#selectedGoal').textContent=selectedGoal;$$('.goal-option').forEach(b=>b.classList.toggle('selected',b.dataset.goal===selectedGoal));
const targets=store.get('targets',{steps:10000,mins:60});$('#stepGoal').value=targets.steps;$('#timeGoal').value=targets.mins;
updateProfileUI();renderMeals();renderWater();renderHistory();
