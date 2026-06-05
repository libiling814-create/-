// 火锅菜式数据：可按你的宴会需求自行增删。
const MENU = [
  { id: 'beef_roll', name: '肥牛卷', category: '肉类', unit: '约250g/人气票', note: '经典必备' },
  { id: 'lamb_roll', name: '羊肉卷', category: '肉类', unit: '约250g/人气票', note: '适合麻辣锅' },
  { id: 'pork_belly', name: '五花肉片', category: '肉类', unit: '约200g/人气票', note: '香煎或涮煮皆可' },
  { id: 'chicken', name: '鸡腿肉', category: '肉类', unit: '约180g/人气票', note: '嫩滑耐煮' },
  { id: 'shrimp', name: '鲜虾', category: '海鲜', unit: '约4-6只/人气票', note: '注意海鲜过敏' },
  { id: 'fish_fillet', name: '鱼片', category: '海鲜', unit: '约180g/人气票', note: '建议最后下锅' },
  { id: 'squid', name: '鱿鱼花', category: '海鲜', unit: '约150g/人气票', note: '脆爽口感' },
  { id: 'fish_ball', name: '鱼丸', category: '丸滑', unit: '约5颗/人气票', note: '儿童友好' },
  { id: 'beef_ball', name: '牛肉丸', category: '丸滑', unit: '约5颗/人气票', note: '弹牙饱腹' },
  { id: 'shrimp_paste', name: '虾滑', category: '丸滑', unit: '约120g/人气票', note: '火锅高人气' },
  { id: 'tofu', name: '豆腐', category: '豆制品', unit: '约半盒/人气票', note: '吸汤入味' },
  { id: 'tofu_skin', name: '腐竹 / 豆皮', category: '豆制品', unit: '约80g/人气票', note: '建议提前泡发' },
  { id: 'quail_egg', name: '鹌鹑蛋', category: '豆制品', unit: '约4颗/人气票', note: '适合番茄锅' },
  { id: 'lettuce', name: '生菜', category: '蔬菜', unit: '约半颗/人气票', note: '清爽解腻' },
  { id: 'spinach', name: '菠菜', category: '蔬菜', unit: '约150g/人气票', note: '快速烫熟' },
  { id: 'corn', name: '玉米', category: '蔬菜', unit: '约半根/人气票', note: '增加甜味' },
  { id: 'lotus_root', name: '莲藕片', category: '蔬菜', unit: '约150g/人气票', note: '脆爽耐煮' },
  { id: 'enoki', name: '金针菇', category: '菌菇', unit: '约1把/人气票', note: '经典菌菇' },
  { id: 'shiitake', name: '香菇', category: '菌菇', unit: '约5朵/人气票', note: '增香' },
  { id: 'oyster_mushroom', name: '平菇', category: '菌菇', unit: '约150g/人气票', note: '耐煮' },
  { id: 'instant_noodle', name: '方便面', category: '主食', unit: '约半包/人气票', note: '收尾主食' },
  { id: 'udon', name: '乌冬面', category: '主食', unit: '约半包/人气票', note: '番茄锅好搭' },
  { id: 'vermicelli', name: '粉丝', category: '主食', unit: '约60g/人气票', note: '吸汤' },
  { id: 'sesame_sauce', name: '芝麻酱', category: '蘸料', unit: '约40g/人气票', note: '北方风味' },
  { id: 'garlic_oil', name: '蒜蓉香油', category: '蘸料', unit: '约30ml/人气票', note: '川渝风味' },
  { id: 'cilantro', name: '香菜葱花', category: '蘸料', unit: '按需准备', note: '注意忌口' }
];

// 可选：跨设备收集需要 Firebase Firestore。填入 config 后将自动启用云端模式。
// 1. 在 Firebase 创建项目；2. 开启 Firestore；3. 把 Web app config 填到下方。
const FIREBASE_CONFIG = null;
// 示例：
// const FIREBASE_CONFIG = {
//   apiKey: 'xxx', authDomain: 'xxx.firebaseapp.com', projectId: 'xxx',
//   storageBucket: 'xxx.appspot.com', messagingSenderId: 'xxx', appId: 'xxx'
// };

const STORAGE_KEY = 'hotpot-party-responses-v1';
let responses = [];
let activeCategory = '全部';
let firestoreDb = null;

const $ = (selector) => document.querySelector(selector);
const menuList = $('#menuList');
const categoryTabs = $('#categoryTabs');
const form = $('#guestForm');

async function initFirebaseIfConfigured() {
  if (!FIREBASE_CONFIG) return false;
  try {
    const { initializeApp } = await import('https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js');
    const { getFirestore, collection, onSnapshot, setDoc, doc } = await import('https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js');
    const app = initializeApp(FIREBASE_CONFIG);
    firestoreDb = { db: getFirestore(app), collection, onSnapshot, setDoc, doc };
    $('#storageStatus').textContent = '云端收集模式';
    return true;
  } catch (error) {
    console.warn('Firebase 初始化失败，已回退本地模式：', error);
    return false;
  }
}

function getCategories() {
  return ['全部', ...new Set(MENU.map(item => item.category))];
}

