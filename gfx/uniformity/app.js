"use strict";

/* ============================== helpers ============================== */
function clamp01(v) {
    return v < 0 ? 0 : (v > 1 ? 1 : v);
}

function softEdge(d, r, soft) {
    return 1 - clamp01((d - (r - soft)) / soft);
}

function rgbToHsl(r, g, b) {
    r /= 255;
    g /= 255;
    b /= 255;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) * 0.5, d = mx - mn, s = 0, h = 0;
    if (d > 0) {
        s = d / (1 - Math.abs(2 * l - 1));
        if (mx === r) {
            h = ((g - b) / d) % 6;
            if (h < 0) h += 6;
        } else if (mx === g) {
            h = (b - r) / d + 2;
        } else {
            h = (r - g) / d + 4;
        }
        h /= 6;
    }
    return [h * 360, s, l];
}

function hslToRgb(h, s, l) {
    h = ((h % 360) + 360) % 360 / 360;

    function f(p, q, t) {
        if (t < 0) t += 1;
        if (t > 1) t -= 1;
        if (t < 1 / 6) return p + (q - p) * 6 * t;
        if (t < 1 / 2) return q;
        if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
        return p;
    }

    if (s === 0) {
        var v = l * 255;
        return [v, v, v];
    }
    var q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
    return [f(p, q, h + 1 / 3) * 255, f(p, q, h) * 255, f(p, q, h - 1 / 3) * 255];
}

function shiftRgb(rgb, deg) {
    var hsl = rgbToHsl(rgb[0], rgb[1], rgb[2]);
    return hslToRgb(hsl[0] + deg, hsl[1], hsl[2]);
}

/* ================= synthesized source image (yellow dot lattice + refracting glasses) ================= */
function buildProceduralSource() {
    var W = 1200, H = 800, cv = document.createElement("canvas");
    cv.width = W;
    cv.height = H;
    var c2 = cv.getContext("2d"), img = c2.createImageData(W, H), d = img.data;
    var YEL = [233, 225, 35], BLK = [10, 10, 8], S = 46, R = 17;

    function dotDist(x, y, spacing) {
        var rowH = spacing * 0.9, j0 = Math.floor(y / rowH), best = 1e18, j, i, off, px, py, dx, dy, d2;
        for (j = j0 - 1; j <= j0 + 1; j++) {
            off = (((j % 2) + 2) % 2) ? spacing * 0.5 : 0;
            var i0 = Math.floor((x - off) / spacing);
            for (i = i0 - 1; i <= i0 + 1; i++) {
                px = i * spacing + off;
                py = j * rowH;
                dx = x - px;
                dy = y - py;
                d2 = dx * dx + dy * dy;
                if (d2 < best) best = d2;
            }
        }
        return Math.sqrt(best);
    }

    var glasses = [
        {cx: 370, bowlBot: 370, hwTop: 262, hwBot: 42, stemW: 40},
        {cx: 845, bowlBot: 405, hwTop: 290, hwBot: 46, stemW: 45}
    ];

    function glassAt(x, y) {
        for (var g = 0; g < 2; g++) {
            var G = glasses[g], hw;
            if (y <= G.bowlBot) {
                var t = y / G.bowlBot;
                hw = G.hwTop + (G.hwBot - G.hwTop) * Math.pow(t, 1.25);
                if (Math.abs(x - G.cx) <= hw) return {G: G, nx: (x - G.cx) / hw, t: t, zone: 0, hw: hw};
            } else {
                var ts = (y - G.bowlBot) / (H - G.bowlBot);
                hw = G.stemW * (0.75 + 0.45 * ts) + ts * ts * ts * 18;
                if (Math.abs(x - G.cx) <= hw) return {G: G, nx: (x - G.cx) / hw, t: ts, zone: 1, hw: hw};
            }
        }
        return null;
    }

    var x, y, p = 0;
    for (y = 0; y < H; y++) {
        for (x = 0; x < W; x++) {
            var gi = glassAt(x, y), lum, cr, cg, cb;
            if (!gi) {
                lum = softEdge(dotDist(x, y, S), R, 6);
                cr = BLK[0] + (YEL[0] - BLK[0]) * lum;
                cg = BLK[1] + (YEL[1] - BLK[1]) * lum;
                cb = BLK[2] + (YEL[2] - BLK[2]) * lum;
            } else {
                var m = gi.zone === 0 ? 0.40 : 0.26, nx = gi.nx;
                var X = gi.G.cx + (x - gi.G.cx) * m + Math.sin(nx * Math.PI) * 14;
                var Yc = y * m + (1 - nx * nx) * 46 * m + (gi.zone === 1 ? Math.sin(y * 0.05) * 6 : 0);
                lum = softEdge(dotDist(X, Yc, S * m), R * m * 0.92, 3 * m + 1);
                if (gi.zone === 0 && gi.t > 0.80) {
                    lum *= (Math.abs(nx) > 0.86) ? 0.9 : 0.12;
                }
                if (gi.zone === 1 && Math.abs(nx) > 0.82) {
                    lum *= 0.15;
                }
                cr = BLK[0] + (YEL[0] - BLK[0]) * lum;
                cg = BLK[1] + (YEL[1] - BLK[1]) * lum;
                cb = BLK[2] + (YEL[2] - BLK[2]) * lum;
                if (gi.zone === 1 && gi.t < 0.18) {
                    var k = (0.18 - gi.t) / 0.18 * 0.5 * lum;
                    cr = Math.min(255, cr + k * 90);
                    cg = Math.max(0, cg - k * 40);
                    cb = Math.min(255, cb + k * 30);
                }
            }
            d[p++] = cr;
            d[p++] = cg;
            d[p++] = cb;
            d[p++] = 255;
        }
    }
    c2.putImageData(img, 0, 0);
    return cv;
}

