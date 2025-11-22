
const sideMenu = document.getElementById('sideMenu');
const menuBtn = document.getElementById('menuBtn');
const mealsRow = document.getElementById('mealsRow');
const listSection = document.getElementById('listSection');
const detailSection = document.getElementById('detailSection');
const dataDiv = document.getElementById('data');


function toggleMenu(){
  sideMenu.classList.toggle('open');
}
menuBtn.addEventListener('click', toggleMenu);




function loadHome(){
  detailSection.classList.add('hidden');
  listSection.classList.remove('hidden');
  getMeals();
}


const API = 'https://www.themealdb.com/api/json/v1/1/';




async function getMeals(){
  try{
    const res = await fetch(`${API}search.php?s=`);
    const data = await res.json();
    if (!data.meals) {
      mealsRow.innerHTML = '<p>لا توجد وجبات الآن.</p>';
      return;
    }
    displayMeals(data.meals.slice(0,12)); 
    
    
  }catch(err){
    console.error(err);
    mealsRow.innerHTML = '<p>حدث خطأ فى الاتصال بالـ API</p>';
  }
}




function displayMeals(meals){
  detailSection.classList.add('hidden');
  listSection.classList.remove('hidden');

  let html = '';
  meals.forEach(meal => {
    html += `
      <div class="meal" onclick="getMealDetails('${meal.idMeal}')">
        <img src="${meal.strMealThumb}" alt="${escapeHtml(meal.strMeal)}">
        <div class="meal-layer">${escapeHtml(meal.strMeal)}</div>
      </div>
    `;
  });
  mealsRow.innerHTML = html;
}


async function getMealDetails(id){
  try{
    const res = await fetch(`${API}lookup.php?i=${id}`);
    const data = await res.json();
    if (!data.meals) return;
    displayMealDetails(data.meals[0]);
  }catch(err){
    console.error(err);
  }
}


function displayMealDetails(meal){

  let ingredientsHtml = '';
  for (let i=1;i<=20;i++){
    const ing = meal[`strIngredient${i}`];
    const meas = meal[`strMeasure${i}`];
    if (ing && ing.trim()){
      ingredientsHtml += `<div class="tag">${escapeHtml(meas ? meas.trim() : '')} ${escapeHtml(ing.trim())}</div>`;
    }
  }


  let tagsHtml = '';
  if (meal.strTags){
    const tags = meal.strTags.split(',');
    tagsHtml = tags.map(t => `<div class="tag">${escapeHtml(t)}</div>`).join('');
  }

  const source = meal.strSource ? meal.strSource : '#';
  const youtube = meal.strYoutube ? meal.strYoutube : '#';

  const html = `
    <div class="details-container">
      <div class="details-left">
        <img src="${meal.strMealThumb}" alt="${escapeHtml(meal.strMeal)}">
        <h2>${escapeHtml(meal.strMeal)}</h2>
      </div>

      <div class="details-right">
        <h3>Instructions</h3>
        <p>${escapeHtml(meal.strInstructions || 'No instructions')}</p>

        <h3>Area : <span>${escapeHtml(meal.strArea || '—')}</span></h3>
        <h3>Category : <span>${escapeHtml(meal.strCategory || '—')}</span></h3>

        <h3>Recipes :</h3>
        <div class="tag-list">${ingredientsHtml}</div>

        <h3>Tags :</h3>
        <div class="tag-list">${tagsHtml}</div>

        <a class="btn source" href="${source}" target="_blank" rel="noopener">Source</a>
        <a class="btn you" href="${youtube}" target="_blank" rel="noopener">YouTube</a>
      </div>
    </div>
  `;

  dataDiv.innerHTML = html;

  detailSection.classList.remove('hidden');
  listSection.classList.add('hidden');

  sideMenu.classList.remove('open');
}


async function loadCategories(){
  try{
    const res = await fetch(`${API}categories.php`);
    const data = await res.json();
    if(!data.categories) return;
    const html = data.categories.map(cat => {
      return `
        <div class="meal" onclick="getCategoryMeals('${cat.strCategory}')">
          <img src="${cat.strCategoryThumb}" alt="${escapeHtml(cat.strCategory)}">
          <div class="meal-layer">${escapeHtml(cat.strCategory)}</div>
        </div>
      `;
    }).join('');
    mealsRow.innerHTML = html;
    listSection.classList.remove('hidden');
    detailSection.classList.add('hidden');
  }catch(err){ console.error(err); }
}