function renderCategories() {
  categoryTabs.innerHTML = '';
  getCategories().forEach(category => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = category;
    button.className = category === activeCategory ? 'active' : '';
    button.addEventListener('click', () => {
      activeCategory = category;
      renderCategories();
      renderMenu();
    });
    categoryTabs.appendChild(button);
  });
}

function renderMenu() {
  const keyword = $('#menuSearch').value.trim().toLowerCase();
  menuList.innerHTML = '';
  MENU
    .filter(item => activeCategory === '全部' || item.category === activeCategory)
    .filter(item => !keyword || `${item.name}${item.category}${item.note}`.toLowerCase().includes(keyword))
    .forEach(item => {
      const label = document.createElement('label');
      label.className = 'menu-item';
      label.innerHTML = `
        <input type="checkbox" name="dishes" value="${item.id}">
        <span><strong>${item.name}</strong><span>${item.category} · ${item.note}</span></span>
      `;
      menuList.appendChild(label);
    });
}

function loadLocalResponses() {
  responses = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  renderSummary();
}

function saveLocalResponse(response) {
  responses = responses.filter(item => item.name !== response.name);
  responses.push(response);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(responses));
  renderSummary();
}

async function saveCloudResponse(response) {
  const { db, setDoc, doc } = firestoreDb;
  await setDoc(doc(db, 'hotpotPartyResponses', response.name), response);
}

function watchCloudResponses() {
  const { db, collection, onSnapshot } = firestoreDb;
  onSnapshot(collection(db, 'hotpotPartyResponses'), snapshot => {
    responses = snapshot.docs.map(doc => doc.data());
    renderSummary();
  });
}

function selectedDishNames(ids) {
  return ids.map(id => MENU.find(item => item.id === id)?.name).filter(Boolean);
}

function renderSummary() {
  $('#submissionCount').textContent = responses.length;
  $('#attendingCount').textContent = responses.filter(r => r.attendance === '参加').reduce((sum, r) => sum + Number(r.headcount || 1), 0);
  $('#maybeCount').textContent = responses.filter(r => r.attendance === '待定').length;
  $('#declinedCount').textContent = responses.filter(r => r.attendance === '不参加').length;

  const dishVotes = new Map();
  responses.filter(r => r.attendance !== '不参加').forEach(response => {
    response.dishes.forEach(id => dishVotes.set(id, (dishVotes.get(id) || 0) + Number(response.headcount || 1)));
  });

  const shoppingList = [...dishVotes.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([id, count]) => ({ ...MENU.find(item => item.id === id), count }));

  $('#shoppingList').innerHTML = shoppingList.length
    ? shoppingList.map(item => `
      <div class="shopping-item">
        <span><strong>${item.name}</strong><br><small>${item.unit}</small></span>
        <strong>${item.count} 票</strong>
      </div>`).join('')
    : '<div class="empty">暂无菜式选择。</div>';

  $('#responses').innerHTML = responses.length
    ? responses.slice().reverse().map(response => `
      <article class="response-card">
        <h4>${response.name} · ${response.attendance} · ${response.headcount || 1}人</h4>
        <p>口味：${response.spiceLevel || '未填写'}</p>
        <p>菜式：${selectedDishNames(response.dishes).join('、') || '未选择'}</p>
        <p>备注：${response.notes || '无'}</p>
      </article>`).join('')
    : '<div class="empty">还没有宾客提交。</div>';
}

function downloadFile(filename, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function exportCsv() {
  const header = ['姓名', '是否参加', '人数', '口味', '菜式', '备注', '提交时间'];
  const rows = responses.map(r => [
    r.name, r.attendance, r.headcount, r.spiceLevel,
    selectedDishNames(r.dishes).join('、'), r.notes, r.createdAt
  ]);
  const csv = [header, ...rows].map(row => row.map(cell => `"${String(cell || '').replaceAll('"', '""')}"`).join(',')).join('\n');
  downloadFile('hotpot-responses.csv', `\ufeff${csv}`, 'text/csv;charset=utf-8');
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const formData = new FormData(form);
  const response = {
    name: formData.get('guestName').trim(),
    attendance: formData.get('attendance'),
    headcount: Number(formData.get('headcount') || 1),
    spiceLevel: formData.get('spiceLevel'),
    notes: formData.get('notes').trim(),
    dishes: formData.getAll('dishes'),
    createdAt: new Date().toISOString()
  };

  if (!response.name) return alert('请先填写姓名。');
  if (firestoreDb) await saveCloudResponse(response);
  else saveLocalResponse(response);

  alert('提交成功！主人已经可以在汇总区查看。');
});

$('#menuSearch').addEventListener('input', renderMenu);
$('#exportCsv').addEventListener('click', exportCsv);
$('#exportJson').addEventListener('click', () => downloadFile('hotpot-responses.json', JSON.stringify(responses, null, 2), 'application/json'));
$('#clearData').addEventListener('click', () => {
  if (!confirm('确认清空本地演示数据？云端数据请到 Firebase 控制台删除。')) return;
  localStorage.removeItem(STORAGE_KEY);
  loadLocalResponses();
});

renderCategories();
renderMenu();
initFirebaseIfConfigured().then(enabled => {
  if (enabled) watchCloudResponses();
  else loadLocalResponses();
});
