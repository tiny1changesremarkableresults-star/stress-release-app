/* ============================================================
   STRESS BOXING - Application Logic v3
   Full Battle System + Juice + Meta-game
   ============================================================ */

// ============================================================
// State
// ============================================================
const gameState = {
    currentScreen: 'login',
    user: null,
    targetName: '',
    selectedAvatar: null,
    round: 1,
    hp: 100,
    maxHp: 100,
    baseHp: 100,
    combo: 0,
    maxCombo: 0,
    battleActive: false,
    introPlayed: false,
    lastAttackTime: 0,
    attackCooldown: 150,
    comboTimer: null,
    comboTimeout: 1200,
    playTimeInterval: null,
    // Parry system
    parryActive: false,
    parryWindow: false,
    parryTimer: null,
    parryCounterTimer: null,
    parrySuccessCount: 0,
    enemyStunned: false,
    stunTimer: null,
    // Combo rhythm
    lastKeys: [],
    rhythmMultiplier: 1.0,
    // Punch weight
    roundWeight: 0,
    todayWeight: 0,
    // Gym
    currentGymTier: 0,
    ownedGyms: [0],
    // Event
    eventTeam: null,
    eventContribDamage: 0,
    eventContribKO: 0,
};

// ============================================================
// Created Targets Storage
// ============================================================
const createdTargets = [];

// ============================================================
// Data
// ============================================================
const dummyUsers = [
    { name: 'ストレスバスター', level: 42, xp: 84200, ko: 312 },
    { name: '鉄拳制裁マン', level: 38, xp: 72100, ko: 280 },
    { name: 'パンチの女王', level: 35, xp: 65400, ko: 251 },
    { name: '怒りの拳', level: 31, xp: 55800, ko: 215 },
    { name: 'サンドバッグ破壊王', level: 28, xp: 48200, ko: 188 },
    { name: 'ミッドナイトファイター', level: 25, xp: 41000, ko: 162 },
    { name: 'オフィスの反逆者', level: 22, xp: 34500, ko: 139 },
    { name: '静かなる破壊者', level: 19, xp: 28100, ko: 112 },
    { name: 'ストレスイーター', level: 16, xp: 22800, ko: 91 },
    { name: '新人ファイター', level: 8, xp: 9200, ko: 34 },
];

const registeredUsers = {
    'demo': { id: 'demo', password: 'demo', name: 'デモユーザー' },
    'test': { id: 'test', password: 'test', name: 'テストプレイヤー' },
};

const hitMessages = [
    '痛い！', 'やめろ！', 'うぐっ...', 'なぜ殴るんだ！', '助けてくれ！',
    'もう許して...', 'ひどい...', 'ぐはっ！', '勘弁してくれ！', 'まだやるのか！',
];

const titles = [
    { level: 1, title: '新人ボクサー' },
    { level: 5, title: 'ストレス発散初心者' },
    { level: 10, title: '怒りの拳' },
    { level: 15, title: 'オフィスファイター' },
    { level: 20, title: '鉄拳制裁人' },
    { level: 30, title: 'ストレスデストロイヤー' },
    { level: 40, title: '伝説のパンチャー' },
    { level: 50, title: '究極のストレスバスター' },
];

const comboMessages = [
    { threshold: 5, text: 'NICE!' },
    { threshold: 10, text: 'GREAT!' },
    { threshold: 20, text: 'EXCELLENT!' },
    { threshold: 30, text: 'AMAZING!' },
    { threshold: 50, text: 'DEVASTATING!' },
    { threshold: 75, text: 'UNSTOPPABLE!' },
    { threshold: 100, text: 'GODLIKE!!' },
];

const avatarGradients = [
    ['#e63946', '#a01020'], ['#1d3557', '#457b9d'], ['#6a0572', '#ab83a1'],
    ['#2d6a4f', '#52b788'], ['#e76f51', '#f4a261'], ['#3a0ca3', '#7209b7'],
    ['#ff006e', '#fb5607'], ['#023e8a', '#0077b6'],
];

const loadingStages = [
    { text: 'AIが顔の特徴を解析中...', progress: 25 },
    { text: '表情パターンを学習中...', progress: 50 },
    { text: 'アバターを構築中...', progress: 80 },
    { text: '完成間近...', progress: 95 },
];

// Pre-battle provocative speeches per target type
const prebattleSpeeches = {
    '上司': [
        '今月も残業よろしく。\n休み？　知らないね。',
        'え、まだ終わってないの？\n使えないなぁ…',
        '君の代わりなんて\nいくらでもいるんだよ？',
    ],
    '先輩': [
        '後輩のくせに生意気だな。',
        '俺の時代はもっと\n厳しかったぞ？',
        'まだそんなこともできないの？',
    ],
    'クレーマー': [
        '責任者を出せ！！',
        '誠意を見せろ！\nお前じゃ話にならん！',
        'ネットに書くぞ！\n覚悟しろよ！',
    ],
    'default': [
        'お前なんかに\n負けるわけないだろ。',
        'どうせすぐ\n諦めるんだろ？',
        'その程度か？\n笑わせるな。',
    ],
};

// Gym tiers
const gymTiers = [
    { id: 0, name: '会社のオフィス', desc: 'スタート地点。いつものオフィス。', icon: '🏢', cost: 0, bgClass: 'gym-tier-0' },
    { id: 1, name: '薄暗い倉庫', desc: '人目のつかない薄暗い倉庫。', icon: '🏚️', cost: 500, bgClass: 'gym-tier-1' },
    { id: 2, name: 'ボクシングスタジアム', desc: '本格的なリングで戦え。', icon: '🥊', cost: 2000, bgClass: 'gym-tier-2' },
    { id: 3, name: '居酒屋', desc: '酔いどれファイトクラブ。', icon: '🍺', cost: 8000, bgClass: 'gym-tier-3' },
    { id: 4, name: 'Coming Soon', desc: '未実装（今後のアップデートをお楽しみに）', icon: '🔮', cost: 9999999, bgClass: 'gym-tier-4', comingSoon: true },
];

// Event mock leaderboard
const eventLeaderboard = [
    { name: '鉄拳制裁マン', score: 48200, team: 'red' },
    { name: 'パンチの女王', score: 42100, team: 'blue' },
    { name: 'ストレスバスター', score: 38500, team: 'red' },
    { name: '怒りの拳', score: 31200, team: 'blue' },
    { name: 'サンドバッグ破壊王', score: 28800, team: 'red' },
    { name: 'ミッドナイトファイター', score: 24100, team: 'blue' },
    { name: 'オフィスの反逆者', score: 19500, team: 'blue' },
    { name: '静かなる破壊者', score: 15200, team: 'red' },
];

