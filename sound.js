// 효과음: 파일 없이 Web Audio로 그때그때 합성한다. 제도실 분위기에 맞춰 작고 건조한 소리 위주.
// (연필 사각임, 지우개 문지름, 종이 넘김, 도장 '쿵', 승인 차임)
(function () {
  var KEY = 'iso-sound';
  var ctx = null, master = null, noiseBuf = null;
  var on = localStorage.getItem(KEY) !== 'off';

  function ready() {
    if (!on) return false;
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.55;
      master.connect(ctx.destination);
      // 1초짜리 백색 잡음을 하나 만들어 두고 돌려 쓴다
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      var d = noiseBuf.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    loadPencil();
    if (ctx.state === 'suspended') ctx.resume();
    return true;
  }

  // 연필 획 소리: 실제 연필 녹음(assets/pencil-loop.mp3)을 돌려 쓴다.
  // 원본(freesound pencil 29272)에서 연필을 뗀 무음 구간을 지우고, 끝과 처음을 겹쳐 이어
  // 18초짜리 끊김 없는 루프로 만들었다. 획마다 루프의 아무 지점에서 시작해 매번 조금씩 다르게 들린다.
  var pencilBuf = null, pencilLoading = false;
  // 첫 클릭/키 입력 때 오디오를 미리 깨워 둔다 (첫 획부터 소리가 나도록)
  ['pointerdown', 'keydown'].forEach(function (ev) {
    document.addEventListener(ev, function () { try { ready(); } catch (e) {} }, { capture: true, once: true });
  });
  var pencilData = fetch('assets/pencil-loop.mp3').then(function (r) { return r.arrayBuffer(); }).catch(function () { return null; });
  function loadPencil() {
    if (pencilBuf || pencilLoading) return;
    pencilLoading = true;
    pencilData.then(function (ab) {
      if (!ab) return;
      return ctx.decodeAudioData(ab.slice(0)).then(function (b) {
        pencilBuf = b;
        if (waiting) { var m = waiting; waiting = null; strokeStart(m); }   // 디코딩 중에 시작한 획도 이어서 소리 낸다
      });
    }).catch(function () {}).then(function () { pencilLoading = false; });
  }

  var stroke = null, waiting = null;
  function strokeStart(mode) {
    strokeEnd();
    loadPencil();
    if (!pencilBuf) { waiting = mode; return; }
    var erase = mode === 'eraser';
    var src = ctx.createBufferSource();
    src.buffer = pencilBuf; src.loop = true;
    src.loopStart = 0.06; src.loopEnd = pencilBuf.duration - 0.06;   // mp3 앞뒤 여백 건너뛰기
    // 지우개는 같은 녹음을 느리고 둔하게 돌려 고무로 문지르는 소리로
    src.playbackRate.value = erase ? 0.62 : 1;
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass';
    lp.frequency.value = erase ? 2400 : 9000;
    var g = ctx.createGain(); g.gain.value = 0.0001;
    src.connect(lp); lp.connect(g); g.connect(master);
    src.start(0, 0.06 + Math.random() * (pencilBuf.duration - 1));
    stroke = { src: src, g: g, erase: erase };
  }
  function strokeMove(speed) {   // speed: 격자 칸/초
    if (!stroke) return;
    var t = ctx.currentTime;
    var moving = speed > 0.15;
    var v = Math.min(speed / 6, 1);
    // 움직이는 동안만 들리고, 빠를수록 조금 크고 조금 빨리 긁힌다
    var vol = moving ? (stroke.erase ? 1.1 : 0.9) * (0.65 + 0.35 * v) : 0.0001;
    stroke.g.gain.setTargetAtTime(vol, t, moving ? 0.03 : 0.07);
    var base = stroke.erase ? 0.62 : 1;
    stroke.src.playbackRate.setTargetAtTime(base * (0.92 + 0.16 * v), t, 0.1);
  }
  function strokeEnd() {
    waiting = null;
    if (!stroke) return;
    var t = ctx.currentTime, s = stroke; stroke = null;
    s.g.gain.cancelScheduledValues(t);
    s.g.gain.setTargetAtTime(0.0001, t, 0.05);
    s.src.stop(t + 0.35);
  }

  // 잡음 한 토막: 필터 종류/주파수, 길이, 음량, 시작 지연
  function noise(o) {
    var t = ctx.currentTime + (o.at || 0);
    var src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    src.playbackRate.value = o.rate || 1;
    var f = ctx.createBiquadFilter();
    f.type = o.type || 'bandpass';
    f.frequency.setValueAtTime(o.f, t);
    if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t + o.dur);
    f.Q.value = o.q || 1;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(o.vol, t + (o.attack || 0.004));
    g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
    src.connect(f); f.connect(g); g.connect(master);
    src.start(t, Math.random() * 0.5, o.dur + 0.05);
  }

  // 사인/삼각파 한 음
  function tone(o) {
    var t = ctx.currentTime + (o.at || 0);
    var osc = ctx.createOscillator();
    osc.type = o.wave || 'sine';
    osc.frequency.setValueAtTime(o.f, t);
    if (o.f2) osc.frequency.exponentialRampToValueAtTime(o.f2, t + o.dur);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(o.vol, t + (o.attack || 0.006));
    g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
    osc.connect(g); g.connect(master);
    osc.start(t); osc.stop(t + o.dur + 0.05);
  }

  var S = {
    // 연필/지우개 획: 누를 때 시작, 움직임마다 속도 전달, 뗄 때 끝
    strokeStart: strokeStart,
    strokeMove: strokeMove,
    strokeEnd: strokeEnd,
    undo: function () { tone({ wave: 'triangle', f: 660, f2: 440, dur: 0.09, vol: 0.09 }); },
    // 전부 지우기: 종이를 쓸어내는 긴 소리
    clear: function () { noise({ type: 'bandpass', f: 600, f2: 2400, q: 0.6, dur: 0.38, vol: 0.2, attack: 0.08 }); },
    // 도구 바꿈, 작은 버튼
    click: function () { tone({ wave: 'triangle', f: 1400, dur: 0.035, vol: 0.06, attack: 0.002 }); },
    // 도면 넘김: 종이 스치는 소리
    sheet: function () { noise({ type: 'bandpass', f: 1800, f2: 700, q: 0.5, dur: 0.3, vol: 0.13, attack: 0.06 }); },
    // 승인: 도장이 찍히는 순간(at)에 '쿵' + 맑은 두 음
    approve: function (at) {
      at = at || 0;
      tone({ f: 150, f2: 55, dur: 0.22, vol: 0.5, attack: 0.003, at: at });
      noise({ type: 'lowpass', f: 900, dur: 0.08, vol: 0.35, attack: 0.002, at: at });
      tone({ f: 784, dur: 0.6, vol: 0.09, at: at + 0.08 });
      tone({ f: 1175, dur: 0.9, vol: 0.08, at: at + 0.18 });
      tone({ f: 1568, dur: 1.0, vol: 0.035, at: at + 0.18 });
    },
    // 승인 전 선 따라 그리기: 선마다 가벼운 틱
    trace: function (n, step) {
      for (var i = 0; i < n; i++) {
        noise({ type: 'bandpass', f: 3000 + i * 40, q: 4, dur: 0.03, vol: 0.06, at: i * step });
      }
    },
    // 반려: 둔한 도장 + 낮게 떨어지는 두 음
    reject: function () {
      tone({ f: 120, f2: 60, dur: 0.18, vol: 0.4, attack: 0.003 });
      noise({ type: 'lowpass', f: 700, dur: 0.07, vol: 0.3, attack: 0.002 });
      tone({ wave: 'triangle', f: 311, dur: 0.16, vol: 0.08, at: 0.1 });
      tone({ wave: 'triangle', f: 233, dur: 0.28, vol: 0.08, at: 0.24 });
    },
    // 모든 도면 완료: 올라가는 세 음
    done: function (at) {
      [523, 659, 784, 1047].forEach(function (f, i) { tone({ f: f, dur: 0.7, vol: 0.07, at: (at || 0) + 0.3 + i * 0.12 }); });
    }
  };

  var api = {};
  Object.keys(S).forEach(function (k) {
    api[k] = function () { try { if (ready()) S[k].apply(null, arguments); } catch (e) { /* 소리는 실패해도 게임은 계속 */ } };
  });
  api.isOn = function () { return on; };
  api.setOn = function (v) {
    if (!v && ctx) strokeEnd();
    on = !!v;
    localStorage.setItem(KEY, on ? 'on' : 'off');
    if (on) api.click();
  };
  window.Sfx = api;
})();
