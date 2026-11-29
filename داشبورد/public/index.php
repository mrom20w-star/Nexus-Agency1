<?php
/**
 * Nexus Agency — بوابة موافقة المطور (index.php)
 * تعمل مباشرة على استضافات PHP/cPanel وترتبط لحظياً بقاعدة بيانات Firebase (moorrcv).
 */
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
?>
<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>بوابة موافقة المطور — index.php | Nexus Agency</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=JetBrains+Mono:wght@500;700&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100dvh;
      font-family: 'IBM Plex Sans Arabic', system-ui, sans-serif;
      background-color: #0f0b0c;
      background-image:
        radial-gradient(ellipse at top, rgba(196,69,75,0.24), transparent 62%),
        radial-gradient(ellipse at bottom left, rgba(184,59,68,0.14), transparent 55%);
      color: #ffffff;
    }
    .mono { font-family: 'JetBrains Mono', monospace; }
    .wrap { max-width: 980px; margin: 0 auto; padding: 20px 16px 40px; }
    .card {
      border-radius: 18px;
      border: 1px solid rgba(196,69,75,0.28);
      background: rgba(26,16,19,0.74);
      backdrop-filter: blur(16px);
      box-shadow: 0 22px 60px rgba(0,0,0,0.55);
      padding: 20px;
    }
    .btn {
      border-radius: 11px;
      padding: 9px 15px;
      font-weight: 700;
      font-size: 13px;
      cursor: pointer;
      border: 1px solid rgba(242,155,159,0.25);
      background: rgba(184,59,68,0.85);
      color: #fff;
      font-family: inherit;
      transition: background 0.15s ease;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .btn:hover { background: rgba(201,74,83,0.92); }
    .btn-green { background: rgba(0,227,68,0.18); border-color: rgba(0,227,68,0.35); color: #00e344; }
    .btn-green:hover { background: rgba(0,227,68,0.28); }
    .btn-red { background: rgba(227,93,106,0.18); border-color: rgba(227,93,106,0.4); color: #fda4af; }
    .btn-red:hover { background: rgba(227,93,106,0.32); }
    .btn-ghost { background: rgba(36,19,23,0.75); border-color: rgba(196,69,75,0.3); color: #e2d4d6; }
    .input {
      width: 100%;
      border-radius: 11px;
      border: 1px solid rgba(196,69,75,0.26);
      background: rgba(18,9,11,0.78);
      color: #fff;
      padding: 11px 14px;
      font-size: 14px;
      font-family: inherit;
      outline: none;
    }
    .input:focus { border-color: #d15b62; }
    .row {
      border-radius: 13px;
      border: 1px solid rgba(196,69,75,0.25);
      background: rgba(18,9,11,0.76);
      padding: 14px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .badge {
      display: inline-block;
      padding: 3px 9px;
      border-radius: 7px;
      font-size: 11.5px;
      font-weight: 700;
    }
    .hidden { display: none !important; }
  </style>
</head>
<body>
  <div class="wrap">
    <div id="loginView" class="card" style="max-width:440px;margin:48px auto;">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;">
        <strong style="font-size:17px;">Nexus Agency</strong>
        <span class="badge mono" style="background:rgba(196,69,75,0.2);border:1px solid rgba(196,69,75,0.4);color:#f09599;">index.php</span>
      </div>
      <h2 style="margin:0 0 6px;font-size:20px;">بوابة موافقة المطور</h2>
      <p style="margin:0 0 18px;font-size:13px;color:#c7b3b6;">أدخل كلمة مرور المطور (أو كلمة مرور لوحة الإدارة) لإدارة دخول الداشبورد لايف.</p>
      <div id="authErr" class="hidden" style="margin-bottom:12px;padding:10px 12px;border-radius:10px;border:1px solid rgba(227,93,106,0.45);background:rgba(227,93,106,0.15);color:#fda4af;font-size:12.5px;"></div>
      <form id="authForm" style="display:grid;gap:12px;">
        <input id="devPass" type="password" class="input" placeholder="كلمة مرور المطور" required />
        <button type="submit" class="btn" style="justify-content:center;padding:11px;">دخول بوابة المطور</button>
      </form>
    </div>

    <div id="consoleView" class="hidden" style="display:grid;gap:18px;">
      <div class="card" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;">
        <div>
          <div style="display:flex;align-items:center;gap:8px;">
            <h1 style="margin:0;font-size:18px;">بوابة موافقة المطور</h1>
            <span class="badge mono" style="background:rgba(196,69,75,0.2);border:1px solid rgba(196,69,75,0.4);color:#f09599;">index.php</span>
          </div>
          <div style="font-size:12.5px;color:#c7b3b6;margin-top:4px;">الموافقة الفورية على دخول الداشبورد أو الطرد الفوري في نفس اللحظة</div>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          <a href="./" class="btn btn-ghost">فتح الداشبورد</a>
          <button id="revokeAllBtn" type="button" class="btn btn-red">رفض وإخراج الكل الآن</button>
          <button id="logoutBtn" type="button" class="btn btn-ghost">خروج</button>
        </div>
      </div>

      <div class="card">
        <h3 style="margin:0 0 12px;font-size:15px;">طلبات دخول بانتظار موافقة المطور (<span id="pendingCount">0</span>)</h3>
        <div id="pendingList" style="display:grid;gap:10px;"></div>
      </div>

      <div class="card">
        <h3 style="margin:0 0 12px;font-size:15px;">الأجهزة المصرح لها داخل الداشبورد حالياً (<span id="approvedCount">0</span>)</h3>
        <div id="approvedList" style="display:grid;gap:10px;"></div>
      </div>

      <div class="card">
        <h3 style="margin:0 0 12px;font-size:15px;color:#fda4af;">الطلبات المرفوضة (<span id="rejectedCount">0</span>)</h3>
        <div id="rejectedList" style="display:grid;gap:10px;"></div>
      </div>
    </div>
  </div>

  <script src="https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js"></script>
  <script src="https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore-compat.js"></script>
  <script>
    (function () {
      const firebaseConfig = {
        apiKey: "AIzaSyBvG-eGAih3HUmcnFQsIDZZWUEs4eeFVKA",
        authDomain: "moorrcv.firebaseapp.com",
        projectId: "moorrcv",
        storageBucket: "moorrcv.firebasestorage.app",
        messagingSenderId: "511044160505",
        appId: "1:511044160505:web:c2372a921d5fa01dc90b28",
        measurementId: "G-F1M5B7V74R"
      };
      firebase.initializeApp(firebaseConfig);
      const db = firebase.firestore();

      function pureSha256(str) {
        const bytes = new TextEncoder().encode(str);
        const K = new Uint32Array([
          0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
          0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
          0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
          0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
          0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
          0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
          0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
          0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2
        ]);
        const H = new Uint32Array([0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19]);
        const bitLen = bytes.length * 8;
        const padLen = ((bytes.length + 9 + 63) >> 6) << 6;
        const padded = new Uint8Array(padLen);
        padded.set(bytes); padded[bytes.length] = 0x80;
        const view = new DataView(padded.buffer);
        view.setUint32(padLen - 8, Math.floor(bitLen / 0x100000000), false);
        view.setUint32(padLen - 4, bitLen >>> 0, false);
        const w = new Uint32Array(64);
        const rotr = (n, x) => (x >>> n) | (x << (32 - n));
        for (let off = 0; off < padLen; off += 64) {
          for (let i = 0; i < 16; i++) w[i] = view.getUint32(off + i * 4, false);
          for (let i = 16; i < 64; i++) {
            const s0 = rotr(7, w[i-15]) ^ rotr(18, w[i-15]) ^ (w[i-15] >>> 3);
            const s1 = rotr(17, w[i-2]) ^ rotr(19, w[i-2]) ^ (w[i-2] >>> 10);
            w[i] = (w[i-16] + s0 + w[i-7] + s1) >>> 0;
          }
          let [a,b,c,d,e,f,g,h] = H;
          for (let i = 0; i < 64; i++) {
            const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
            const ch = (e & f) ^ (~e & g);
            const t1 = (h + S1 + ch + K[i] + w[i]) >>> 0;
            const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
            const maj = (a & b) ^ (a & c) ^ (b & c);
            const t2 = (S0 + maj) >>> 0;
            h=g; g=f; f=e; e=(d+t1)>>>0; d=c; c=b; b=a; a=(t1+t2)>>>0;
          }
          H[0]=(H[0]+a)>>>0; H[1]=(H[1]+b)>>>0; H[2]=(H[2]+c)>>>0; H[3]=(H[3]+d)>>>0;
          H[4]=(H[4]+e)>>>0; H[5]=(H[5]+f)>>>0; H[6]=(H[6]+g)>>>0; H[7]=(H[7]+h)>>>0;
        }
        return Array.from(H).map(v => v.toString(16).padStart(8, '0')).join('');
      }

      const SESSION_KEY = 'nexus_dev_index_console_authed';
      const loginView = document.getElementById('loginView');
      const consoleView = document.getElementById('consoleView');
      const authErr = document.getElementById('authErr');
      let unsub = null;

      function startListening() {
        loginView.classList.add('hidden');
        consoleView.classList.remove('hidden');
        if (unsub) unsub();
        unsub = db.collection('dashboard_access_requests').onSnapshot((snap) => {
          const items = snap.docs.map(d => Object.assign({ id: d.id }, d.data()))
            .sort((a, b) => Date.parse(b.updatedAt || b.requestedAt || 0) - Date.parse(a.updatedAt || a.requestedAt || 0));
          renderLists(items);
        });
      }

      async function setDecision(id, status) {
        const now = new Date().toISOString();
        const patch = { status, updatedAt: now };
        if (status === 'approved') { patch.approvedAt = now; patch.rejectedAt = null; }
        if (status === 'rejected') { patch.rejectedAt = now; }
        await db.collection('dashboard_access_requests').doc(id).set(patch, { merge: true });
      }

      function renderLists(items) {
        const pending = items.filter(x => x.status === 'pending');
        const approved = items.filter(x => x.status === 'approved');
        const rejected = items.filter(x => x.status === 'rejected');
        document.getElementById('pendingCount').textContent = String(pending.length);
        document.getElementById('approvedCount').textContent = String(approved.length);
        document.getElementById('rejectedCount').textContent = String(rejected.length);

        const mkRow = (item, btns) => {
          const div = document.createElement('div');
          div.className = 'row';
          const info = document.createElement('div');
          const code = document.createElement('span');
          code.className = 'badge mono';
          code.style.cssText = 'background:rgba(196,69,75,0.18);border:1px solid rgba(196,69,75,0.35);color:#f09599;margin-left:8px;';
          code.textContent = item.shortCode || item.id;
          const label = document.createElement('strong');
          label.textContent = item.deviceLabel || 'جهاز غير معروف';
          const meta = document.createElement('div');
          meta.style.cssText = 'font-size:11.5px;color:#a38f92;margin-top:4px;';
          meta.textContent = 'الوقت: ' + new Date(item.updatedAt || item.requestedAt || Date.now()).toLocaleString('ar-EG');
          info.appendChild(code); info.appendChild(label); info.appendChild(meta);
          const actions = document.createElement('div');
          actions.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;';
          btns.forEach(b => actions.appendChild(b));
          div.appendChild(info); div.appendChild(actions);
          return div;
        };

        const pBox = document.getElementById('pendingList');
        pBox.innerHTML = pending.length ? '' : '<div style="color:#a38f92;font-size:13px;">لا توجد طلبات معلقة حالياً.</div>';
        pending.forEach(item => {
          const okBtn = document.createElement('button'); okBtn.className = 'btn btn-green'; okBtn.textContent = 'موافقة ودخول';
          okBtn.onclick = () => setDecision(item.id, 'approved');
          const noBtn = document.createElement('button'); noBtn.className = 'btn btn-red'; noBtn.textContent = 'رفض';
          noBtn.onclick = () => setDecision(item.id, 'rejected');
          pBox.appendChild(mkRow(item, [okBtn, noBtn]));
        });

        const aBox = document.getElementById('approvedList');
        aBox.innerHTML = approved.length ? '' : '<div style="color:#a38f92;font-size:13px;">لا يوجد جهاز مصرح له حالياً.</div>';
        approved.forEach(item => {
          const kickBtn = document.createElement('button'); kickBtn.className = 'btn btn-red'; kickBtn.textContent = 'رفض وإخراج الآن';
          kickBtn.onclick = () => setDecision(item.id, 'rejected');
          aBox.appendChild(mkRow(item, [kickBtn]));
        });

        const rBox = document.getElementById('rejectedList');
        rBox.innerHTML = rejected.length ? '' : '<div style="color:#a38f92;font-size:13px;">لا توجد أجهزة مرفوضة.</div>';
        rejected.forEach(item => {
          const allowBtn = document.createElement('button'); allowBtn.className = 'btn btn-green'; allowBtn.textContent = 'إعادة الموافقة';
          allowBtn.onclick = () => setDecision(item.id, 'approved');
          const delBtn = document.createElement('button'); delBtn.className = 'btn btn-ghost'; delBtn.textContent = 'حذف';
          delBtn.onclick = () => db.collection('dashboard_access_requests').doc(item.id).delete();
          rBox.appendChild(mkRow(item, [allowBtn, delBtn]));
        });
      }

      document.getElementById('authForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        authErr.classList.add('hidden');
        const pass = document.getElementById('devPass').value.trim();
        try {
          const snap = await db.collection('platform_meta').doc('config').get();
          const d = snap.exists ? snap.data() : {};
          const salt = d.devApprovalSalt || d.adminSalt || '';
          const hash = d.devApprovalHash || d.adminHash || '';
          if (!salt || !hash || pureSha256(salt + ':' + pass) !== hash) {
            authErr.textContent = 'كلمة مرور المطور غير صحيحة';
            authErr.classList.remove('hidden');
            return;
          }
          sessionStorage.setItem(SESSION_KEY, '1');
          startListening();
        } catch (err) {
          authErr.textContent = 'تعذر الاتصال بقاعدة البيانات';
          authErr.classList.remove('hidden');
        }
      });

      document.getElementById('revokeAllBtn').addEventListener('click', async () => {
        const snap = await db.collection('dashboard_access_requests').where('status', '==', 'approved').get();
        const now = new Date().toISOString();
        await Promise.all(snap.docs.map(d => d.ref.update({ status: 'rejected', rejectedAt: now, updatedAt: now })));
      });

      document.getElementById('logoutBtn').addEventListener('click', () => {
        sessionStorage.removeItem(SESSION_KEY);
        if (unsub) { unsub(); unsub = null; }
        consoleView.classList.add('hidden');
        loginView.classList.remove('hidden');
      });

      if (sessionStorage.getItem(SESSION_KEY) === '1') {
        startListening();
      }
    })();
  </script>
</body>
</html>