// ============================================================
// Utility
// ============================================================
function sleep(ms) { return new Promise(resolve => setTimeout(resolve, ms)); }
function randomRange(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function randomChoice(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function $(id) { return document.getElementById(id); }
function formatPlayTime(seconds) {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    if (h > 0) return h + ':' + String(m).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0');
    return String(m).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0');
}

// ============================================================
// Audio Manager
// ============================================================
const AudioManager = (() => {
    // Pre-load all audio assets
    const sounds = {
        bgm_title:       new Audio('bgm_title.mp3'),
        bgm_shop:        new Audio('bgm_shop.mp3'),
        punch_heavy:     new Audio('se_punch_heavy.mp3'),
        punch_mid:       new Audio('se_punch_mid.mp3'),
        punch_light:     new Audio('se_punch_light.mp3'),
        letsgo:          new Audio('se_letsgo.mp3'),
        guaa:            new Audio('se_guaa.mp3'),
        fanfare:         new Audio('se_fanfare.mp3'),
        click:           new Audio('se_click.mp3'),
        countdown:       new Audio('se_countdown.mp3'),
        result:          new Audio('se_result.mp3'),
    };

    // BGM config
    sounds.bgm_title.loop = true;
    sounds.bgm_title.volume = 0.3;
    sounds.bgm_shop.loop = true;
    sounds.bgm_shop.volume = 0.3;

    // SE default volumes
    sounds.punch_heavy.volume = 0.6;
    sounds.punch_mid.volume   = 0.55;
    sounds.punch_light.volume = 0.5;
    sounds.letsgo.volume      = 0.7;
    sounds.guaa.volume        = 0.7;
    sounds.fanfare.volume     = 0.65;
    sounds.click.volume       = 0.4;
    sounds.countdown.volume   = 0.6;
    sounds.result.volume      = 0.65;

    let bgmStarted = false;
    let currentBGMKey = 'bgm_title';

    function playSE(key, loop) {
        const s = sounds[key];
        if (!s) return;
        s.loop = !!loop;
        s.currentTime = 0;
        s.play().catch(() => {});
    }

    function stopSE(key) {
        const s = sounds[key];
        if (!s) return;
        s.pause();
        s.currentTime = 0;
        s.loop = false;
    }

    function startBGM() {
        if (bgmStarted) return;
        bgmStarted = true;
        sounds[currentBGMKey].play().catch(() => {});
    }

    function pauseBGM() {
        sounds.bgm_title.pause();
        sounds.bgm_shop.pause();
    }

    function resumeBGM() {
        if (!bgmStarted) return;
        sounds[currentBGMKey].play().catch(() => {});
    }

    function switchBGM(key) {
        if (!bgmStarted) return;
        if (currentBGMKey === key && !sounds[key].paused) return;
        // Pause all BGMs
        sounds.bgm_title.pause();
        sounds.bgm_shop.pause();
        // Switch and play
        currentBGMKey = key;
        sounds[key].play().catch(() => {});
    }

    function isBGMStarted() {
        return bgmStarted;
    }

    return { playSE, stopSE, startBGM, pauseBGM, resumeBGM, switchBGM, isBGMStarted };
})();

// First-click BGM initializer (autoplay policy workaround)
document.addEventListener('click', function _firstClickBGM() {
    AudioManager.startBGM();
    document.removeEventListener('click', _firstClickBGM);
});

// ============================================================
// Navigation (SPA)
// ============================================================
function navigate(screen) {
    if (gameState.currentScreen === 'battle' && screen !== 'battle') {
        cleanupBattle();
    }

    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));

    const target = $('screen-' + screen);
    if (target) {
        requestAnimationFrame(() => target.classList.add('active'));
    }

    const nav = $('main-nav');
    if (screen === 'login') {
        nav.classList.add('hidden');
    } else if (screen === 'battle') {
        nav.classList.add('nav-hidden');
    } else {
        nav.classList.remove('hidden');
        nav.classList.remove('nav-hidden');
    }

    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.dataset.screen === screen) link.classList.add('active');
    });

    gameState.currentScreen = screen;

    // BGM control: pause during battle, switch tracks for shop vs other screens
    if (screen === 'battle') {
        AudioManager.pauseBGM();
    } else if (AudioManager.isBGMStarted()) {
        if (screen === 'gym-shop') {
            AudioManager.switchBGM('bgm_shop');
        } else {
            AudioManager.switchBGM('bgm_title');
        }
    }

    if (screen === 'mypage') updateMyPage();
    if (screen === 'ranking') renderRanking();
    if (screen === 'target-select') initTargetSelect();
    if (screen === 'avatar-create') initAvatarCreate();
    if (screen === 'gym-shop') renderGymShop();
    if (screen === 'event') renderEvent();
}

// ============================================================
// Auth
// ============================================================
function handleLogin() {
    const id = $('login-id').value.trim();
    const pass = $('login-pass').value.trim();
    const errorEl = $('login-error');
    errorEl.classList.add('hidden');

    if (!id || !pass) {
        errorEl.textContent = 'IDとパスワードを入力してください';
        errorEl.classList.remove('hidden');
        return;
    }
    if (registeredUsers[id] && registeredUsers[id].password !== pass) {
        errorEl.textContent = 'パスワードが違います';
        errorEl.classList.remove('hidden');
        return;
    }

    // Start BGM on first user interaction (autoplay policy workaround)
    AudioManager.startBGM();

    const user = registeredUsers[id] || { id, name: id, password: pass };
    registeredUsers[id] = user;

    gameState.user = {
        id: user.id, name: user.name, level: 1, xp: 0, totalXp: 0,
        xpToNext: 500, totalKO: 0, maxCombo: 0, highestDamage: 0,
        totalPlayTime: 0, punchWeight: 5.0, totalWeight: 0, todayWeight: 0,
    };

    $('login-id').value = '';
    $('login-pass').value = '';
    startPlayTimeTracker();
    navigate('mypage');
}

function handleRegister() {
    const id = $('reg-id').value.trim();
    const name = $('reg-name').value.trim();
    const pass = $('reg-pass').value.trim();
    const errorEl = $('register-error');
    errorEl.classList.add('hidden');

    if (!id || !name || !pass) {
        errorEl.textContent = '全ての項目を入力してください';
        errorEl.classList.remove('hidden');
        return;
    }
    if (registeredUsers[id]) {
        errorEl.textContent = 'このIDは既に使われています';
        errorEl.classList.remove('hidden');
        return;
    }

    // Start BGM on first user interaction (autoplay policy workaround)
    AudioManager.startBGM();

    registeredUsers[id] = { id, name, password: pass };
    gameState.user = {
        id, name, level: 1, xp: 0, totalXp: 0,
        xpToNext: 500, totalKO: 0, maxCombo: 0, highestDamage: 0,
        totalPlayTime: 0, punchWeight: 5.0, totalWeight: 0, todayWeight: 0,
    };

    $('reg-id').value = '';
    $('reg-name').value = '';
    $('reg-pass').value = '';
    startPlayTimeTracker();
    navigate('mypage');
}

function showRegister() {
    $('login-form').classList.add('hidden');
    $('register-form').classList.remove('hidden');
    $('login-error').classList.add('hidden');
}
function showLogin() {
    $('register-form').classList.add('hidden');
    $('login-form').classList.remove('hidden');
    $('register-error').classList.add('hidden');
}
function logout() {
    stopPlayTimeTracker();
    gameState.user = null;
    gameState.introPlayed = false;
    gameState.round = 1;
    gameState.selectedAvatar = null;
    gameState.eventTeam = null;
    navigate('login');
}

// ============================================================
// Play Time Tracker
// ============================================================
function startPlayTimeTracker() {
    stopPlayTimeTracker();
    gameState.playTimeInterval = setInterval(() => {
        if (gameState.user) gameState.user.totalPlayTime++;
    }, 1000);
}
function stopPlayTimeTracker() {
    if (gameState.playTimeInterval) {
        clearInterval(gameState.playTimeInterval);
        gameState.playTimeInterval = null;
    }
}

// ============================================================
// My Page
// ============================================================
function updateMyPage() {
    if (!gameState.user) return;
    const u = gameState.user;

    $('player-name').textContent = u.name;
    $('level-badge').textContent = 'Lv.' + u.level;
    $('player-title').textContent = getTitle(u.level);

    // XP bar
    const xpPercent = (u.xp / u.xpToNext) * 100;
    $('xp-bar').style.width = xpPercent + '%';
    $('xp-text').textContent = u.xp + ' / ' + u.xpToNext + ' XP';

    // Dashboard stats
    $('stat-level').textContent = u.level;
    $('stat-ko').textContent = u.totalKO;
    $('stat-highest-dmg').textContent = u.highestDamage;
    $('stat-max-combo').textContent = u.maxCombo;
    $('stat-total-xp').textContent = u.totalXp.toLocaleString();
    $('stat-playtime').textContent = formatPlayTime(u.totalPlayTime);

    // Punch weight
    $('punch-weight-display').innerHTML = u.punchWeight.toFixed(1) + '<span class="weight-unit">kg</span>';
    $('today-total-weight').textContent = u.todayWeight.toFixed(1) + ' kg';
    $('alltime-total-weight').textContent = u.totalWeight.toFixed(1) + ' kg';

    // Aura based on level
    const aura = $('player-aura');
    aura.className = 'player-aura';
    if (u.level >= 30) aura.classList.add('aura-3');
    else if (u.level >= 15) aura.classList.add('aura-2');
    else if (u.level >= 5) aura.classList.add('aura-1');
}