/* ============================== state ============================== */
var state = {N: 200, smooth: false, speed: 15, playing: true, pos: 0};

function stepDeg() {
    return 360 / state.N;
}

var viewCanvas = document.getElementById("view");
var gl = viewCanvas.getContext("webgl", {antialias: false}) || viewCanvas.getContext("experimental-webgl");
var ctx2d = gl ? null : viewCanvas.getContext("2d");
var sourceCanvas = null, dominant = [233, 225, 35];
var uShiftLoc = null, tex = null;
var baseH = null, baseS = null, baseL = null, cpuImg = null;

/* ---------- WebGL setup ---------- */
var VSH = "attribute vec2 aPos; varying vec2 vUv; void main(){ vUv=aPos*0.5+0.5; gl_Position=vec4(aPos,0.0,1.0); }";
var FSH = [
    "#ifdef GL_FRAGMENT_PRECISION_HIGH", "precision highp float;", "#else", "precision mediump float;", "#endif",
    "uniform sampler2D uTex; uniform float uShift; varying vec2 vUv;",
    "vec3 rgb2hsl(vec3 c){",
    "  float mx=max(c.r,max(c.g,c.b)); float mn=min(c.r,min(c.g,c.b));",
    "  float l=(mx+mn)*0.5; float dd=mx-mn; float s=0.0; float h=0.0;",
    "  if(dd>0.0){ s=dd/(1.0-abs(2.0*l-1.0));",
    "    if(mx==c.r){ h=mod((c.g-c.b)/dd,6.0); }",
    "    else if(mx==c.g){ h=(c.b-c.r)/dd+2.0; }",
    "    else{ h=(c.r-c.g)/dd+4.0; }",
    "    h/=6.0; }",
    "  return vec3(h,s,l); }",
    "float hue2rgb(float p,float q,float t){",
    "  if(t<0.0)t+=1.0; if(t>1.0)t-=1.0;",
    "  if(t<1.0/6.0)return p+(q-p)*6.0*t;",
    "  if(t<0.5)return q;",
    "  if(t<2.0/3.0)return p+(q-p)*(2.0/3.0-t)*6.0;",
    "  return p; }",
    "vec3 hsl2rgb(vec3 c){",
    "  if(c.y==0.0)return vec3(c.z);",
    "  float q=c.z<0.5? c.z*(1.0+c.y) : c.z+c.y-c.z*c.y;",
    "  float p=2.0*c.z-q;",
    "  return vec3(hue2rgb(p,q,c.x+1.0/3.0),hue2rgb(p,q,c.x),hue2rgb(p,q,c.x-1.0/3.0)); }",
    "void main(){",
    "  vec4 tx=texture2D(uTex,vUv);",
    "  vec3 hsl=rgb2hsl(tx.rgb);",
    "  hsl.x=fract(hsl.x+uShift/360.0);",
    "  gl_FragColor=vec4(hsl2rgb(hsl),tx.a); }"
].join("\n");

