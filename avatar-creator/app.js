/* ============================================================
   ストレス発散ボクシング - ターゲットアバター作成
   app.js
   ============================================================ */

// =============================================================
// パーツデータ定義
// =============================================================

const PARTS_DATA = {
  face: {
    label: '輪郭',
    icon: '👤',
    variants: [
      {
        id: 1,
        name: '丸顔',
        canvasClass: 'face-1',
        miniClass: 'mini-face-1'
      },
      {
        id: 2,
        name: '面長',
        canvasClass: 'face-2',
        miniClass: 'mini-face-2'
      },
      {
        id: 3,
        name: '四角顔',
        canvasClass: 'face-3',
        miniClass: 'mini-face-3'
      }
    ]
  },
  hair: {
    label: '髪型',
    icon: '💇',
    variants: [
      {
        id: 1,
        name: 'ショート',
        canvasFrontClass: 'hair-front-1',
        canvasBackClass: 'hair-back-1',
        miniClass: 'mini-hair-1'
      },
      {
        id: 2,
        name: 'サイドパート',
        canvasFrontClass: 'hair-front-2',
        canvasBackClass: 'hair-back-2',
        miniClass: 'mini-hair-2'
      },
      {
        id: 3,
        name: 'ロング',
        canvasFrontClass: 'hair-front-3',
        canvasBackClass: 'hair-back-3',
        miniClass: 'mini-hair-3'
      }
    ]
  },
  eyes: {
    label: '目',
    icon: '👁',
    variants: [
      {
        id: 1,
        name: 'ノーマル',
        canvasClass: 'eyes-1',
        miniClass: 'mini-eyes-1'
      },
      {
        id: 2,
        name: 'つり目',
        canvasClass: 'eyes-2',
        miniClass: 'mini-eyes-2'
      },
      {
        id: 3,
        name: 'たれ目',
        canvasClass: 'eyes-3',
        miniClass: 'mini-eyes-3'
      }
    ]
  },
  mouth: {
    label: '口',
    icon: '👄',
    variants: [
      {
        id: 1,
        name: 'ノーマル',
        canvasClass: 'mouth-1',
        miniClass: 'mini-mouth-1'
      },
      {
        id: 2,
        name: 'ニヤリ',
        canvasClass: 'mouth-2',
        miniClass: 'mini-mouth-2'
      },
      {
        id: 3,
        name: 'への字',
        canvasClass: 'mouth-3',
        miniClass: 'mini-mouth-3'
      }
    ]
  }
};

// カテゴリ順序
const CATEGORY_ORDER = ['face', 'hair', 'eyes', 'mouth'];

// =============================================================
// ステート管理
// =============================================================

const state = {
  activeCategory: 'face',
  selections: {
    face: 0,   // variants配列のインデックス
    hair: 0,
    eyes: 0,
    mouth: 0
  },
  avatarName: 'ターゲット'
};

// =============================================================
// 初期化
// =============================================================

document.addEventListener('DOMContentLoaded', () => {
  // 完了オーバーレイを動的追加
  createCompleteOverlay();

  // 初期描画
  renderAvatar();
  renderControlPanel();
});

// =============================================================
// アバター描画
// =============================================================

/**
 * プレビュー領域のアバターを再描画する
 */
function renderAvatar() {
  const canvas = document.getElementById('avatar-canvas');

  // --- 輪郭 ---
  const faceLayer = document.getElementById('layer-face');
  const faceVariant = PARTS_DATA.face.variants[state.selections.face];
  faceLayer.innerHTML = '';
  const faceDiv = document.createElement('div');
  faceDiv.className = faceVariant.canvasClass;
  faceLayer.appendChild(faceDiv);

  // --- 髪（後ろ） ---
  const hairBackLayer = document.getElementById('layer-hair-back');
  const hairVariant = PARTS_DATA.hair.variants[state.selections.hair];
  hairBackLayer.innerHTML = '';
  const hairBackDiv = document.createElement('div');
  hairBackDiv.className = hairVariant.canvasBackClass;
  hairBackLayer.appendChild(hairBackDiv);

  // --- 髪（前） ---
  const hairFrontLayer = document.getElementById('layer-hair-front');
  hairFrontLayer.innerHTML = '';
  const hairFrontDiv = document.createElement('div');
  hairFrontDiv.className = hairVariant.canvasFrontClass;
  hairFrontLayer.appendChild(hairFrontDiv);

  // --- 目 ---
  const eyesLayer = document.getElementById('layer-eyes');
  const eyesVariant = PARTS_DATA.eyes.variants[state.selections.eyes];
  eyesLayer.innerHTML = '';
  const eyesDiv = document.createElement('div');
  eyesDiv.className = eyesVariant.canvasClass;
  eyesLayer.appendChild(eyesDiv);

  // --- 口 ---
  const mouthLayer = document.getElementById('layer-mouth');
  const mouthVariant = PARTS_DATA.mouth.variants[state.selections.mouth];
  mouthLayer.innerHTML = '';
  const mouthDiv = document.createElement('div');
  mouthDiv.className = mouthVariant.canvasClass;
  mouthLayer.appendChild(mouthDiv);

  // パルスアニメーション
  canvas.classList.remove('canvas-pulse');
  void canvas.offsetWidth; // reflow
  canvas.classList.add('canvas-pulse');
}