function getTitle(level) {
    let current = titles[0].title;
    for (const t of titles) {
        if (level >= t.level) current = t.title;
    }
    return current;
}

function getPunchWeight() {
    if (!gameState.user) return 5.0;
    // Base 5kg + 0.5kg per level + 0.1kg per gym tier
    return 5.0 + (gameState.user.level - 1) * 0.5 + gameState.currentGymTier * 1.5;
}

// ============================================================
// Target Selection
// ============================================================
function initTargetSelect() {
    const input = $('target-name-input');
    input.value = gameState.targetName || '';
    updateStartButton();
    renderCreatedTargets();

    input.oninput = function () {
        gameState.targetName = this.value.trim();
        gameState.selectedAvatar = null;
        document.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('selected'));
        document.querySelectorAll('.created-target-card').forEach(c => c.classList.remove('selected'));
        updateStartButton();
    };
}

function selectTarget(name) {
    gameState.targetName = name;
    gameState.selectedAvatar = null;
    $('target-name-input').value = name;
    document.querySelectorAll('.preset-btn').forEach(b => b.classList.toggle('selected', b.textContent.includes(name)));
    document.querySelectorAll('.created-target-card').forEach(c => c.classList.remove('selected'));
    updateStartButton();
}

function selectCreatedTarget(index) {
    const target = createdTargets[index];
    if (!target) return;
    gameState.targetName = target.name;
    gameState.selectedAvatar = target;
    $('target-name-input').value = target.name;
    document.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('selected'));
    document.querySelectorAll('.created-target-card').forEach(c => c.classList.toggle('selected', parseInt(c.dataset.index) === index));
    updateStartButton();
}

function updateStartButton() {
    $('start-battle-btn').disabled = !gameState.targetName;
}

function renderCreatedTargets() {
    const section = $('created-targets-section');
    const grid = $('created-targets-grid');
    if (createdTargets.length === 0) { section.classList.add('hidden'); return; }
    section.classList.remove('hidden');
    grid.innerHTML = '';
    createdTargets.forEach((target, index) => {
        const card = document.createElement('div');
        card.className = 'created-target-card';
        card.dataset.index = index;
        card.onclick = () => selectCreatedTarget(index);
        let avatarContent;
        if (target.imageUrl) {
            avatarContent = '<img src="' + target.imageUrl + '" alt="' + target.name + '">';
        } else {
            avatarContent = '<div class="avatar-initial" style="background:' + target.gradient + ';">' + target.name.charAt(0) + '</div>';
        }
        card.innerHTML =
            '<div class="created-target-avatar">' + avatarContent + '</div>' +
            '<div class="created-target-name">' + target.name + '</div>' +
            '<div class="created-target-rel">' + target.relationship + '</div>';
        grid.appendChild(card);
    });
}

// ============================================================
// AI Avatar Creation
// ============================================================
function initAvatarCreate() {
    $('avatar-form').classList.remove('hidden');
    $('avatar-loading').classList.add('hidden');
    $('avatar-result').classList.add('hidden');
    $('avatar-back-btn').classList.remove('hidden');
    $('avatar-target-name').value = '';
    $('avatar-relationship').value = '';
    removeUploadState();
    updateGenerateButton();

    const fileInput = $('avatar-file-input');
    const uploadArea = $('upload-area');
    fileInput.onchange = function () { if (this.files && this.files[0]) handleFileSelect(this.files[0]); };
    uploadArea.ondragover = function (e) { e.preventDefault(); this.classList.add('drag-over'); };
    uploadArea.ondragleave = function () { this.classList.remove('drag-over'); };
    uploadArea.ondrop = function (e) { e.preventDefault(); this.classList.remove('drag-over'); if (e.dataTransfer.files && e.dataTransfer.files[0]) handleFileSelect(e.dataTransfer.files[0]); };
    $('avatar-target-name').oninput = updateGenerateButton;
    $('avatar-relationship').onchange = updateGenerateButton;
}

function handleFileSelect(file) {
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = function (e) {
        $('upload-preview-img').src = e.target.result;
        $('upload-placeholder').classList.add('hidden');
        $('upload-preview').classList.remove('hidden');
        $('avatar-file-input').dataset.hasFile = 'true';
        $('avatar-file-input').dataset.dataUrl = e.target.result;
    };
    reader.readAsDataURL(file);
}

function removeUpload(event) { if (event) event.stopPropagation(); removeUploadState(); }
function removeUploadState() {
    $('upload-placeholder').classList.remove('hidden');
    $('upload-preview').classList.add('hidden');
    $('upload-preview-img').src = '';
    const fi = $('avatar-file-input');
    fi.value = '';
    fi.dataset.hasFile = '';
    fi.dataset.dataUrl = '';
}

function updateGenerateButton() {
    const name = $('avatar-target-name').value.trim();
    const rel = $('avatar-relationship').value;
    $('generate-avatar-btn').disabled = !name || !rel;
}

async function generateAvatar() {
    const name = $('avatar-target-name').value.trim();
    const relationship = $('avatar-relationship').value;
    const fileInput = $('avatar-file-input');
    const hasImage = fileInput.dataset.hasFile === 'true';
    const imageUrl = fileInput.dataset.dataUrl || '';
    if (!name || !relationship) return;

    $('avatar-form').classList.add('hidden');
    $('avatar-back-btn').classList.add('hidden');
    $('avatar-loading').classList.remove('hidden');

    for (let i = 0; i < loadingStages.length; i++) {
        $('loading-text').textContent = loadingStages[i].text;
        $('loading-progress').style.width = loadingStages[i].progress + '%';
        await sleep(600 + Math.random() * 400);
    }
    $('loading-progress').style.width = '100%';
    await sleep(400);
    $('avatar-loading').classList.add('hidden');

    const gradient = randomChoice(avatarGradients);
    const gradientStr = 'linear-gradient(135deg, ' + gradient[0] + ', ' + gradient[1] + ')';
    const avatarContainer = $('generated-avatar');
    avatarContainer.innerHTML = '';
    if (hasImage && imageUrl) {
        const img = document.createElement('img');
        img.src = imageUrl;
        img.alt = name;
        avatarContainer.appendChild(img);
    } else {
        const cssAvatar = document.createElement('div');
        cssAvatar.className = 'gen-avatar-css';
        cssAvatar.style.background = gradientStr;
        cssAvatar.textContent = name.charAt(0);
        avatarContainer.appendChild(cssAvatar);
    }

    $('avatar-result-name').textContent = name;
    $('avatar-result-rel').textContent = '関係: ' + relationship;
    avatarContainer.dataset.targetData = JSON.stringify({ name, relationship, imageUrl: hasImage ? imageUrl : '', gradient: gradientStr });
    $('avatar-result').classList.remove('hidden');
    $('avatar-back-btn').classList.remove('hidden');
}

function useCreatedTarget() {
    const data = saveCurrentAvatar();
    if (data) { gameState.targetName = data.name; gameState.selectedAvatar = data; startBattle(); }
}
function saveAndBack() { saveCurrentAvatar(); navigate('target-select'); }
function saveCurrentAvatar() {
    const raw = $('generated-avatar').dataset.targetData;
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!createdTargets.find(t => t.name === data.name)) createdTargets.push(data);
    return data;
}