function compileShader(src, type) {
    var sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
    return sh;
}

if (gl) {
    var prog = gl.createProgram();
    gl.attachShader(prog, compileShader(VSH, gl.VERTEX_SHADER));
    gl.attachShader(prog, compileShader(FSH, gl.FRAGMENT_SHADER));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    var buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    uShiftLoc = gl.getUniformLocation(prog, "uShift");
    tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
}

/* ---------- source handling ---------- */
function sizeView() {
    var cap = gl ? 2000 : 420, w = sourceCanvas.width, h = sourceCanvas.height;
    var sc = Math.min(1, cap / Math.max(w, h));
    viewCanvas.width = Math.max(2, Math.round(w * sc));
    viewCanvas.height = Math.max(2, Math.round(h * sc));
    if (gl) gl.viewport(0, 0, viewCanvas.width, viewCanvas.height);
}

function uploadTexture() {
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sourceCanvas);
}

function buildCpuBase() {
    var tmp = document.createElement("canvas");
    tmp.width = viewCanvas.width;
    tmp.height = viewCanvas.height;
    var tc = tmp.getContext("2d");
    tc.drawImage(sourceCanvas, 0, 0, tmp.width, tmp.height);
    cpuImg = tc.getImageData(0, 0, tmp.width, tmp.height);
    var n = tmp.width * tmp.height;
    baseH = new Float32Array(n);
    baseS = new Float32Array(n);
    baseL = new Float32Array(n);
    var px = cpuImg.data;
    for (var i = 0; i < n; i++) {
        var hsl = rgbToHsl(px[i * 4], px[i * 4 + 1], px[i * 4 + 2]);
        baseH[i] = hsl[0];
        baseS[i] = hsl[1];
        baseL[i] = hsl[2];
    }
}

function computeDominant() {
    var tw = 96, th = Math.max(2, Math.round(96 * sourceCanvas.height / sourceCanvas.width));
    var tmp = document.createElement("canvas");
    tmp.width = tw;
    tmp.height = th;
    var tc = tmp.getContext("2d");
    tc.drawImage(sourceCanvas, 0, 0, tw, th);
    var px = tc.getImageData(0, 0, tw, th).data, ar = 0, ag = 0, ab = 0, cnt = 0;
    for (var i = 0; i < px.length; i += 4) {
        var hsl = rgbToHsl(px[i], px[i + 1], px[i + 2]);
        if (hsl[1] > 0.3 && hsl[2] > 0.2 && hsl[2] < 0.9) {
            ar += px[i];
            ag += px[i + 1];
            ab += px[i + 2];
            cnt++;
        }
    }
    return cnt ? [Math.round(ar / cnt), Math.round(ag / cnt), Math.round(ab / cnt)] : [233, 225, 35];
}

function setSource(cv) {
    sourceCanvas = cv;
    sizeView();
    if (gl) uploadTexture(); else buildCpuBase();
    dominant = computeDominant();
    prerenderTicks();
    btnResetImage.hidden = cv === defaultSource;
}