async function getCategoryMeals(cat){
  try{
    const res = await fetch(`${API}filter.php?c=${encodeURIComponent(cat)}`);
    const data = await res.json();
    if(!data.meals) { mealsRow.innerHTML = '<p>لا توجد وجبات</p>'; return; }
    displayMeals(data.meals);
  }catch(err){ console.error(err); }
}


async function loadArea(){
  try{
    const res = await fetch(`${API}list.php?a=list`);
    const data = await res.json();
    if(!data.meals) return;
    const html = data.meals.map(a => {
      return `
        <div class="meal" onclick="getAreaMeals('${a.strArea}')">
          <img src="https://cdn-icons-png.flaticon.com/512/684/684908.png" alt="${escapeHtml(a.strArea)}">
          <div class="meal-layer">${escapeHtml(a.strArea)}</div>
        </div>
      `;
    }).join('');
    mealsRow.innerHTML = html;
    listSection.classList.remove('hidden');
    detailSection.classList.add('hidden');
  }catch(err){ console.error(err); }
}

async function getAreaMeals(area){
  try{
    const res = await fetch(`${API}filter.php?a=${encodeURIComponent(area)}`);
    const data = await res.json();
    if(!data.meals) { mealsRow.innerHTML = '<p>لا توجد وجبات</p>'; return; }
    displayMeals(data.meals);
  }catch(err){ console.error(err); }
}


async function loadIngredients(){
  try{
    const res = await fetch(`${API}list.php?i=list`);
    const data = await res.json();
    if(!data.meals) return;

    const html = data.meals.slice(0,40).map(i => {
      return `
        <div class="meal" onclick="getIngredientMeals('${i.strIngredient}')">
          <img src="https://cdn-icons-png.flaticon.com/512/706/706164.png" alt="${escapeHtml(i.strIngredient)}">
          <div class="meal-layer">${escapeHtml(i.strIngredient)}</div>
        </div>
      `;
    }).join('');
    mealsRow.innerHTML = html;
    listSection.classList.remove('hidden');
    detailSection.classList.add('hidden');
  }catch(err){ console.error(err); }
}

async function getIngredientMeals(ing){
  try{
    const res = await fetch(`${API}filter.php?i=${encodeURIComponent(ing)}`);
    const data = await res.json();
    if(!data.meals) { mealsRow.innerHTML = '<p>لا توجد وجبات</p>'; return; }
    displayMeals(data.meals);
  }catch(err){ console.error(err); }
}


function loadSearch(){
  detailSection.classList.add('hidden');
  listSection.classList.remove('hidden');

  mealsRow.innerHTML = `
    <div style="grid-column:1/-1; display:flex; gap:12px; flex-wrap:wrap; margin-bottom:14px;">
      <input id="searchName" placeholder="Search by name" style="flex:1; padding:10px; border-radius:8px; border:1px solid #ccc; font-size:16px;">
      <input id="searchLetter" maxlength="1" placeholder="Search by first letter" style="width:140px; padding:10px; border-radius:8px; border:1px solid #ccc; font-size:16px;">
    </div>
    <div id="searchResults" style="grid-column:1/-1;"></div>
  `;

  const nameInput = document.getElementById('searchName');
  const letterInput = document.getElementById('searchLetter');
  const resultsDiv = document.getElementById('searchResults');

  let timeout = null;
  nameInput.addEventListener('input', (e) => {
    clearTimeout(timeout);
    timeout = setTimeout(()=> searchByName(e.target.value, resultsDiv), 400);
  });

  letterInput.addEventListener('input', (e) => {
    const v = e.target.value.trim();
    if (v && v.length === 1){
      searchByLetter(v, resultsDiv);
    }
  });
}

async function searchByName(term, outDiv){
  if(!term) { outDiv.innerHTML = ''; return; }
  try{
    const res = await fetch(`${API}search.php?s=${encodeURIComponent(term)}`);
    const data = await res.json();
    if(!data.meals) { outDiv.innerHTML = '<p>لا نتائج</p>'; return; }
    outDiv.innerHTML = data.meals.map(m => `
      <div class="meal" onclick="getMealDetails('${m.idMeal}')">
        <img src="${m.strMealThumb}">
        <div class="meal-layer">${escapeHtml(m.strMeal)}</div>
      </div>
    `).join('');
  }catch(err){ console.error(err); }
}