// ============================================================
// Battle System
// ============================================================
function startBattle() {
    if (!gameState.targetName) return;
    navigate('battle');

    if (gameState.round === 1) gameState.maxHp = gameState.baseHp;
    gameState.hp = gameState.maxHp;
    gameState.combo = 0;
    gameState.maxCombo = 0;
    gameState.battleActive = false;
    gameState.parrySuccessCount = 0;
    gameState.roundWeight = 0;
    gameState.lastKeys = [];
    gameState.rhythmMultiplier = 1.0;
    gameState.parryActive = false;
    gameState.parryWindow = false;
    gameState.enemyStunned = false;

    // Update punch weight
    if (gameState.user) gameState.user.punchWeight = getPunchWeight();

    // Update HUD
    $('battle-target-name').textContent = gameState.targetName;
    $('round-label').textContent = 'ROUND ' + gameState.round;
    updateHPBar();
    updateComboDisplay();
    setupEnemyImage();
    applyGymBackground();

    // Reset enemy
    const ew = $('enemy-wrapper');
    ew.className = 'enemy-wrapper';
    ew.style.opacity = '1';
    ew.style.transform = '';

    // Hide all overlays
    $('prebattle-overlay').classList.add('hidden');
    $('countdown-overlay').classList.add('hidden');
    $('ko-overlay').classList.add('hidden');
    $('result-overlay').classList.add('hidden');
    $('enemy-speech').classList.add('hidden');
    $('combo-display').classList.add('hidden');
    $('frustration-overlay').classList.remove('active');
    $('anger-aura').className = 'anger-aura';
    $('parry-warning').classList.add('hidden');
    $('hitstop-overlay').classList.add('hidden');
    $('particles-container').innerHTML = '';

    // Start dust particles
    spawnDustParticles();

    // Start sequence
    if (!gameState.introPlayed) {
        playPreBattleSequence();
    } else {
        playCountdown();
    }
}

function setupEnemyImage() {
    const enemyImg = $('enemy-img');
    if (gameState.selectedAvatar && gameState.selectedAvatar.imageUrl) {
        enemyImg.src = gameState.selectedAvatar.imageUrl;
    } else {
        enemyImg.src = 'enemy.png';
    }
}

function applyGymBackground() {
    const bg = $('battle-bg');
    // Remove all gym-tier-* classes
    bg.className = 'battle-bg';
    // Apply the current tier's background class (always has one now)
    const tier = gymTiers[gameState.currentGymTier];
    bg.classList.add(tier ? tier.bgClass : 'gym-tier-0');
}

// ============================================================
// Pre-Battle Sequence (Requirement 1)
// ============================================================
async function playPreBattleSequence() {
    const overlay = $('prebattle-overlay');
    const speechEl = $('prebattle-speech');
    const angerFill = $('anger-meter-fill');
    const angerAura = $('anger-aura');

    overlay.classList.remove('hidden');

    // Get speeches for this target
    const targetKey = prebattleSpeeches[gameState.targetName] ? gameState.targetName : 'default';
    const speeches = prebattleSpeeches[targetKey];

    // Phase 1-3: Show provocative speeches, building anger
    for (let i = 0; i < speeches.length; i++) {
        const angerPercent = ((i + 1) / speeches.length) * 100;

        // Show speech
        speechEl.textContent = speeches[i];
        speechEl.classList.remove('visible', 'shake');
        void speechEl.offsetWidth;
        speechEl.classList.add('visible');

        // Update anger meter
        angerFill.style.width = angerPercent + '%';

        // Intensify anger aura
        angerAura.className = 'anger-aura active';

        // Wait, then shake the speech bubble
        await sleep(1200);
        speechEl.classList.add('shake');
        await sleep(600);
    }

    // Phase 4: Peak anger
    angerAura.className = 'anger-aura peak';
    angerFill.style.width = '100%';

    // Flash red
    const flash = $('screen-flash');
    flash.className = 'screen-flash counter-flash';
    void flash.offsetWidth;
    flash.classList.add('flash');

    // Heavy shake
    const arena = $('battle-arena');
    arena.classList.add('heavy-shake');
    await sleep(600);
    arena.classList.remove('heavy-shake');

    // Hide pre-battle
    speechEl.classList.remove('visible');
    await sleep(300);
    overlay.classList.add('hidden');
    angerAura.className = 'anger-aura';

    gameState.introPlayed = true;
    await playCountdown();
}

// ============================================================
// Countdown
// ============================================================
async function playCountdown() {
    const overlay = $('countdown-overlay');
    const numEl = $('countdown-number');
    overlay.classList.remove('hidden');
    $('frustration-overlay').classList.remove('active');

    for (let n = 3; n >= 1; n--) {
        numEl.className = 'countdown-number';
        numEl.textContent = n;
        numEl.style.animation = 'none';
        void numEl.offsetWidth;
        numEl.style.animation = '';
        AudioManager.playSE('countdown');
        await sleep(800);
    }

    numEl.textContent = 'FIGHT!!';
    numEl.className = 'countdown-number start-text';
    numEl.style.animation = 'none';
    void numEl.offsetWidth;
    numEl.style.animation = '';
    await sleep(600);

    overlay.classList.add('hidden');
    gameState.battleActive = true;
    gameState.lastAttackTime = 0;

    // Start enemy idle animation
    $('enemy-wrapper').classList.add('idle');

    // Reset glove glow
    updateGloveGlow();

    // Start enemy counter-attack timer
    scheduleEnemyCounter();
}

// ============================================================
// Attack System (Requirement 2)
// ============================================================
function attack(type) {
    if (!gameState.battleActive) return;
    if (gameState.parryActive) return; // Can't attack during parry window

    const now = Date.now();
    if (now - gameState.lastAttackTime < gameState.attackCooldown) return;
    gameState.lastAttackTime = now;

    // Punch SE per type
    const punchSEMap = {
        'straight':   'punch_heavy',
        'uppercut':   'punch_mid',
        'left-body':  'punch_light',
        'right-body': 'punch_light',
    };
    AudioManager.playSE(punchSEMap[type] || 'punch_light');

    // Track key for rhythm combo
    const keyMap = { 'straight': 'W', 'left-body': 'A', 'uppercut': 'S', 'right-body': 'D' };
    updateRhythmCombo(keyMap[type] || 'W');

    // Calculate damage
    const damage = calculateDamage(type);

    // Track weight
    const punchW = gameState.user ? gameState.user.punchWeight : 5.0;
    const weightHit = punchW * (damage / 15); // Normalize
    gameState.roundWeight += weightHit;
    if (gameState.user) {
        gameState.user.todayWeight += weightHit;
        gameState.user.totalWeight += weightHit;
    }

    // Track highest damage
    if (gameState.user && damage > gameState.user.highestDamage) {
        gameState.user.highestDamage = damage;
    }

    // Play glove animation
    playGloveAnimation(type);

    // Determine if critical
    const isCritical = damage >= 25;

    // Play hit effects
    playHitEffect(type, damage, isCritical);

    // Spawn particles on hit
    spawnHitParticles(isCritical);

    // Hit stop for critical
    if (isCritical) {
        playHitStop(100);
    }

    // Update combo
    gameState.combo++;
    if (gameState.combo > gameState.maxCombo) {
        gameState.maxCombo = gameState.combo;
        if (gameState.user) {
            gameState.user.maxCombo = Math.max(gameState.user.maxCombo, gameState.maxCombo);
        }
    }

    // Reset combo timer
    if (gameState.comboTimer) clearTimeout(gameState.comboTimer);
    gameState.comboTimer = setTimeout(() => {
        gameState.combo = 0;
        gameState.rhythmMultiplier = 1.0;
        gameState.lastKeys = [];
        updateComboDisplay();
        updateGloveGlow();
    }, gameState.comboTimeout);

    updateComboDisplay();
    checkComboMilestone();

    // Apply damage
    gameState.hp = Math.max(0, gameState.hp - damage);
    updateHPBar();

    // Check KO
    if (gameState.hp <= 0) {
        gameState.battleActive = false;
        cancelEnemyCounter();
        playKOSequence();
    }
}