// =============================================================
// コントロールパネル描画
// =============================================================

/**
 * コントロールパネルを現在のカテゴリに合わせて更新
 */
function renderControlPanel() {
  const category = state.activeCategory;
  const data = PARTS_DATA[category];
  const selectedIdx = state.selections[category];
  const variant = data.variants[selectedIdx];
  const total = data.variants.length;

  // カテゴリ名
  document.getElementById('selector-category-name').textContent = data.label;

  // カウンター
  document.getElementById('selector-counter').textContent = `${selectedIdx + 1} / ${total}`;

  // パーツ名
  document.getElementById('part-name').textContent = variant.name;

  // パーツプレビュー（ミニ）
  const previewInner = document.getElementById('part-preview-inner');
  previewInner.innerHTML = '';
  const miniDiv = document.createElement('div');
  miniDiv.className = variant.miniClass;
  previewInner.appendChild(miniDiv);
  previewInner.classList.remove('part-swap-anim');
  void previewInner.offsetWidth;
  previewInner.classList.add('part-swap-anim');

  // サムネイル一覧
  renderThumbnails(category, selectedIdx);

  // タブのアクティブ状態
  updateTabsActive(category);
}

/**
 * サムネイル一覧を描画
 */
function renderThumbnails(category, selectedIdx) {
  const container = document.getElementById('part-thumbnails');
  container.innerHTML = '';
  const data = PARTS_DATA[category];

  data.variants.forEach((variant, idx) => {
    const thumb = document.createElement('div');
    thumb.className = 'thumb-item' + (idx === selectedIdx ? ' active' : '');
    thumb.onclick = () => selectPartByIndex(idx);

    const inner = document.createElement('div');
    inner.className = 'thumb-inner';

    const miniDiv = document.createElement('div');
    miniDiv.className = variant.miniClass;
    inner.appendChild(miniDiv);
    thumb.appendChild(inner);
    container.appendChild(thumb);
  });
}

/**
 * タブのアクティブ状態を更新
 */
function updateTabsActive(activeCategory) {
  const tabs = document.querySelectorAll('.cat-tab');
  tabs.forEach(tab => {
    if (tab.dataset.category === activeCategory) {
      tab.classList.add('active');
    } else {
      tab.classList.remove('active');
    }
  });
}

// =============================================================
// ユーザー操作ハンドラ
// =============================================================

/**
 * カテゴリタブ切り替え
 */
function switchCategory(category) {
  if (state.activeCategory === category) return;
  state.activeCategory = category;
  renderControlPanel();
}

/**
 * 前のパーツへ
 */
function prevPart() {
  const category = state.activeCategory;
  const total = PARTS_DATA[category].variants.length;
  state.selections[category] = (state.selections[category] - 1 + total) % total;
  onPartChanged();
}

/**
 * 次のパーツへ
 */
function nextPart() {
  const category = state.activeCategory;
  const total = PARTS_DATA[category].variants.length;
  state.selections[category] = (state.selections[category] + 1) % total;
  onPartChanged();
}

/**
 * サムネイルクリックでパーツ選択
 */
function selectPartByIndex(idx) {
  state.selections[state.activeCategory] = idx;
  onPartChanged();
}

/**
 * パーツ変更時の共通処理
 */
function onPartChanged() {
  renderAvatar();
  renderControlPanel();
}

/**
 * 名前入力ハンドラ
 */
function updateAvatarName() {
  const input = document.getElementById('avatar-name-input');
  const display = document.getElementById('avatar-name-display');
  const name = input.value.trim();
  state.avatarName = name || 'ターゲット';
  display.textContent = state.avatarName;
}

/**
 * ランダムアバター生成
 */
function randomizeAvatar() {
  CATEGORY_ORDER.forEach(category => {
    const total = PARTS_DATA[category].variants.length;
    state.selections[category] = Math.floor(Math.random() * total);
  });

  // シェイクアニメーション
  const canvas = document.getElementById('avatar-canvas');
  canvas.classList.remove('shake-anim');
  void canvas.offsetWidth;
  canvas.classList.add('shake-anim');

  renderAvatar();
  renderControlPanel();
}

/**
 * 戻るボタン
 */
function goBack() {
  // 本番環境ではメインアプリに遷移
  // モックアップでは確認ダイアログ
  if (confirm('ターゲット作成を中断しますか？\n（変更内容は保存されません）')) {
    alert('メインメニューに戻ります（モックアップ）');
  }
}

// =============================================================
// 完了処理
// =============================================================

/**
 * 完了オーバーレイをDOMに追加
 */