/* ---------- render ---------- */
function render(hue) {
    if (gl) {
        gl.uniform1f(uShiftLoc, hue);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    } else {
        var n = baseH.length, out = cpuImg.data, h, s, l, q, p2, t, r, g, b, i;
        for (i = 0; i < n; i++) {
            h = baseH[i] + hue;
            if (h >= 360) h -= 360;
            h /= 360;
            s = baseS[i];
            l = baseL[i];
            if (s === 0) {
                r = g = b = l;
            } else {
                q = l < 0.5 ? l * (1 + s) : l + s - l * s;
                p2 = 2 * l - q;
                t = h + 1 / 3;
                if (t > 1) t -= 1;
                r = t < 1 / 6 ? p2 + (q - p2) * 6 * t : (t < 0.5 ? q : (t < 2 / 3 ? p2 + (q - p2) * (2 / 3 - t) * 6 : p2));
                t = h;
                g = t < 1 / 6 ? p2 + (q - p2) * 6 * t : (t < 0.5 ? q : (t < 2 / 3 ? p2 + (q - p2) * (2 / 3 - t) * 6 : p2));
                t = h - 1 / 3;
                if (t < 0) t += 1;
                b = t < 1 / 6 ? p2 + (q - p2) * 6 * t : (t < 0.5 ? q : (t < 2 / 3 ? p2 + (q - p2) * (2 / 3 - t) * 6 : p2));
            }
            out[i * 4] = r * 255;
            out[i * 4 + 1] = g * 255;
            out[i * 4 + 2] = b * 255;
        }
        ctx2d.putImageData(cpuImg, 0, 0);
    }
}

/* ---------- tick strip ---------- */
var ticksCanvas = document.getElementById("ticks");
var ticksCtx = ticksCanvas.getContext("2d");
var ticksOff = document.createElement("canvas");

function prerenderTicks() {
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var w = Math.max(2, Math.round(ticksCanvas.clientWidth * dpr)), h = Math.round(46 * dpr);
    ticksCanvas.width = w;
    ticksCanvas.height = h;
    ticksOff.width = w;
    ticksOff.height = h;
    var oc = ticksOff.getContext("2d");
    oc.fillStyle = "#0e0e0b";
    oc.fillRect(0, 0, w, h);
    var sd = stepDeg(), tw = w / state.N;
    for (var i = 0; i < state.N; i++) {
        var c = shiftRgb(dominant, i * sd);
        oc.fillStyle = "rgb(" + (c[0] | 0) + "," + (c[1] | 0) + "," + (c[2] | 0) + ")";
        oc.fillRect(Math.floor(i * tw), 0, Math.ceil(tw) + 1, h);
    }
}

function drawTicks(dispPos) {
    var w = ticksCanvas.width, h = ticksCanvas.height;
    ticksCtx.clearRect(0, 0, w, h);
    ticksCtx.drawImage(ticksOff, 0, 0);
    var x = (dispPos / state.N) * w;
    ticksCtx.fillStyle = "rgba(255,255,255,.95)";
    ticksCtx.fillRect(x - 1, 0, 2, h);
    ticksCtx.beginPath();
    ticksCtx.moveTo(x - 6, 0);
    ticksCtx.lineTo(x + 6, 0);
    ticksCtx.lineTo(x, 8);
    ticksCtx.closePath();
    ticksCtx.fill();
}

/* ---------- UI refs ---------- */
var btnPlay = document.getElementById("btnPlay"),
    btnBack = document.getElementById("btnStepBack"),
    btnFwd = document.getElementById("btnStepFwd"),
    selFrames = document.getElementById("selFrames"),
    chkSmooth = document.getElementById("chkSmooth"),
    rngSpeed = document.getElementById("rngSpeed"),
    speedVal = document.getElementById("speedVal"),
    rngScrub = document.getElementById("rngScrub"),
    frameOut = document.getElementById("frameOut"),
    hueOut = document.getElementById("hueOut"),
    swatch = document.getElementById("swatch"),
    stage = document.getElementById("stage"),
    btnResetImage = document.getElementById("btnResetImage"),
    fileInput = document.getElementById("fileInput");

function setPlaying(v) {
    state.playing = v;
    btnPlay.textContent = v ? "❚❚ Pause" : "▶ Play";
}