function calculateDamage(type) {
    let base, variance;
    switch (type) {
        case 'straight': base = 13; variance = 3; break;
        case 'left-body': base = 10; variance = 3; break;
        case 'right-body': base = 10; variance = 3; break;
        case 'uppercut': base = 20; variance = 5; break;
        default: base = 10; variance = 2;
    }

    let damage = base + randomRange(-variance, variance);

    // Combo bonus
    const comboMult = 1 + (gameState.combo * 0.01);
    damage = Math.round(damage * comboMult);

    // Rhythm multiplier
    damage = Math.round(damage * gameState.rhythmMultiplier);

    // Stun bonus (parry success = enemy takes 2x)
    if (gameState.enemyStunned) {
        damage = Math.round(damage * 2.0);
    }

    // Random critical (10% chance)
    if (Math.random() < 0.1) {
        damage = Math.round(damage * 1.8);
    }

    return Math.max(1, damage);
}

// ============================================================
// Rhythm Combo System
// ============================================================
function updateRhythmCombo(key) {
    gameState.lastKeys.push(key);
    if (gameState.lastKeys.length > 4) gameState.lastKeys.shift();

    // Check for variety: all 4 different keys = bonus
    if (gameState.lastKeys.length === 4) {
        const unique = new Set(gameState.lastKeys);
        if (unique.size === 4) {
            // Full rotation bonus
            gameState.rhythmMultiplier = Math.min(gameState.rhythmMultiplier + 0.3, 2.5);
            showComboMessage('RHYTHM BONUS!');
        } else if (unique.size >= 3) {
            gameState.rhythmMultiplier = Math.min(gameState.rhythmMultiplier + 0.1, 2.5);
        }
    }

    // Penalty for spamming same key 3 times
    if (gameState.lastKeys.length >= 3) {
        const last3 = gameState.lastKeys.slice(-3);
        if (last3[0] === last3[1] && last3[1] === last3[2]) {
            gameState.rhythmMultiplier = Math.max(1.0, gameState.rhythmMultiplier - 0.2);
        }
    }
}

// ============================================================
// Parry System (Requirement 2)
// ============================================================
function scheduleEnemyCounter() {
    cancelEnemyCounter();
    const delay = randomRange(4000, 8000);
    gameState.parryCounterTimer = setTimeout(() => {
        if (gameState.battleActive) triggerEnemyCounter();
    }, delay);
}

function cancelEnemyCounter() {
    if (gameState.parryCounterTimer) {
        clearTimeout(gameState.parryCounterTimer);
        gameState.parryCounterTimer = null;
    }
    if (gameState.parryTimer) {
        clearTimeout(gameState.parryTimer);
        gameState.parryTimer = null;
    }
    if (gameState.stunTimer) {
        clearTimeout(gameState.stunTimer);
        gameState.stunTimer = null;
    }
}

function triggerEnemyCounter() {
    if (!gameState.battleActive) return;

    gameState.parryActive = true;
    gameState.parryWindow = true;

    // Show warning
    $('parry-warning').classList.remove('hidden');

    // Enemy windup animation
    const ew = $('enemy-wrapper');
    ew.classList.add('counter-windup');

    // Red flash border
    const flash = $('screen-flash');
    flash.className = 'screen-flash counter-flash';
    void flash.offsetWidth;

    // Parry window duration: 600ms
    gameState.parryTimer = setTimeout(() => {
        if (gameState.parryWindow) {
            // Failed to parry
            parryFailed();
        }
    }, 600);
}

function attemptParry() {
    if (!gameState.parryWindow || !gameState.parryActive) return;

    gameState.parryWindow = false;
    gameState.parryActive = false;
    if (gameState.parryTimer) clearTimeout(gameState.parryTimer);

    // Success!
    parrySuccess();
}

function parrySuccess() {
    gameState.parrySuccessCount++;

    // Haptic feedback for parry (strong)
    triggerHaptic(true);

    // Hide warning
    $('parry-warning').classList.add('hidden');

    // Remove enemy windup
    const ew = $('enemy-wrapper');
    ew.classList.remove('counter-windup');

    // Parry flash (cyan)
    const flash = $('screen-flash');
    flash.className = 'screen-flash parry-flash';
    void flash.offsetWidth;
    flash.classList.add('flash');

    // Heavy shake
    const arena = $('battle-arena');
    arena.classList.remove('heavy-shake');
    void arena.offsetWidth;
    arena.classList.add('heavy-shake');
    setTimeout(() => arena.classList.remove('heavy-shake'), 400);

    // Hit stop
    playHitStop(150);

    // Spawn cyan particles
    spawnParryParticles();

    // Show PARRY text
    showParryMessage();

    // Enemy staggers
    ew.classList.add('stagger');
    setTimeout(() => ew.classList.remove('stagger'), 800);

    // Enemy stunned for 2 seconds (2x damage)
    gameState.enemyStunned = true;
    gameState.stunTimer = setTimeout(() => {
        gameState.enemyStunned = false;
    }, 2000);

    // Schedule next counter
    scheduleEnemyCounter();
}

function parryFailed() {
    gameState.parryWindow = false;
    gameState.parryActive = false;

    // Hide warning
    $('parry-warning').classList.add('hidden');

    // Remove enemy windup
    const ew = $('enemy-wrapper');
    ew.classList.remove('counter-windup');

    // Red flash
    const flash = $('screen-flash');
    flash.className = 'screen-flash counter-flash';
    void flash.offsetWidth;
    flash.classList.add('flash');
    setTimeout(() => flash.classList.remove('flash'), 150);

    // Screen shake
    const arena = $('battle-arena');
    arena.classList.remove('shake');
    void arena.offsetWidth;
    arena.classList.add('shake');
    setTimeout(() => arena.classList.remove('shake'), 300);

    // Frustration overlay pulse
    $('frustration-overlay').classList.add('active');
    setTimeout(() => $('frustration-overlay').classList.remove('active'), 800);

    // Reset combo as penalty
    gameState.combo = 0;
    gameState.rhythmMultiplier = 1.0;
    gameState.lastKeys = [];
    updateComboDisplay();
    updateGloveGlow();

    // Haptic for failed parry (punishing vibration)
    if (navigator.vibrate) {
        try { navigator.vibrate([50, 30, 80]); } catch (e) {}
    }

    // Schedule next counter
    scheduleEnemyCounter();
}

function showParryMessage() {
    const el = document.createElement('div');
    el.className = 'damage-num parry-dmg';
    el.textContent = 'PARRY!';
    el.style.left = '50%';
    el.style.top = '40%';
    el.style.transform = 'translateX(-50%)';
    $('damage-numbers').appendChild(el);
    setTimeout(() => el.remove(), 1000);
}

// ============================================================
// Hit Stop (Requirement 2)
// ============================================================
function playHitStop(durationMs) {
    const overlay = $('hitstop-overlay');
    overlay.classList.remove('hidden');
    overlay.classList.add('active');

    // Brief freeze effect via transform
    const arena = $('battle-arena');
    arena.style.filter = 'contrast(1.3) brightness(1.1)';

    setTimeout(() => {
        overlay.classList.remove('active');
        overlay.classList.add('hidden');
        arena.style.filter = '';
    }, durationMs);
}

// ============================================================
// Particle System (Requirement 2)
// ============================================================
function spawnHitParticles(isCritical) {
    const container = $('particles-container');
    const count = isCritical ? 16 : 8;
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight * 0.4;
    const colors = isCritical
        ? ['#ff1744', '#ff6b35', '#ffd700', '#ff4081']
        : ['#ffd700', '#ff6b35', '#ffab00'];

    for (let i = 0; i < count; i++) {
        const p = document.createElement('div');
        const isSpark = Math.random() > 0.4;
        p.className = 'particle ' + (isSpark ? 'particle-spark' : 'particle-ember');

        const size = randomRange(3, isCritical ? 10 : 7);
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
        const dist = randomRange(40, isCritical ? 160 : 100);
        const dx = Math.cos(angle) * dist;
        const dy = Math.sin(angle) * dist - randomRange(20, 60);
        const duration = randomRange(400, 800);
        const color = randomChoice(colors);

        p.style.cssText = `
            left: ${cx + randomRange(-20, 20)}px;
            top: ${cy + randomRange(-20, 20)}px;
            --p-size: ${size}px;
            --p-dx: ${dx}px;
            --p-dy: ${dy}px;
            --p-duration: ${duration}ms;
            --p-color: ${color};
        `;

        container.appendChild(p);
        setTimeout(() => p.remove(), duration);
    }
}