function createCompleteOverlay() {
  const overlay = document.createElement('div');
  overlay.className = 'complete-overlay';
  overlay.id = 'complete-overlay';

  overlay.innerHTML = `
    <div class="complete-card">
      <h2>🥊 TARGET READY</h2>
      <p>ターゲットが完成しました！</p>
      <div class="created-name" id="overlay-avatar-name">ターゲット</div>
      <div style="margin-bottom: 20px; color: var(--color-text-dim); font-size: 0.85rem;">
        選択パーツ: <span id="overlay-parts-info"></span>
      </div>
      <div>
        <button class="overlay-btn overlay-btn-primary" onclick="startBattle()">
          殴りに行く！
        </button>
        <button class="overlay-btn overlay-btn-secondary" onclick="closeOverlay()">
          修正する
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);
}

/**
 * 完了ボタンクリック
 */
function completeAvatar() {
  // 名前チェック
  const name = state.avatarName;
  if (!name || name === 'ターゲット') {
    const input = document.getElementById('avatar-name-input');
    input.focus();
    input.classList.remove('shake-anim');
    void input.offsetWidth;
    input.classList.add('shake-anim');

    // 名前未入力でも進める（デフォルト名を使う）
  }

  // ボタンアニメーション
  const btn = document.getElementById('complete-btn');
  btn.classList.remove('complete-bounce');
  void btn.offsetWidth;
  btn.classList.add('complete-bounce');

  // パーツ情報文字列
  const partsInfo = CATEGORY_ORDER.map(cat => {
    const data = PARTS_DATA[cat];
    const variant = data.variants[state.selections[cat]];
    return `${data.label}:${variant.name}`;
  }).join(' / ');

  // オーバーレイ表示
  setTimeout(() => {
    document.getElementById('overlay-avatar-name').textContent = state.avatarName;
    document.getElementById('overlay-parts-info').textContent = partsInfo;

    const overlay = document.getElementById('complete-overlay');
    overlay.style.display = 'flex';
    requestAnimationFrame(() => {
      overlay.classList.add('show');
    });
  }, 300);
}

/**
 * オーバーレイを閉じる
 */
function closeOverlay() {
  const overlay = document.getElementById('complete-overlay');
  overlay.classList.remove('show');
  setTimeout(() => {
    overlay.style.display = 'none';
  }, 400);
}

/**
 * バトルへ遷移（モックアップ）
 */
function startBattle() {
  // アバター情報をまとめる
  const avatarData = {
    name: state.avatarName,
    selections: { ...state.selections },
    parts: {}
  };

  CATEGORY_ORDER.forEach(cat => {
    const variant = PARTS_DATA[cat].variants[state.selections[cat]];
    avatarData.parts[cat] = {
      id: variant.id,
      name: variant.name
    };
  });

  console.log('=== Avatar Created ===');
  console.log(JSON.stringify(avatarData, null, 2));

  // 本番では navigate('battle', avatarData) など
  alert(
    `🥊 ターゲット「${state.avatarName}」と戦闘開始！\n\n` +
    `パーツ構成:\n` +
    CATEGORY_ORDER.map(cat => {
      const d = PARTS_DATA[cat];
      const v = d.variants[state.selections[cat]];
      return `  ${d.label}: ${v.name}`;
    }).join('\n') +
    `\n\n（バトル画面に遷移します - モックアップ）`
  );

  closeOverlay();
}

// =============================================================
// キーボードショートカット
// =============================================================

document.addEventListener('keydown', (e) => {
  // 入力フィールドにフォーカスがあるときはスキップ
  if (document.activeElement.tagName === 'INPUT') return;

  switch (e.key) {
    case 'ArrowLeft':
      e.preventDefault();
      prevPart();
      break;
    case 'ArrowRight':
      e.preventDefault();
      nextPart();
      break;
    case 'ArrowUp':
      e.preventDefault();
      switchToPrevCategory();
      break;
    case 'ArrowDown':
      e.preventDefault();
      switchToNextCategory();
      break;
    case 'r':
    case 'R':
      randomizeAvatar();
      break;
    case 'Enter':
      if (!document.getElementById('complete-overlay').classList.contains('show')) {
        completeAvatar();
      }
      break;
    case 'Escape':
      if (document.getElementById('complete-overlay').classList.contains('show')) {
        closeOverlay();
      }
      break;
  }
});

/**
 * 前のカテゴリへ切り替え
 */
function switchToPrevCategory() {
  const currentIdx = CATEGORY_ORDER.indexOf(state.activeCategory);
  const prevIdx = (currentIdx - 1 + CATEGORY_ORDER.length) % CATEGORY_ORDER.length;
  switchCategory(CATEGORY_ORDER[prevIdx]);
}

/**
 * 次のカテゴリへ切り替え
 */
function switchToNextCategory() {
  const currentIdx = CATEGORY_ORDER.indexOf(state.activeCategory);
  const nextIdx = (currentIdx + 1) % CATEGORY_ORDER.length;
  switchCategory(CATEGORY_ORDER[nextIdx]);
}