viewCanvas.addEventListener("dblclick", async function () {
    if (!document.fullscreenEnabled) return;
    try {
        if (document.fullscreenElement === viewCanvas) {
            await document.exitFullscreen();
        } else {
            await viewCanvas.requestFullscreen();
        }
    } catch (error) {
        console.warn("Could not toggle fullscreen", error);
    }
});
btnPlay.addEventListener("click", function () {
    setPlaying(!state.playing);
});
btnBack.addEventListener("click", function () {
    setPlaying(false);
    state.pos = ((Math.floor(state.pos) - 1) % state.N + state.N) % state.N;
});
btnFwd.addEventListener("click", function () {
    setPlaying(false);
    state.pos = (Math.floor(state.pos) + 1) % state.N;
});
selFrames.addEventListener("change", function () {
    var hue = state.pos * stepDeg();
    state.N = parseInt(selFrames.value, 10);
    state.pos = (hue / stepDeg()) % state.N;
    prerenderTicks();
});
chkSmooth.addEventListener("change", function () {
    state.smooth = chkSmooth.checked;
});
rngSpeed.addEventListener("input", function () {
    state.speed = +rngSpeed.value;
    speedVal.textContent = state.speed + " f/s";
});
rngScrub.addEventListener("input", function () {
    state.pos = (+rngScrub.value / stepDeg()) % state.N;
});
document.addEventListener("keydown", function (e) {
    var tag = (e.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "select" || tag === "button") return;
    if (e.code === "Space") {
        e.preventDefault();
        setPlaying(!state.playing);
    } else if (e.code === "ArrowRight") {
        setPlaying(false);
        state.pos = (Math.floor(state.pos) + 1) % state.N;
    } else if (e.code === "ArrowLeft") {
        setPlaying(false);
        state.pos = ((Math.floor(state.pos) - 1) % state.N + state.N) % state.N;
    }
});

/* ---------- own image loading ---------- */
function loadIntoSource(img) {
    var cap = 2000, w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
    var sc = Math.min(1, cap / Math.max(w, h));
    var cv = document.createElement("canvas");
    cv.width = Math.max(2, Math.round(w * sc));
    cv.height = Math.max(2, Math.round(h * sc));
    cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
    setSource(cv);
}

btnResetImage.addEventListener("click", function () {
    fileInput.value = "";
    setSource(defaultSource);
});
fileInput.addEventListener("change", function () {
    var f = fileInput.files && fileInput.files[0];
    if (!f) return;
    var rd = new FileReader();
    rd.onload = function () {
        var im = new Image();
        im.onload = function () {
            loadIntoSource(im);
        };
        im.src = rd.result;
    };
    rd.readAsDataURL(f);
});
stage.addEventListener("dragover", function (e) {
    e.preventDefault();
    stage.classList.add("dragover");
});
stage.addEventListener("dragleave", function () {
    stage.classList.remove("dragover");
});
stage.addEventListener("drop", function (e) {
    e.preventDefault();
    stage.classList.remove("dragover");
    var f = e.dataTransfer.files && e.dataTransfer.files[0];
    if (!f || !f.type.match(/^image\//)) return;
    var rd = new FileReader();
    rd.onload = function () {
        var im = new Image();
        im.onload = function () {
            loadIntoSource(im);
        };
        im.src = rd.result;
    };
    rd.readAsDataURL(f);
});
window.addEventListener("resize", prerenderTicks);
window.addEventListener("beforeprint", function () {
    render(displayPosition() * stepDeg());
});

/* ---------- main loop ---------- */
var lastT = performance.now(), lastFrameShown = -1;

function displayPosition() {
    return state.smooth ? state.pos : Math.floor(state.pos);
}

function tick(t) {
    var dt = Math.min(0.1, (t - lastT) / 1000);
    lastT = t;
    if (state.playing) state.pos = (state.pos + dt * state.speed) % state.N;
    var disp = displayPosition();
    var hue = (disp * stepDeg()) % 360;
    render(hue);
    drawTicks(disp);
    var fi = Math.floor(disp);
    if (fi !== lastFrameShown) {
        lastFrameShown = fi;
        frameOut.textContent = "FRAME " + String(fi + 1).padStart(4, "0") + "/" + state.N;
    }
    hueOut.textContent = "HUE +" + hue.toFixed(1).padStart(5, "0") + "°";
    var c = shiftRgb(dominant, hue);
    swatch.style.background = "rgb(" + (c[0] | 0) + "," + (c[1] | 0) + "," + (c[2] | 0) + ")";
    rngScrub.value = hue.toFixed(2);
    requestAnimationFrame(tick);
}

/* ---------- boot ---------- */
var defaultSource = buildProceduralSource();
setSource(defaultSource);
setPlaying(true);
requestAnimationFrame(tick);