function spawnParryParticles() {
    const container = $('particles-container');
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight * 0.4;
    const colors = ['#00f0ff', '#00bcd4', '#4dd0e1', '#80deea', '#ffffff'];

    for (let i = 0; i < 24; i++) {
        const p = document.createElement('div');
        p.className = 'particle particle-spark';

        const size = randomRange(4, 12);
        const angle = (Math.PI * 2 * i) / 24;
        const dist = randomRange(60, 200);
        const dx = Math.cos(angle) * dist;
        const dy = Math.sin(angle) * dist - randomRange(10, 40);
        const duration = randomRange(500, 1000);
        const color = randomChoice(colors);

        p.style.cssText = `
            left: ${cx + randomRange(-10, 10)}px;
            top: ${cy + randomRange(-10, 10)}px;
            --p-size: ${size}px;
            --p-dx: ${dx}px;
            --p-dy: ${dy}px;
            --p-duration: ${duration}ms;
            --p-color: ${color};
        `;

        container.appendChild(p);
        setTimeout(() => p.remove(), duration);
    }
}

// ============================================================
// Glove & Hit Effects
// ============================================================
function playGloveAnimation(type) {
    const left = $('glove-left');
    const right = $('glove-right');
    left.className = 'glove glove-left';
    right.className = 'glove glove-right';
    void left.offsetWidth;
    void right.offsetWidth;

    switch (type) {
        case 'straight': right.classList.add('attack-straight'); break;
        case 'left-body': left.classList.add('attack-left-body'); break;
        case 'right-body': right.classList.add('attack-right-body'); break;
        case 'uppercut':
            if (Math.random() < 0.5) right.classList.add('attack-uppercut');
            else left.classList.add('attack-uppercut-left');
            break;
    }
}

function playHitEffect(type, damage, isCritical) {
    // Screen shake (heavier for critical)
    const arena = $('battle-arena');
    const shakeClass = isCritical ? 'heavy-shake' : 'shake';
    arena.classList.remove('shake', 'heavy-shake');
    void arena.offsetWidth;
    arena.classList.add(shakeClass);
    setTimeout(() => arena.classList.remove(shakeClass), isCritical ? 400 : 300);

    // Screen flash
    const flash = $('screen-flash');
    flash.className = 'screen-flash';
    void flash.offsetWidth;
    flash.classList.add('flash');
    setTimeout(() => flash.classList.remove('flash'), 120);

    // Directional enemy hit effect
    showEnemyHitEffect(type);

    // Spawn punch trail
    spawnPunchTrail(type);

    // Haptic vibration
    triggerHaptic(isCritical);

    // Speech bubble
    if (type === 'uppercut' || Math.random() < 0.3) showSpeechBubble();

    // Damage number
    showDamageNumber(damage, isCritical);

    // Update glove glow based on combo
    updateGloveGlow();
}

function showEnemyHitEffect(type) {
    const wrapper = $('enemy-wrapper');
    // Remove idle during hit
    wrapper.classList.remove('idle');

    // All possible hit classes
    const allHitClasses = ['hit-flash', 'hit-distort', 'hit-vibrate', 'hit-shake',
                           'hit-straight', 'hit-left-body', 'hit-right-body', 'hit-uppercut-reaction'];
    wrapper.classList.remove(...allHitClasses);
    void wrapper.offsetWidth;

    // Directional hit reactions
    let hitClass;
    switch (type) {
        case 'straight':
            hitClass = 'hit-straight';
            break;
        case 'left-body':
            hitClass = 'hit-left-body';
            break;
        case 'right-body':
            hitClass = 'hit-right-body';
            break;
        case 'uppercut':
            hitClass = 'hit-uppercut-reaction';
            break;
        default:
            hitClass = randomChoice(['hit-flash', 'hit-distort', 'hit-vibrate', 'hit-shake']);
    }
    wrapper.classList.add(hitClass);

    const duration = type === 'uppercut' ? 450 : 350;
    setTimeout(() => {
        wrapper.classList.remove(hitClass);
        // Restore idle if still in battle
        if (gameState.battleActive) wrapper.classList.add('idle');
    }, duration);
}

function showSpeechBubble() {
    const bubble = $('enemy-speech');
    let msg;
    if (Math.random() < 0.2 && gameState.targetName) {
        msg = gameState.targetName + '：訴えるぞ！';
    } else {
        msg = randomChoice(hitMessages);
    }
    bubble.textContent = msg;
    bubble.classList.remove('hidden', 'show');
    void bubble.offsetWidth;
    bubble.classList.add('show');
    setTimeout(() => { bubble.classList.remove('show'); bubble.classList.add('hidden'); }, 800);
}

function showDamageNumber(damage, isCritical) {
    const container = $('damage-numbers');
    const el = document.createElement('div');
    el.className = 'damage-num' + (isCritical ? ' critical' : '');
    el.textContent = damage;
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;
    el.style.left = (centerX + randomRange(-60, 60)) + 'px';
    el.style.top = (centerY + randomRange(-40, 40)) + 'px';
    container.appendChild(el);
    setTimeout(() => el.remove(), 800);
}

function updateHPBar() {
    const bar = $('hp-bar');
    const text = $('hp-text');
    const percent = (gameState.hp / gameState.maxHp) * 100;
    bar.style.width = percent + '%';
    text.textContent = Math.ceil(gameState.hp) + ' / ' + gameState.maxHp;
    bar.classList.remove('hp-mid', 'hp-low');
    if (percent <= 20) bar.classList.add('hp-low');
    else if (percent <= 50) bar.classList.add('hp-mid');
}

function updateComboDisplay() {
    const display = $('combo-display');
    const countEl = $('combo-count');
    if (gameState.combo > 0) {
        display.classList.remove('hidden');
        countEl.textContent = gameState.combo;
        display.classList.remove('combo-active');
        void display.offsetWidth;
        display.classList.add('combo-active');
    } else {
        display.classList.add('hidden');
    }
}

function checkComboMilestone() {
    for (let i = comboMessages.length - 1; i >= 0; i--) {
        if (gameState.combo === comboMessages[i].threshold) {
            showComboMessage(comboMessages[i].text);
            break;
        }
    }
}

function showComboMessage(text) {
    const el = document.createElement('div');
    el.className = 'damage-num critical';
    el.textContent = text;
    el.style.left = '50%';
    el.style.top = '35%';
    el.style.transform = 'translateX(-50%)';
    el.style.fontSize = '42px';
    el.style.color = '#ffd700';
    $('damage-numbers').appendChild(el);
    setTimeout(() => el.remove(), 1000);
}

