
// === 采样全局容器（整场实验汇总） ===
window.__readingSamples = []; // {picname, mouseState, timestamp, t_rel_ms, x_1280, y_1024}
window.__participantInfo = {}; // 用于存储被试信息

// Define study
const study = lab.util.fromObject({
  "title":"root",
  "type": "lab.flow.Sequence",
  "parameters": {},
  "plugins": [
    { "type": "lab.plugins.Metadata", "path": undefined },
    { "type": "lab.plugins.Download", "filePrefix": "study", "path": undefined }
  ],
  "metadata": { "title": "", "description": "", "repository": "", "contributors": "" },
  "files": {},
  "responses": {},
  "content": [

    // ===================== 获取被试信息（弹出对话框） =====================
    {
      "type": "lab.canvas.Screen",
      "content": [
        {
          "type": "i-text",
          "left": 0, "top": 0, "angle": 0,
          "width": 128, "height": 78.11,
          "stroke": null, "strokeWidth": 1, "fill": "black",
          "text": "请输入以下信息：\n实验编号、姓名首字母、性别（0/1）、年龄",
          "fontStyle": "normal", "fontWeight": "normal", "fontSize": 26,
          "fontFamily": "sans-serif", "lineHeight": 1.2, "textAlign": "center"
        }
      ],
      "viewport": [1920, 1080],
      "viewportScale": "auto",
      "files": {},
      "responses": {},
      "parameters": {},
      "messageHandlers": {
        "run": function () {
          // 弹出对话框获取被试信息
          const expId = prompt("请输入实验编号:");
          const nameInitial = prompt("请输入姓名首字母小写:");
          const gender = prompt("请输入性别（女生填0/男生填1）:");
          const age = prompt("请输入年龄:");

          // —— 修复：空值防护与规范化 —— //
          const g = String(gender || '').trim();
          window.__participantInfo = {
            expId: String(expId || '').trim(),
            nameInitial: String(nameInitial || '').trim().slice(0,1).toLowerCase(),
            gender: g === '0' ? 0 : (g === '1' ? 1 : null),
            age: age ? parseInt(age, 10) : null
          };

          // 完成信息输入后，直接进入 Intro 页面
          this.end('participantInfoComplete');
        }
      },
      "title": "Participant Info",
      "tardy": true
    },

    // ===================== Intro（全程遮罩：外黑内白；按“继续”开始） =====================
    {
      "type": "lab.canvas.Screen",
      "content": [
        {
          "type": "i-text",
          "left": 0, "top": 0, "angle": 0,
          "width": 128, "height": 78.11,
          "stroke": null, "strokeWidth": 1, "fill": "black",
          "text": "按继续按钮后开始阅读",
          "fontStyle": "normal", "fontWeight": "normal", "fontSize": 46,
          "fontFamily": "sans-serif", "lineHeight": 1.2, "textAlign": "center"
        }
      ],
      "viewport": [1920, 1080],
      "viewportScale": "auto",
      "files": {},
      "responses": { },
      "parameters": {},
      "messageHandlers": {
        "run": function () {
          const base = this.options.canvas, container = base.parentElement;
          container.style.position = container.style.position || 'relative';

          // —— 黑色遮罩，中央开 1280×1024 窗口 —— //
          const mask = document.createElement('canvas');
          const mCtx = mask.getContext('2d');
          mask.width = base.width; mask.height = base.height;
          const rect = base.getBoundingClientRect();
          mask.style.width = rect.width + 'px';
          mask.style.height = rect.height + 'px';
          mask.style.position = 'absolute';
          mask.style.left = '0'; mask.style.top = '0';
          mask.style.zIndex = '10';
          container.insertBefore(mask, base);
          this._maskCanvas = mask;

          const getRegionCSS = () => {
            const desiredW = 1280, desiredH = 1024;
            const r = mask.getBoundingClientRect();
            const scale = Math.min(r.width/desiredW, r.height/desiredH, 1);
            const regionW = desiredW*scale, regionH = desiredH*scale;
            const offsetX = (r.width - regionW)/2, offsetY = (r.height - regionH)/2;
            return { regionW, regionH, offsetX, offsetY };
          };
          const css2px = () => {
            const r = mask.getBoundingClientRect();
            return { sx: mask.width/r.width, sy: mask.height/r.height };
          };
          const drawMask = () => {
            const { regionW, regionH, offsetX, offsetY } = getRegionCSS();
            const { sx, sy } = css2px();
            const rx = offsetX*sx, ry = offsetY*sy, rw = regionW*sx, rh = regionH*sy;
            mCtx.clearRect(0,0,mask.width,mask.height);
            mCtx.fillStyle = 'black';
            mCtx.fillRect(0,0,mask.width,mask.height);
            mCtx.globalCompositeOperation = 'destination-out';
            mCtx.fillRect(rx, ry, rw, rh);
            mCtx.globalCompositeOperation = 'source-over';
          };
          drawMask();

          // 窗口内补白
          const bCtx = base.getContext('2d');
          const { sx, sy } = css2px();
          const { regionW, regionH, offsetX, offsetY } = getRegionCSS();
          bCtx.save();
          bCtx.globalCompositeOperation = 'destination-over';
          bCtx.fillStyle = 'white';
          bCtx.fillRect(offsetX*sx, offsetY*sy, regionW*sx, regionH*sy);
          bCtx.restore();

          // —— “继续”按钮（阅读区外） —— //
          const btn = document.createElement('button');
          btn.textContent = '继续';
          btn.setAttribute('type', 'button');
          btn.style.position = 'absolute';
          btn.style.zIndex = '20';
          btn.style.padding = '10px 18px';
          btn.style.fontSize = '18px';
          btn.style.borderRadius = '12px';
          btn.style.border = '1px solid #888';
          btn.style.background = '#ffffff';
          btn.style.color = '#000000';
          btn.style.boxShadow = '0 2px 10px rgba(0,0,0,.25)';
          btn.style.cursor = 'pointer';
          btn.style.touchAction = 'manipulation';
          container.appendChild(btn);
          this._introBtn = btn;

          const positionBtn = () => {
            const rCanvas = base.getBoundingClientRect();
            const desiredW = 1280, desiredH = 1024;
            const scale = Math.min(rCanvas.width/desiredW, rCanvas.height/desiredH, 1);
            const regionW = desiredW*scale, regionH = desiredH*scale;
            const offsetX = (rCanvas.width - regionW)/2, offsetY = (rCanvas.height - regionH)/2;
            const btnRect = btn.getBoundingClientRect();
            const btnW = Math.max(btnRect.width || 120, 120);
            const btnH = Math.max(btnRect.height || 44, 44);
            const rightSpace = rCanvas.width - (offsetX + regionW);
            const margin = 16;
            if (rightSpace >= btnW + margin + 8) {
              btn.style.left = (offsetX + regionW + margin) + 'px';
              btn.style.top  = (offsetY + regionH/2 - btnH/2) + 'px';
            } else {
              btn.style.left = (offsetX + regionW/2 - btnW/2) + 'px';
              btn.style.top  = (offsetY + regionH + margin) + 'px';
            }
          };
          this._introReposition = positionBtn;
          window.addEventListener('resize', positionBtn);
          positionBtn();

          const onClick = () => { this.end('introContinue'); };
          btn.addEventListener('click', onClick);
          this._introClick = onClick;
        },
        "after:end": function () {
          if (this._introBtn && this._introBtn.parentElement) {
            this._introBtn.removeEventListener('click', this._introClick);
            this._introBtn.parentElement.removeChild(this._introBtn);
          }
          if (this._introReposition) window.removeEventListener('resize', this._introReposition);
          if (this._maskCanvas && this._maskCanvas.parentElement) {
            this._maskCanvas.parentElement.removeChild(this._maskCanvas);
          }
        }
      },
      "title": "Intro",
      "tardy": true
    },

    // ===================== Loop：bl1→bl7 顺序 =====================
    {
      "type": "lab.flow.Loop",
      "templateParameters": [
        { "exp": "e1", "pic": "p1", "picname": "bl1.png" },
        { "exp": "e1", "pic": "p2", "picname": "bl2.png" },
        { "exp": "e1", "pic": "p3", "picname": "bl3.png" },
        { "exp": "e1", "pic": "p4", "picname": "bl4.png" },
        { "exp": "e1", "pic": "p5", "picname": "bl5.png" },
        { "exp": "e1", "pic": "p6", "picname": "bl6.png" },
        { "exp": "e1", "pic": "p7", "picname": "bl7.png" }
      ],
      "files": {
        "bl1.png": "/naweb/embedded/bl1.png",
        "bl2.png": "/naweb/embedded/bl2.png",
        "bl3.png": "/naweb/embedded/bl3.png",
        "bl4.png": "/naweb/embedded/bl4.png",
        "bl5.png": "/naweb/embedded/bl5.png",
        "bl6.png": "/naweb/embedded/bl6.png",
        "bl7.png": "/naweb/embedded/bl7.png"
      },
      "responses": { "": "" },
      "parameters": {},
      "messageHandlers": {},
      "title": "Loop",
      "tardy": true,
      "shuffleGroups": [],
      "template": {
        "type": "lab.flow.Sequence",
        "files": {},
        "responses": { "": "" },
        "parameters": {},
        "messageHandlers": {},
        "title": "Sequence",
        "tardy": true,
        "content": [

          // ---------- ImageScreen（椭圆聚光灯 + blur + “继续”按钮） ----------
          {
            "type": "lab.canvas.Screen",
            "content": [ { "type": "i-text", "left": 0, "top": 0, "width": 1, "height": 1, "text": "" } ],
            "viewport": [1920, 1080],
            "viewportScale": "auto",
            "files": {},
            "responses": { "": "" },
            "parameters": {},
            "messageHandlers": {

              'after:end': function () {
                clearInterval(this.timer2);
                if (this._listenersAdded) {
                  this.newCanvas.removeEventListener('mousedown', this._startDrawing);
                  this.newCanvas.removeEventListener('mousemove', this._draw);
                  this.newCanvas.removeEventListener('mouseup', this._stopDrawing);
                  this.newCanvas.removeEventListener('touchstart', this._startDrawing);
                  this.newCanvas.removeEventListener('touchmove', this._draw);
                  this.newCanvas.removeEventListener('touchend', this._stopDrawing);
                  this._listenersAdded = false;
                }
                if (this._nextBtn && this._nextBtn.parentElement) {
                  this._nextBtn.removeEventListener('click', this._onNextClick);
                  this._nextBtn.parentElement.removeChild(this._nextBtn);
                }
                // —— 修复：正确移除 resize 监听 —— //
                if (this._resizeHandler) {
                  window.removeEventListener('resize', this._resizeHandler);
                }
                if (this.newCanvas && this.newCanvas.parentElement) {
                  this.newCanvas.parentElement.removeChild(this.newCanvas);
                }
              },

              'run': function () {
                // ===== 参数（CSS 像素） =====
                const BLUR_CSS_PX = 6;
                const RIGHT_CSS_PX = 130, LEFT_CSS_PX = 80, VERT_CSS_PX = 60;
                const A_CSS_PX = (RIGHT_CSS_PX + LEFT_CSS_PX)/2;      // a = 105
                const B_CSS_PX = VERT_CSS_PX;                           // b = 60
                const OFFSET_X_CSS_PX = (RIGHT_CSS_PX - LEFT_CSS_PX)/2; // +25
                const FEATHER_FRAC = 1.2;
                const FEATHER_CSS_PX = null;

                // ===== 状态 =====
                this.mouseState = '';
                this.mouseX = 0;
                this.mouseY = 0;
                this._pageStartTs = null;      // 本页第一次 start 的时间戳
                this._regionCache = null;      // {rx,ry,rw,rh,mapX,mapY}

                const baseCanvas = this.options.canvas;
                const baseCtx = baseCanvas.getContext('2d');
                const container = baseCanvas.parentElement;
                container.style.position = container.style.position || 'relative';

                // 覆盖层
                const newCanvas = document.createElement('canvas');
                const newCtx = newCanvas.getContext('2d');
                newCanvas.width = baseCanvas.width;
                newCanvas.height = baseCanvas.height;
                const rect = baseCanvas.getBoundingClientRect();
                newCanvas.style.width = rect.width + 'px';
                newCanvas.style.height = rect.height + 'px';
                newCanvas.style.position = 'absolute';
                baseCanvas.style.position = 'absolute';
                newCanvas.style.left = '0';
                newCanvas.style.top = '0';
                newCanvas.style.zIndex = '12';
                baseCanvas.style.zIndex = '1';
                container.insertBefore(newCanvas, baseCanvas);
                this.newCanvas = newCanvas;
                baseCtx.filter = 'none';

                // 图片
                const img = new Image();
                let imgReady = false;
                img.onload = () => { imgReady = true; drawStatic(); positionNextButton(); updateRegionCache(); };
                img.src = this.files[this.parameters.picname];
                if (img.complete) { imgReady = true; }

                // 阅读区函数
                const getRegionCSS = () => {
                  const desiredW = 1280, desiredH = 1024;
                  const r = newCanvas.getBoundingClientRect();
                  const scale = Math.min(r.width/desiredW, r.height/desiredH, 1);
                  const regionW = desiredW*scale, regionH = desiredH*scale;
                  const offsetX = (r.width - regionW)/2, offsetY = (r.height - regionH)/2;
                  return { regionW, regionH, offsetX, offsetY, scale };
                };
                const css2px = () => {
                  const r = newCanvas.getBoundingClientRect();
                  return { sx: newCanvas.width/r.width, sy: newCanvas.height/r.height };
                };
                const { sx, sy } = css2px();
                const BLUR_CANVAS_PX = BLUR_CSS_PX * sx;
                const A = A_CSS_PX * sx;
                const B = B_CSS_PX * sy;
                const OFFSET_X = OFFSET_X_CSS_PX * sx;

                const getRegionCanvas = () => {
                  const { regionW, regionH, offsetX, offsetY, scale } = getRegionCSS();
                  const { sx, sy } = css2px();
                  return { rx: offsetX*sx, ry: offsetY*sy, rw: regionW*sx, rh: regionH*sy, scale, sx, sy };
                };

                // —— 缓存阅读区几何与映射（减少 setInterval 中的开销） —— //
                const updateRegionCache = () => {
                  const { rx, ry, rw, rh } = getRegionCanvas();
                  this._regionCache = { rx, ry, rw, rh, mapX: 1280 / rw, mapY: 1024 / rh };
                };

                // 初始背景：外黑 + 内模糊/白
                const drawStatic = () => {
                  const { rx, ry, rw, rh } = getRegionCanvas();
                  newCtx.clearRect(0,0,newCanvas.width,newCanvas.height);
                  newCtx.fillStyle = 'black';
                  newCtx.fillRect(0,0,newCanvas.width,newCanvas.height);
                  newCtx.save();
                  newCtx.beginPath(); 
                  newCtx.rect(rx, ry, rw, rh); 
                  newCtx.clip();
                  if (imgReady) {
                    newCtx.filter = `blur(${BLUR_CANVAS_PX}px)`;
                    newCtx.drawImage(img, rx, ry, rw, rh);
                    newCtx.filter = 'none';
                  } else {
                    newCtx.fillStyle = 'white';
                    newCtx.fillRect(rx, ry, rw, rh);
                  }
                  newCtx.restore();
                };
                drawStatic();
                updateRegionCache();

                // ====== 只在“阅读”（start/draw）时记录：60Hz，含 t_rel_ms ======
                const picname = this.parameters.picname || '';
                const recordIfReading = () => {
                  if (this.mouseState !== 'start' && this.mouseState !== 'draw') return;
                  if (!this._regionCache) updateRegionCache();
                  const { rx, ry, mapX, mapY } = this._regionCache;
                  const t = Date.now();
                  if (this._pageStartTs == null) return; // 正常不会发生（start 时已赋值）
                  const x1280 = (this.mouseX - rx) * mapX;
                  const y1024 = (this.mouseY - ry) * mapY;
                  window.__readingSamples.push({
                    picname: picname,
                    mouseState: this.mouseState,
                    timestamp: t,
                    t_rel_ms: t - this._pageStartTs,
                    x_1280: +x1280.toFixed(3),
                    y_1024: +y1024.toFixed(3)
                  });
                };
                this.timer2 = setInterval(recordIfReading, 1000/60);

                // CSS→canvas 坐标
                const getPos = (event) => {
                  const r = newCanvas.getBoundingClientRect();
                  const { sx, sy } = css2px();
                  let cx, cy;
                  if (event.type.startsWith('touch')) { cx = event.touches[0].clientX; cy = event.touches[0].clientY; }
                  else { cx = event.clientX; cy = event.clientY; }
                  return { x: (cx - r.left) * sx, y: (cy - r.top) * sy };
                };

                // —— 清晰椭圆绘制（同前） —— //
                const clearLayer = document.createElement('canvas'); clearLayer.width = newCanvas.width; clearLayer.height = newCanvas.height;
                const clearCtx = clearLayer.getContext('2d');
                const maskLayer = document.createElement('canvas'); maskLayer.width = newCanvas.width; maskLayer.height = newCanvas.height;
                const maskCtx = maskLayer.getContext('2d');

                const drawWithClearEllipse = (cursorX, cursorY) => {
                  const { rx, ry, rw, rh } = getRegionCanvas();

                  newCtx.clearRect(0,0,newCanvas.width,newCanvas.height);
                  newCtx.fillStyle = 'black';
                  newCtx.fillRect(0,0,newCanvas.width,newCanvas.height);
                  newCtx.save();
                  newCtx.beginPath(); newCtx.rect(rx, ry, rw, rh); newCtx.clip();
                  if (imgReady) {
                    newCtx.filter = `blur(${BLUR_CANVAS_PX}px)`;
                    newCtx.drawImage(img, rx, ry, rw, rh);
                    newCtx.filter = 'none';
                  } else {
                    newCtx.fillStyle = 'white';
                    newCtx.fillRect(rx, ry, rw, rh);
                  }
                  newCtx.restore();

                  if (!imgReady) return;

                  const cx = cursorX + OFFSET_X;
                  const cy = cursorY;

                  const feather = Math.max(0.5,
                    (FEATHER_CSS_PX != null ? FEATHER_CSS_PX * sx : A * FEATHER_FRAC)
                  );
                  const innerR = Math.max(0, A - feather);

                  clearCtx.clearRect(0,0,clearLayer.width,clearLayer.height);
                  clearCtx.save();
                  clearCtx.beginPath(); clearCtx.rect(rx, ry, rw, rh); clearCtx.clip();
                  clearCtx.drawImage(img, rx, ry, rw, rh);
                  clearCtx.restore();

                  const scaleY = (A === 0) ? 1 : (B / A);
                  maskCtx.clearRect(0,0,maskLayer.width,maskLayer.height);
                  maskCtx.save();
                  maskCtx.translate(cx, cy);
                  maskCtx.scale(1, scaleY);
                  const grad = maskCtx.createRadialGradient(0, 0, innerR, 0, 0, A);
                  grad.addColorStop(0, 'rgba(255,255,255,1)');
                  grad.addColorStop(1, 'rgba(255,255,255,0)');
                  maskCtx.fillStyle = grad;
                  maskCtx.beginPath();
                  maskCtx.arc(0, 0, A, 0, Math.PI*2);
                  maskCtx.fill();
                  maskCtx.restore();

                  clearCtx.globalCompositeOperation = 'destination-in';
                  clearCtx.drawImage(maskLayer, 0, 0);
                  clearCtx.globalCompositeOperation = 'source-over';

                  newCtx.drawImage(clearLayer, 0, 0);
                };

                let isDragging = false;
                const startDrawing = (event) => {
                  isDragging = true; event.preventDefault();
                  updateRegionCache(); // 开始时更新一次映射
                  const t = Date.now();
                  if (this._pageStartTs == null) this._pageStartTs = t;

                  const { x, y } = getPos(event);
                  drawWithClearEllipse(x, y);
                  this.mouseX = x; this.mouseY = y; this.mouseState = 'start';

                  // 立即补记一条 start，t_rel_ms = 0
                  const { rx, ry, mapX, mapY } = this._regionCache;
                  const x1280 = (x - rx) * mapX;
                  const y1024 = (y - ry) * mapY;
                  window.__readingSamples.push({
                    picname: this.parameters.picname || '',
                    mouseState: 'start',
                    timestamp: t,
                    t_rel_ms: 0,
                    x_1280: +x1280.toFixed(3),
                    y_1024: +y1024.toFixed(3)
                  });
                };
                const draw = (event) => {
                  if (!isDragging) return;
                  const { x, y } = getPos(event);
                  drawWithClearEllipse(x, y);
                  this.mouseX = x; this.mouseY = y; this.mouseState = 'draw';
                };
                const stopDrawing = () => {
                  isDragging = false;
                  drawStatic();
                  this.mouseX = -99999; this.mouseY = -99999; this.mouseState = 'stop';
                };

                newCanvas.addEventListener('mousedown', startDrawing);
                newCanvas.addEventListener('mousemove', draw);
                newCanvas.addEventListener('mouseup', stopDrawing);
                newCanvas.addEventListener('touchstart', startDrawing, { passive:false });
                newCanvas.addEventListener('touchmove', draw, { passive:false });
                newCanvas.addEventListener('touchend', stopDrawing, { passive:false });

                this._listenersAdded = true;
                this._startDrawing = startDrawing;
                this._draw = draw;
                this._stopDrawing = stopDrawing;

                // ===== “继续”按钮（阅读区外） =====
                const nextBtn = document.createElement('button');
                nextBtn.textContent = '继续';
                nextBtn.setAttribute('type', 'button');
                nextBtn.style.position = 'absolute';
                nextBtn.style.zIndex = '20';
                nextBtn.style.padding = '10px 18px';
                nextBtn.style.fontSize = '18px';
                nextBtn.style.borderRadius = '12px';
                nextBtn.style.border = '1px solid #888';
                nextBtn.style.background = '#ffffff';
                nextBtn.style.color = '#000000';
                nextBtn.style.boxShadow = '0 2px 10px rgba(0,0,0,.25)';
                nextBtn.style.cursor = 'pointer';
                nextBtn.style.touchAction = 'manipulation';
                container.appendChild(nextBtn);
                this._nextBtn = nextBtn;

                const positionNextButton = () => {
                  const rCanvas = newCanvas.getBoundingClientRect();
                  const desiredW = 1280, desiredH = 1024;
                  const scale = Math.min(rCanvas.width/desiredW, rCanvas.height/desiredH, 1);
                  const regionW = desiredW*scale, regionH = desiredH*scale;
                  const offsetX = (rCanvas.width - regionW)/2, offsetY = (rCanvas.height - regionH)/2;
                  const btnRect = nextBtn.getBoundingClientRect();
                  const btnW = Math.max(btnRect.width || 120, 120);
                  const btnH = Math.max(btnRect.height || 44, 44);
                  const rightSpace = rCanvas.width - (offsetX + regionW);
                  const margin = 16;
                  if (rightSpace >= btnW + margin + 8) {
                    nextBtn.style.left = (offsetX + regionW + margin) + 'px';
                    nextBtn.style.top  = (offsetY + regionH/2 - btnH/2) + 'px';
                  } else {
                    nextBtn.style.left = (offsetX + regionW/2 - btnW/2) + 'px';
                    nextBtn.style.top  = (offsetY + regionH + margin) + 'px';
                  }
                };

                // —— 修复：保存统一的 resize 句柄，便于 after:end 移除 —— //
                this._resizeHandler = () => {
                  positionNextButton();
                  updateRegionCache();
                  drawStatic();
                };
                window.addEventListener('resize', this._resizeHandler);
                positionNextButton();

                const onNextClick = () => {
                  if (!this._endedManually) {
                    this._endedManually = true;
                    this.end('continueButton');
                  }
                };
                nextBtn.addEventListener('click', onNextClick);
                this._onNextClick = onNextClick;
              }

            },
            "title": "ImageScreen",
            "tardy": true,
            "timeout": "80000"
          },

          // ---------- LiftPen（遮罩） ----------
          {
            "type": "lab.canvas.Screen",
            "content": [
              {
                "type": "i-text",
                "left": 0, "top": 0, "angle": 0,
                "width": 23.73, "height": 36.16,
                "stroke": null, "strokeWidth": 1, "fill": "black",
                "text": "请抬起触控笔",
                "fontStyle": "normal", "fontWeight": "normal", "fontSize": 32,
                "fontFamily": "sans-serif", "lineHeight": 1.16, "textAlign": "center"
              }
            ],
            "viewport": [1920, 1080],
            "viewportScale": "auto",
            "files": {},
            "responses": { "": "" },
            "parameters": {},
            "messageHandlers": {
              "run": function () {
                const base = this.options.canvas, container = base.parentElement;
                container.style.position = container.style.position || 'relative';
                const mask = document.createElement('canvas'); const mCtx = mask.getContext('2d');
                mask.width = base.width; mask.height = base.height;
                const rect = base.getBoundingClientRect();
                mask.style.width = rect.width + 'px'; mask.style.height = rect.height + 'px';
                mask.style.position = 'absolute'; mask.style.left = '0'; mask.style.top = '0'; mask.style.zIndex = '10';
                container.insertBefore(mask, base); this._maskCanvas = mask;

                const getRegionCSS = () => {
                  const desiredW = 1280, desiredH = 1024;
                  const r = mask.getBoundingClientRect();
                  const scale = Math.min(r.width/desiredW, r.height/desiredH, 1);
                  const regionW = desiredW*scale, regionH = desiredH*scale;
                  const offsetX = (r.width - regionW)/2, offsetY = (r.height - regionH)/2;
                  return { regionW, regionH, offsetX, offsetY };
                };
                const css2px = () => { const r = mask.getBoundingClientRect(); return { sx: mask.width/r.width, sy: mask.height/r.height }; };
                const drawMask = () => {
                  const { regionW, regionH, offsetX, offsetY } = getRegionCSS();
                  const { sx, sy } = css2px();
                  const rx = offsetX*sx, 
                        ry = offsetY*sy,   // —— 修复：这里原来错用 *sx —— //
                        rw = regionW*sx, 
                        rh = regionH*sy;
                  mCtx.clearRect(0,0,mask.width,mask.height);
                  mCtx.fillStyle = 'black'; mCtx.fillRect(0,0,mask.width,mask.height);
                  mCtx.globalCompositeOperation = 'destination-out';
                  mCtx.fillRect(rx, ry, rw, rh);
                  mCtx.globalCompositeOperation = 'source-over';
                };
                drawMask();

                // 窗口内补白
                const bCtx = base.getContext('2d'); const { sx, sy } = css2px();
                const { regionW, regionH, offsetX, offsetY } = getRegionCSS();
                bCtx.save(); bCtx.globalCompositeOperation = 'destination-over';
                bCtx.fillStyle = 'white'; bCtx.fillRect(offsetX*sx, offsetY*sy, regionW*sx, regionH*sy);
                bCtx.restore();
              },
              "after:end": function () {
                if (this._maskCanvas && this._maskCanvas.parentElement) {
                  this._maskCanvas.parentElement.removeChild(this._maskCanvas);
                }
              }
            },
            "title": "LiftPen",
            "tardy": true,
            "timeout": "600"
          }

        ]
      }
    },

    // ===================== 选择题测试环节 =====================
    {
      "type": "lab.canvas.Screen",
      "title": "Questionnaire",
      "parameters": {},
      "messageHandlers": {
        "run": function() {
          const self = this; // —— 修复：缓存 this —— //

          // _1. 创建容器和样式
          const container = document.createElement('div');
          container.innerHTML = `
            <style>
              .question-container {
                position: absolute;
                left: 50%;
                top: 50%;
                transform: translate(-50%, -50%);
                width: 1280px;
                height: 1024px;
                overflow: hidden;
                background-color: white;
                padding: 40px;
                border-radius: 8px;
                box-shadow: 0px 4px 10px rgba(0, 0, 0, 0.1);
                display: flex;
                flex-direction: column;
                justify-content: flex-start;
                align-items: flex-start;
              }
              .question { 
                font-size: 28px;
                margin-bottom: 40px;
                text-align: left;
                width: 90%;
                word-wrap: break-word;
                margin-left: 50px;
              }
              .options { 
                list-style: none; 
                padding: 0; 
                text-align: left;
                width: 90%;
                margin-left: 50px;
              }
              .options li { 
                margin: 20px 0;
                font-size: 24px;
              }
              button {
                width: 220px;
                padding: 12px;
                font-size: 20px;
                background-color: #4CAF50;
                color: white;
                border: none;
                border-radius: 5px;
                cursor: pointer;
                display: block;
                margin: 40px auto;
              }
              button:hover { background-color: #45a049; }
              #download-button { display: none; margin-top: 20px; background-color: #007BFF; }
            </style>
            <div class="question-container">
              <div id="question-container">
                <div class="question" id="question"></div>
                <ul class="options" id="options"></ul>
                <button id="next-button">下一题</button>
                <button id="download-button">下载结果</button>
              </div>
            </div>
          `;
          document.body.appendChild(container); // 将UI添加到页面
          this._qContainer = container;        // —— 修复：保存引用以便清理 —— //

          // _2. 定义题目和状态
          const questions = [
            { question: "白濑决定将探险目标从北极转向南极的主要原因是什么?", options: ["英国政府宣布派遣斯科特远征队前往南极", "南极更具有挑战性", "美国探险家罗伯特成功到达北极", "前首相山县有朋希望他去南极"], correctAnswer: 'c' },
            { question: "白濑团队选择开南丸号作为探险船的主要原因可能是", options: ["开南丸号航行速度快，能够迅速到达南极洲", "开南丸号体积小，适合在复杂的冰层环境中航行", "开南丸号获得了日本政府的资助", "开南丸号造价便宜，白濑团队的资源有限"], correctAnswer: 'd' },
            { question: "白濑团队计划到达南极的时间是", options: ["春季", "夏季", "秋季", "冬季"], correctAnswer: 'b' },
            { question: "白濑的探险队从东京启航的时间是", options: ["1909年11月", "1910年11月", "1911年11月", "1912年11月"], correctAnswer: 'b' },
            { question: "白濑的探险计划时间的延迟的最主要的原因是", options: ["由于恶劣天气导致航行延误", "船只设备简陋造成的延误", "政府的反应迟缓造成了延误", "物资准备不充足，使得进度缓慢"], correctAnswer: 'a' },
            { question: "白濑计划从南极带回的物品中，最为珍贵的是什么?", options: ["南极土壤样本", "极地动植物标本", "白濑日记和记录", "他与其他探险家的合影"], correctAnswer: 'c' },
            { question: "白濑的探险计划的失败主要是由于哪方面的因素？", options: ["资金不足", "缺乏政府支持", "极端天气", "船只不够坚固"], correctAnswer: 'c' },
            { question: "白濑团队选择南极的原因是？", options: ["因为南极的资源更加丰富", "因为南极比北极更具挑战性", "因为北极探险已经被其他人完成", "因为南极是他们最容易到达的地方"], correctAnswer: 'b' },
            { question: "白濑探险队在南极遭遇的最大挑战是什么?", options: ["极地寒冷", "食物短缺", "设备损坏", "同行的探险队员生病"], correctAnswer: 'a' },
            { question: "白濑探险队遭遇的最大失败原因是什么?", options: ["缺乏领导力", "目标未能实现", "失去与外界的联系", "探险队员的伤病"], correctAnswer: 'c' },
            { question: "白濑的探险队最后撤离南极时的状态是？", options: ["成功返回", "遇到风暴被困", "船只损坏", "因物资不足被迫撤离"], correctAnswer: 'd' },
            { question: "白濑探险队在返回过程中，最大的收获是什么？", options: ["得到了新技术的支持", "记录了南极详细的气候变化", "实现了部分目标", "遭遇了同行的帮助"], correctAnswer: 'c' },
            { question: "白濑探险的历史意义是什么?", options: ["为未来探险者提供了重要经验", "发现了南极的资源", "成功实现了探险目标", "推动了南极国际合作"], correctAnswer: 'a' }
          ];
          let currentQuestionIndex = 0;
          let startTime = 0;
          window.__questionnaireResponses = [];

          // _3. 加载题目
          const loadQuestion = () => { // —— 修复：箭头函数用闭包 self —— //
            if (currentQuestionIndex >= questions.length) {
              document.getElementById("next-button").style.display = "none";
              document.getElementById("download-button").style.display = "inline-block";
              setTimeout(() => {
                self.end('questionnaireComplete'); // 结束并进入后续屏幕
              }, 500);
              return;
            }
            const q = questions[currentQuestionIndex];
            document.getElementById('question').textContent = `${currentQuestionIndex+1}. ${q.question}`;
            const optionsList = document.getElementById('options');
            optionsList.innerHTML = '';
            q.options.forEach((opt, idx) => {
              const li = document.createElement('li');
              li.innerHTML = `<label><input type="radio" name="option" value="${String.fromCharCode(65+idx)}"> ${String.fromCharCode(65+idx)}. ${opt}</label>`;
              optionsList.appendChild(li);
            });
            startTime = Date.now(); // 开始计时
          };

          // _4. 下一题/保存答案
          const nextButton = document.getElementById('next-button');
          nextButton.addEventListener('click', () => {
            const selectedOption = document.querySelector('input[name="option"]:checked');
            if (!selectedOption) return;

            const responseTime = Date.now() - startTime;
            const selectedAnswer = selectedOption.value;
            const currentQ = questions[currentQuestionIndex];
            const isCorrect = selectedAnswer.toLowerCase() === currentQ.correctAnswer ? 1 : 0;

            window.__questionnaireResponses.push({
              questionIndex: currentQuestionIndex,
              question: currentQ.question,
              answer: selectedAnswer,
              responseTime: responseTime,
              isCorrect: isCorrect
            });

            currentQuestionIndex++;
            if (currentQuestionIndex < questions.length) {
              loadQuestion();
            } else {
              document.getElementById("next-button").style.display = "none";
              setTimeout(() => { self.end('questionnaireComplete'); }, 500); // —— 修复：用 self —— //
            }
          });

          // _5. 导出问卷反应（补全缺失函数 + 绑定下载按钮）
          if (!window.exportQuestionnaireResponses) {
            window.exportQuestionnaireResponses = function () {
              const rows = window.__questionnaireResponses || [];
              const p = window.__participantInfo || {};
              const id = `${(p.expId || '').trim()}${((p.nameInitial || '') + '').toLowerCase()}`;
              // 生成表头：id, age, gender, q1Answer, q1Iscorrect, q1RT, ...
              const header = ['id', 'age', 'gender'];
              for (let i = 1; i <= rows.length; i++) {
                header.push(`q${i}Answer`, `q${i}Iscorrect`, `q${i}RT`);
              }
              // 数据行
              let csv = '\ufeff' + header.join(',') + '\n';
              // 将所有问卷答复按行汇总
              const participantInfo = window.__participantInfo || {};
              const rowData = [
                id, 
                participantInfo.age || '',
                participantInfo.gender || ''
              ];

              // 收集所有问题的回答信息
              rows.forEach((response, index) => {
                rowData.push(response.answer || '',  // 答案
                             response.isCorrect || '', // 是否正确
                             response.responseTime || ''); // 反应时
              });
              csv += rowData.join(',') + '\n';
              // 生成文件名
              const filename = `${id}_BL_Questionnaire.csv`;
              // 创建并下载 CSV 文件
              const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = filename;
              document.body.appendChild(a);
              a.click();
              document.body.removeChild(a);
              URL.revokeObjectURL(url);
            };
          }
          
          document.getElementById('download-button')
            .addEventListener('click', window.exportQuestionnaireResponses);

          // _6. 初始化第一题
          loadQuestion();
        },

        // —— 修复：清理挂载到 body 的 DOM —— //
        "after:end": function() {
          if (this._qContainer && this._qContainer.parentNode) {
            this._qContainer.parentNode.removeChild(this._qContainer);
          }
        }
      }
    },

    // ===================== Bye（导出 CSV 文件，修改文件命名并增加 id 列） =====================
    {
      "type": "lab.canvas.Screen",
      "content": [
        {
          "type": "i-text",
          "left": 0, "top": 0, "angle": 0,
          "width": 96, "height": 36.16,
          "stroke": null, "strokeWidth": 1, "fill": "black",
          "text": "结束，感谢您的参与！",
          "fontStyle": "normal", "fontWeight": "normal", "fontSize": 32,
          "fontFamily": "sans-serif", "lineHeight": 1.16, "textAlign": "center"
        }
      ],
      "viewport": [1920, 1080],
      "viewportScale": "auto",
      "files": {},
      "responses": {},
      "parameters": {},
      "messageHandlers": {
        "after:end": function () {
          // —— 导出 CSV：id, picname, mouseState, timestamp, t_rel_ms, x_1280, y_1024 —— //
          try {
            const rows = window.__readingSamples || [];
            const header = ['id', 'picname', 'mouseState', 'timestamp', 't_rel_ms', 'x_1280', 'y_1024'];
            let csv = '\ufeff' + header.join(',') + '\n';
            
            // 获取被试信息，生成 id
            const participantInfo = window.__participantInfo || {};
            const id = `${participantInfo.expId}${participantInfo.nameInitial}`;

            for (const r of rows) {
              const line = [
                id,
                (r.picname ?? ''), 
                (r.mouseState ?? ''),
                (r.timestamp ?? ''),
                (r.t_rel_ms ?? ''),
                (r.x_1280 ?? ''),
                (r.y_1024 ?? '')
              ].join(',');
              csv += line + '\n';
            }

            // 生成文件名
            const filename = `${participantInfo.expId}${participantInfo.nameInitial}_BL_Moving.csv`;

            // 创建并下载 CSV 文件
            const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url; a.download = filename;
            document.body.appendChild(a); a.click();
            document.body.removeChild(a); URL.revokeObjectURL(url);
            
            // —— 修复：补上问卷导出的实际函数调用 —— //
            if (typeof window.exportQuestionnaireResponses === 'function') {
              window.exportQuestionnaireResponses();
            }
            
          } catch (e) { console.error('CSV 导出失败：', e); }
        }
      },
      "title": "Bye",
      "tardy": true,
      "timeout": "500"
    }
  ]
});

// Let's go!
study.run();