async function searchByLetter(letter, outDiv){
  try{
    const res = await fetch(`${API}search.php?f=${encodeURIComponent(letter)}`);
    const data = await res.json();
    if(!data.meals) { outDiv.innerHTML = '<p>لا نتائج</p>'; return; }
    outDiv.innerHTML = data.meals.map(m => `
      <div class="meal" onclick="getMealDetails('${m.idMeal}')">
        <img src="${m.strMealThumb}">
        <div class="meal-layer">${escapeHtml(m.strMeal)}</div>
      </div>
    `).join('');
  }catch(err){ console.error(err); }
}




function openContact(){
  detailSection.classList.add('hidden');
  listSection.classList.remove('hidden');
  mealsRow.innerHTML = `
    <div style="grid-column:1/-1; padding:20px; background:#fff; border-radius:10px; box-shadow:0 6px 18px rgba(0,0,0,.08)">
      <h2>Contact Us</h2>
      <p>صفحة لإضافة رسالة أو تفاصيل تواصل — ضع هنا أي نموذج تحتاجه.</p>
    </div>
  `;
}


function escapeHtml(str){
  if(!str) return '';
  return String(str)
    .replace(/</g, '&lt;')
    }
      
      
     
     
function openContact() {
  document.getElementById("mainContent").innerHTML = `
    <div class="contact-container">
      <h2>Contact Us</h2>
      <form id="contactForm" novalidate>
        <input id="nameInput" type="text" placeholder="Name" />
        <p class="error" id="nameError">Name must be at least 3 letters</p>

        <input id="emailInput" type="email" placeholder="Email" />
        <p class="error" id="emailError">Invalid email</p>

        <input id="phoneInput" type="text" placeholder="Phone (numbers only)" />
        <p class="error" id="phoneError">Invalid phone</p>

        <input id="ageInput" type="number" placeholder="Age" />
        <p class="error" id="ageError">Age must be 16–60</p>

        <input id="passInput" type="password" placeholder="Password" />
        <p class="error" id="passError">Min 8 chars, uppercase, lowercase, number, symbol</p>

        <input id="repassInput" type="password" placeholder="Re-enter Password" />
        <p class="error" id="repassError">Passwords do not match</p>

        <button id="submitBtn" disabled>Submit</button>
      </form>
    </div>
  `;
  

  setupValidation();
}


function setupValidation() {
  const nameInput = document.getElementById("nameInput");
  const emailInput = document.getElementById("emailInput");
  const phoneInput = document.getElementById("phoneInput");
  const ageInput = document.getElementById("ageInput");
  const passInput = document.getElementById("passInput");
  const repassInput = document.getElementById("repassInput");
  const submitBtn = document.getElementById("submitBtn");
  const form = document.getElementById("contactForm");

  
  const nameRe = /^[A-Za-z\u0600-\u06FF ]{3,}$/; 
  
  
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phoneRe = /^[0-9]{7,15}$/;
  const passRe = /^(?=.[A-Z])(?=.[a-z])(?=.\d)(?=.[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,}$/;

  function show(id, ok) {
    document.getElementById(id).style.display = ok ? "none" : "block";
  }

  function validateAll() {
    const nameValid = nameRe.test(nameInput.value.trim());
    show("nameError", nameValid);

    const emailValid = emailRe.test(emailInput.value.trim());
    show("emailError", emailValid);

    const phoneValid = phoneRe.test(phoneInput.value.trim());
    show("phoneError", phoneValid);

    const ageVal = Number(ageInput.value);
    const ageValid = !isNaN(ageVal) && ageVal >= 16 && ageVal <= 60;
    show("ageError", ageValid);

    const passValid = passRe.test(passInput.value);
    show("passError", passValid);

    const repassValid = passInput.value === repassInput.value && passInput.value.length > 0;
    show("repassError", repassValid);

    const allGood = nameValid && emailValid && phoneValid && ageValid && passValid && repassValid;

    
    submitBtn.disabled = !allGood;
    if (allGood) submitBtn.classList.add("enabled"); else submitBtn.classList.remove("enabled");

    return allGood;
  }

  
  [nameInput, emailInput, phoneInput, ageInput, passInput, repassInput].forEach(el => {
    el.addEventListener("input", validateAll);
  });

  
  
  form.addEventListener("submit", function(e) {
    e.preventDefault();
    if (!validateAll()) return;
    
    
    
    alert("Form submitted! (هنا تحط الAPI أو ما تحب)");
  });

  
  validateAll();
}
getMeals()