// ============================================================
// KO Sequence
// ============================================================
async function playKOSequence() {
    gameState.battleActive = false;
    cancelEnemyCounter();
    if (gameState.comboTimer) clearTimeout(gameState.comboTimer);

    await sleep(200);

    // Enemy KO animation
    $('enemy-wrapper').classList.add('ko-anim');
    await sleep(1200);

    // Show KO text —「ぐああーーっ！」plays at the moment "参りました、、" appears
    AudioManager.playSE('guaa');
    $('ko-overlay').classList.remove('hidden');
    await sleep(1800);
    $('ko-overlay').classList.add('hidden');

    // Calculate rewards
    const baseXp = 100;
    const comboBonus = Math.floor(gameState.maxCombo * 2);
    const roundBonus = Math.floor(gameState.round * 20);
    const parryBonus = gameState.parrySuccessCount * 30;
    const totalRewardXp = baseXp + comboBonus + roundBonus + parryBonus;

    // Update user state
    if (gameState.user) {
        gameState.user.totalKO++;
        gameState.user.totalXp += totalRewardXp;
        gameState.user.xp += totalRewardXp;

        // Update punch weight
        gameState.user.punchWeight = getPunchWeight();

        let leveledUp = false;
        let newLevel = gameState.user.level;
        while (gameState.user.xp >= gameState.user.xpToNext) {
            gameState.user.xp -= gameState.user.xpToNext;
            gameState.user.level++;
            gameState.user.xpToNext = Math.floor(500 * Math.pow(1.15, gameState.user.level - 1));
            leveledUp = true;
            newLevel = gameState.user.level;
        }

        $('result-xp').textContent = '+' + totalRewardXp;
        $('result-combo').textContent = gameState.maxCombo;
        $('result-weight').textContent = gameState.roundWeight.toFixed(1) + ' kg';
        $('result-parry').textContent = gameState.parrySuccessCount;

        const levelUpEl = $('levelup-display');
        if (leveledUp) {
            levelUpEl.classList.remove('hidden');
            $('result-level').textContent = 'Lv.' + newLevel;
        } else {
            levelUpEl.classList.add('hidden');
        }

        // Event contribution
        if (gameState.eventTeam) {
            gameState.eventContribDamage += gameState.maxHp;
            gameState.eventContribKO++;
        }
    }

    // Play result fanfare on loop until player presses next/exit
    AudioManager.playSE('result', true);
    $('result-overlay').classList.remove('hidden');
}

function nextRound() {
    AudioManager.stopSE('result');
    gameState.round++;
    gameState.maxHp = Math.floor(gameState.baseHp * Math.pow(1.5, gameState.round - 1));
    gameState.combo = 0;
    gameState.maxCombo = 0;
    $('result-overlay').classList.add('hidden');
    startBattle();
}

function exitBattle() {
    AudioManager.stopSE('result');
    cleanupBattle();
    navigate('mypage');
}

function cleanupBattle() {
    gameState.battleActive = false;
    cancelEnemyCounter();
    if (gameState.comboTimer) clearTimeout(gameState.comboTimer);
    gameState.round = 1;
    gameState.maxHp = gameState.baseHp;
    gameState.introPlayed = false;
    gameState.combo = 0;
    gameState.maxCombo = 0;
    gameState.parryActive = false;
    gameState.parryWindow = false;
    gameState.enemyStunned = false;
    const container = $('damage-numbers');
    if (container) container.innerHTML = '';
    const particles = $('particles-container');
    if (particles) particles.innerHTML = '';
    const dust = $('battle-dust');
    if (dust) dust.innerHTML = '';
    const trails = $('punch-trail-container');
    if (trails) trails.innerHTML = '';

    // Reset enemy idle
    const ew = $('enemy-wrapper');
    if (ew) ew.classList.remove('idle');

    // Reset glove glow
    const auraL = $('glove-aura-left');
    const auraR = $('glove-aura-right');
    if (auraL) auraL.className = 'glove-aura';
    if (auraR) auraR.className = 'glove-aura';
}

// ============================================================
// Gym Shop (Requirement 4)
// ============================================================
function renderGymShop() {
    const grid = $('shop-grid');
    grid.innerHTML = '';

    const userXp = gameState.user ? gameState.user.totalXp : 0;
    $('shop-xp-value').textContent = userXp.toLocaleString();

    gymTiers.forEach((tier, index) => {
        const isComingSoon = tier.comingSoon === true;
        const isOwned = gameState.ownedGyms.includes(index);
        const isActive = gameState.currentGymTier === index;
        const canBuy = !isComingSoon && !isOwned && userXp >= tier.cost;
        const prevOwned = index === 0 || gameState.ownedGyms.includes(index - 1);
        const isLocked = !isOwned && (!prevOwned || isComingSoon);

        const card = document.createElement('div');
        card.className = 'shop-card';
        if (isOwned) card.classList.add('owned');
        if (isActive) card.classList.add('active-gym');
        if (isLocked) card.classList.add('locked');
        if (isComingSoon) card.classList.add('coming-soon');

        let actionHtml;
        if (isComingSoon) {
            actionHtml = '<button class="shop-price coming-soon-badge">COMING SOON</button>';
        } else if (isActive) {
            actionHtml = '<button class="shop-price equipped-badge">使用中</button>';
        } else if (isOwned) {
            actionHtml = '<button class="shop-price owned-badge" onclick="equipGym(' + index + ')">装備する</button>';
        } else if (isLocked) {
            actionHtml = '<button class="shop-price locked-badge">🔒 LOCKED</button>';
        } else if (canBuy) {
            actionHtml = '<button class="shop-price buyable" onclick="buyGym(' + index + ')">' + tier.cost.toLocaleString() + ' XP</button>';
        } else {
            actionHtml = '<button class="shop-price locked-badge">' + tier.cost.toLocaleString() + ' XP</button>';
        }

        card.innerHTML =
            '<div class="shop-icon">' + tier.icon + '</div>' +
            '<div class="shop-info">' +
                '<div class="shop-name">' + tier.name + '</div>' +
                '<div class="shop-desc">' + tier.desc + '</div>' +
            '</div>' +
            '<div class="shop-action">' + actionHtml + '</div>';

        grid.appendChild(card);
    });
}

function buyGym(index) {
    if (!gameState.user) return;
    const tier = gymTiers[index];
    if (tier.comingSoon) return;
    if (gameState.user.totalXp < tier.cost) return;
    if (gameState.ownedGyms.includes(index)) return;

    // Deduct XP from totalXp
    gameState.user.totalXp -= tier.cost;
    gameState.ownedGyms.push(index);
    gameState.currentGymTier = index;
    renderGymShop();
}

function equipGym(index) {
    if (!gameState.ownedGyms.includes(index)) return;
    gameState.currentGymTier = index;
    renderGymShop();
}

// ============================================================
// Ranking
// ============================================================
function renderRanking() {
    const list = $('ranking-list');
    list.innerHTML = '';
    const allUsers = [...dummyUsers];
    if (gameState.user) {
        allUsers.push({ name: gameState.user.name, level: gameState.user.level, xp: gameState.user.totalXp, ko: gameState.user.totalKO, isMe: true });
    }
    allUsers.sort((a, b) => b.level !== a.level ? b.level - a.level : b.xp - a.xp);
    const medals = ['', '\uD83E\uDD47', '\uD83E\uDD48', '\uD83E\uDD49'];

    allUsers.forEach((user, index) => {
        const rank = index + 1;
        const row = document.createElement('div');
        row.className = 'ranking-row';
        if (rank <= 3) row.classList.add('rank-' + rank);
        if (user.isMe) row.classList.add('is-me');
        const medalText = rank <= 3 ? '<span class="rank-medal">' + medals[rank] + '</span>' : '';
        row.innerHTML =
            '<div class="rank-number">' + medalText + rank + '</div>' +
            '<div class="rank-info">' +
                '<div class="rank-name">' + user.name + (user.isMe ? ' (YOU)' : '') + '</div>' +
                '<div class="rank-detail">Total XP: ' + user.xp.toLocaleString() + ' / KO: ' + user.ko + '</div>' +
            '</div>' +
            '<div class="rank-level">Lv.' + user.level + '</div>';
        list.appendChild(row);
    });
}

// ============================================================
// Sports Day Event (Requirement 5)
// ============================================================
function renderEvent() {
    // Update contribution
    $('contrib-damage').textContent = gameState.eventContribDamage.toLocaleString();
    $('contrib-ko').textContent = gameState.eventContribKO;
    $('contrib-rank').textContent = gameState.eventTeam ? '#' + randomRange(5, 30) : '--';

    // Team selection state
    const redBtn = $('team-red-btn');
    const blueBtn = $('team-blue-btn');
    redBtn.classList.remove('joined');
    blueBtn.classList.remove('joined');
    if (gameState.eventTeam === 'red') redBtn.classList.add('joined');
    if (gameState.eventTeam === 'blue') blueBtn.classList.add('joined');

    // Event battle button
    $('event-battle-btn').disabled = !gameState.eventTeam;

    // Render leaderboard
    renderEventLeaderboard();

    // Render raid boss
    renderRaidBoss();

    // Start timer countdown
    updateEventTimer();
}

function joinTeam(team) {
    gameState.eventTeam = team;
    renderEvent();
}

function startEventBattle() {
    if (!gameState.eventTeam) return;
    // Use a default target for event battles
    gameState.targetName = 'イベントボス';
    startBattle();
}

function renderEventLeaderboard() {
    const list = $('event-lb-list');
    list.innerHTML = '';

    const lb = [...eventLeaderboard];
    if (gameState.user && gameState.eventTeam) {
        lb.push({ name: gameState.user.name, score: gameState.eventContribDamage, team: gameState.eventTeam, isMe: true });
    }
    lb.sort((a, b) => b.score - a.score);

    lb.forEach((entry, i) => {
        const row = document.createElement('div');
        row.className = 'event-lb-row';
        if (entry.isMe) row.classList.add('is-me');
        const teamColor = entry.team === 'red' ? 'var(--color-primary)' : 'var(--color-neon-cyan)';
        row.innerHTML =
            '<div class="event-lb-rank" style="color:' + teamColor + '">' + (i + 1) + '</div>' +
            '<div class="event-lb-name">' + entry.name + (entry.isMe ? ' (YOU)' : '') + '</div>' +
            '<div class="event-lb-score">' + entry.score.toLocaleString() + '</div>';
        list.appendChild(row);
    });
}

function updateEventTimer() {
    // Mock countdown
    let remaining = 2 * 3600 + 23 * 60 + 45;
    const timerEl = $('event-timer-value');
    if (!timerEl) return;

    // Just set static for mock
    const h = Math.floor(remaining / 3600);
    const m = Math.floor((remaining % 3600) / 60);
    const s = remaining % 60;
    timerEl.textContent = String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
}

// ============================================================
// Keyboard Input
// ============================================================
function handleKeydown(e) {
    if (gameState.currentScreen !== 'battle') return;

    switch (e.key.toLowerCase()) {
        case 'w':
            e.preventDefault();
            attack('straight');
            break;
        case 'a':
            e.preventDefault();
            attack('left-body');
            break;
        case 's':
            e.preventDefault();
            attack('uppercut');
            break;
        case 'd':
            e.preventDefault();
            attack('right-body');
            break;
        case ' ':
            e.preventDefault();
            attemptParry();
            break;
        case 'escape':
            e.preventDefault();
            if (gameState.battleActive) exitBattle();
            break;
    }
}

document.addEventListener('keydown', handleKeydown);

// ============================================================
// Global Click Sound System
// ============================================================
document.addEventListener('click', function (e) {
    const target = e.target.closest('button, a, .nav-link, .preset-btn, .shop-price, .team-card');
    if (!target) return;

    // Detect "BATTLE START" and "FIGHT" buttons → se_letsgo
    const isBattleStart = (
        target.matches('.pulse-glow') &&
        target.textContent.includes('BATTLE START')
    );
    const isFight = target.id === 'start-battle-btn';
    const isEventBattle = target.id === 'event-battle-btn';

    if (isBattleStart || isFight || isEventBattle) {
        AudioManager.playSE('letsgo');
        return; // Don't also play click
    }

    // All other buttons / links → se_click
    AudioManager.playSE('click');
}, true); // useCapture=true to fire before onclick handlers

// Handle Enter key on forms
document.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
        if (gameState.currentScreen === 'login') {
            const loginForm = $('login-form');
            const regForm = $('register-form');
            if (!loginForm.classList.contains('hidden')) handleLogin();
            else if (!regForm.classList.contains('hidden')) handleRegister();
        } else if (gameState.currentScreen === 'target-select') {
            if (gameState.targetName) startBattle();
        }
    }
});

// ============================================================
// Dust Particle System
// ============================================================
function spawnDustParticles() {
    const container = $('battle-dust');
    if (!container) return;
    container.innerHTML = '';

    const count = 20;
    for (let i = 0; i < count; i++) {
        const p = document.createElement('div');
        p.className = 'dust-particle';
        const size = randomRange(2, 5);
        const startX = randomRange(0, 100);
        const startY = randomRange(0, 100);
        const dx = randomRange(-60, 60);
        const dy = randomRange(-200, -80);
        const duration = randomRange(10, 22);
        const delay = randomRange(0, duration);
        const opacity = (Math.random() * 0.3 + 0.15).toFixed(2);

        p.style.cssText = `
            width: ${size}px; height: ${size}px;
            left: ${startX}%; top: ${startY}%;
            --dust-dx: ${dx}px;
            --dust-dy: ${dy}px;
            --dust-duration: ${duration}s;
            --dust-opacity: ${opacity};
            animation-delay: -${delay}s;
        `;
        container.appendChild(p);
    }
}

// ============================================================
// Punch Trail System
// ============================================================
function spawnPunchTrail(type) {
    const container = $('punch-trail-container');
    if (!container) return;

    const trail = document.createElement('div');
    trail.className = 'punch-trail';

    switch (type) {
        case 'straight':
            trail.classList.add('trail-straight');
            break;
        case 'left-body':
            trail.classList.add('trail-left-hook');
            break;
        case 'right-body':
            trail.classList.add('trail-right-hook');
            break;
        case 'uppercut':
            trail.classList.add('trail-uppercut');
            break;
        default:
            trail.classList.add('trail-straight');
    }

    container.appendChild(trail);
    setTimeout(() => trail.remove(), 350);
}

// ============================================================
// Haptic Vibration System
// ============================================================
function triggerHaptic(isCritical) {
    if (!navigator.vibrate) return;
    try {
        if (isCritical) {
            navigator.vibrate([30, 20, 60]); // Heavy double-tap for critical
        } else {
            navigator.vibrate(15); // Light tap for normal hit
        }
    } catch (e) {
        // Vibration not supported or blocked
    }
}

// ============================================================
// Glove Glow (Combo-Based)
// ============================================================
function updateGloveGlow() {
    const auraLeft = $('glove-aura-left');
    const auraRight = $('glove-aura-right');
    if (!auraLeft || !auraRight) return;

    const combo = gameState.combo;
    const allClasses = ['aura-level-1', 'aura-level-2', 'aura-level-3'];
    auraLeft.classList.remove(...allClasses);
    auraRight.classList.remove(...allClasses);

    if (combo >= 30) {
        auraLeft.classList.add('aura-level-3');
        auraRight.classList.add('aura-level-3');
    } else if (combo >= 15) {
        auraLeft.classList.add('aura-level-2');
        auraRight.classList.add('aura-level-2');
    } else if (combo >= 5) {
        auraLeft.classList.add('aura-level-1');
        auraRight.classList.add('aura-level-1');
    }
}

// ============================================================
// Raid Boss Rendering
// ============================================================
function renderRaidBoss() {
    const section = $('raid-boss-section');
    if (!section) return;

    // Calculate raid boss HP based on mock data
    const totalDamageRed = 142350 + (gameState.eventTeam === 'red' ? gameState.eventContribDamage : 0);
    const totalDamageBlue = 127650 + (gameState.eventTeam === 'blue' ? gameState.eventContribDamage : 0);
    const totalBossHP = 1000000;
    const remainHP = Math.max(0, totalBossHP - totalDamageRed - totalDamageBlue);
    const hpPercent = (remainHP / totalBossHP) * 100;

    $('raid-boss-hp-fill').style.width = hpPercent + '%';
    $('raid-boss-hp-current').textContent = remainHP.toLocaleString();
    $('raid-boss-hp-max').textContent = totalBossHP.toLocaleString();
    $('raid-red-damage').textContent = totalDamageRed.toLocaleString() + ' kg';
    $('raid-blue-damage').textContent = totalDamageBlue.toLocaleString() + ' kg';

    // My weight contribution
    const myWeight = gameState.user ? gameState.user.totalWeight : 0;
    $('raid-my-weight').textContent = myWeight.toFixed(1) + ' kg';
}

// ============================================================
// Init
// ============================================================
function init() {
    navigate('login');
}

init();
