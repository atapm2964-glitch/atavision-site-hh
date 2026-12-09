(function () {
  "use strict";

  var fa = !/^\/en(?:\/|$)/.test(window.location.pathname);
  var motionQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  var reduce = !!(motionQuery && motionQuery.matches);
  var portrait = "/professor-vision-3d.webp";
  var lastIntent = "welcome";
  var messageId = 0;

  function node(tag, className, text) {
    var result = document.createElement(tag);
    if (className) result.className = className;
    if (text) result.textContent = text;
    return result;
  }

  function copy(faText, enText) { return fa ? faText : enText; }
  function normalize(text) {
    return String(text || "")
      .toLocaleLowerCase()
      .replace(/[ي]/g, "ی").replace(/[ك]/g, "ک")
      .replace(/[\u064b-\u065f\u0670]/g, "")
      .replace(/[۰-۹]/g, function (digit) { return String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)); })
      .replace(/\u200c/g, " ").replace(/\s+/g, " ").trim();
  }

  function mountMeshAvatar(container, image, button) {
    var canvas = node("canvas", "professor-avatar-mesh");
    canvas.setAttribute("aria-hidden", "true");
    canvas.width = 800;
    canvas.height = 993;
    container.appendChild(canvas);
    var gl = null;
    try { gl = canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: false }); }
    catch (_) { canvas.remove(); return null; }
    if (!gl) { canvas.remove(); return null; }

    var vertexSource = "attribute vec3 a_position; attribute vec3 a_normal; attribute vec2 a_uv; uniform float u_yaw; uniform float u_pitch; uniform float u_breathe; varying vec2 v_uv; varying vec3 v_normal; varying vec3 v_position; void main(){ vec3 p=a_position,n=a_normal; float c=cos(u_yaw),s=sin(u_yaw); p=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z); n=vec3(c*n.x+s*n.z,n.y,-s*n.x+c*n.z); c=cos(u_pitch);s=sin(u_pitch);p=vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z);n=vec3(n.x,c*n.y-s*n.z,s*n.y+c*n.z);p.y+=u_breathe*max(p.y,-0.2); float perspective=2.7/(2.7-p.z); gl_Position=vec4(p.x*perspective,p.y*perspective,p.z/4.0,1.0);v_uv=a_uv;v_normal=normalize(n);v_position=p; }";
    var fragmentSource = "precision mediump float; varying vec2 v_uv; varying vec3 v_normal; varying vec3 v_position; uniform sampler2D u_image; uniform vec2 u_light; uniform vec2 u_gaze; uniform float u_blink; uniform float u_talk; float oval(vec2 p,vec2 c,vec2 r){return 1.0-smoothstep(0.78,1.0,length((p-c)/r));} void main(){float le=oval(v_uv,vec2(0.425,0.535),vec2(0.07,0.035)),re=oval(v_uv,vec2(0.585,0.535),vec2(0.07,0.035));float eyes=max(le,re);vec2 gaze=vec2(u_gaze.x*0.009,u_gaze.y*0.006)*eyes;vec4 color=texture2D(u_image,clamp(v_uv+gaze,0.002,0.998));float blink=eyes*u_blink;vec3 lid=texture2D(u_image,vec2(v_uv.x,clamp(v_uv.y-0.045,0.0,1.0))).rgb;color.rgb=mix(color.rgb,lid,blink*0.96);float crease=(le+re)*u_blink*(1.0-smoothstep(0.0,0.004,abs(v_uv.y-0.535)));color.rgb=mix(color.rgb,vec3(0.25,0.16,0.13),crease*0.42);float mouth=oval(v_uv,vec2(0.505,0.405),vec2(0.045,0.006+u_talk*0.025))*u_talk;color.rgb=mix(color.rgb,vec3(0.12,0.018,0.025),mouth);float lip=oval(v_uv,vec2(0.505,0.402),vec2(0.049,0.029))*u_talk*0.24;color.rgb=mix(color.rgb,vec3(0.48,0.20,0.18),lip);vec3 n=normalize(v_normal),l=normalize(vec3((u_light.x-0.5)*1.15,(u_light.y-0.5)*1.15,1.0));float diffuse=max(dot(n,l),0.0);float spec=pow(max(dot(reflect(-l,n),vec3(0.0,0.0,1.0)),0.0),24.0);float rim=pow(1.0-max(dot(n,vec3(0.0,0.0,1.0)),0.0),2.0);color.rgb*=0.91+diffuse*0.12;color.rgb+=vec3(0.32,0.22,0.12)*(spec*0.12+rim*0.045);gl_FragColor=color; }";

    function compile(type, source) {
      var shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) { gl.deleteShader(shader); return null; }
      return shader;
    }
    var vertex = compile(gl.VERTEX_SHADER, vertexSource);
    var fragment = compile(gl.FRAGMENT_SHADER, fragmentSource);
    if (!vertex || !fragment) { canvas.remove(); return null; }
    var program = gl.createProgram();
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { canvas.remove(); return null; }
    gl.useProgram(program);

    var lowPower = (navigator.deviceMemory && navigator.deviceMemory <= 4) || (window.matchMedia && window.matchMedia("(max-width: 600px)").matches);
    var columns = lowPower ? 84 : 128, rows = lowPower ? 106 : 160, vertices = [], indices = [];
    function gaussian(x, y, cx, cy, sx, sy) {
      var dx=(x-cx)/sx, dy=(y-cy)/sy;
      return Math.exp(-0.5*(dx*dx+dy*dy));
    }
    function surface(u,v) {
      var face=Math.sqrt(Math.max(0,1-Math.pow((u-0.5)/0.355,2)-Math.pow((v-0.535)/0.315,2)));
      var z=face*0.18;
      z+=gaussian(u,v,0.5,0.477,0.035,0.105)*0.115;
      z+=gaussian(u,v,0.5,0.435,0.052,0.042)*0.105;
      z+=(gaussian(u,v,0.414,0.468,0.082,0.065)+gaussian(u,v,0.586,0.468,0.082,0.065))*0.045;
      z+=(gaussian(u,v,0.425,0.55,0.072,0.027)+gaussian(u,v,0.585,0.55,0.072,0.027))*0.025;
      z+=gaussian(u,v,0.5,0.365,0.11,0.045)*0.045;
      z+=Math.exp(-Math.pow((u-0.5)/0.58,4))*Math.max(0,1-v/0.46)*0.105;
      var lapel=Math.min(Math.abs(v-(0.18+Math.abs(u-0.5)*0.92)),Math.abs(v-(0.23+Math.abs(u-0.5)*0.67)));
      z+=Math.exp(-lapel*lapel/0.00012)*Math.max(0,0.38-v)*0.012;
      return z;
    }
    for (var row=0; row<=rows; row++) {
      var v=row/rows, y=(v-0.5)*1.98;
      for (var col=0; col<=columns; col++) {
        var u=col/columns, x=(u-0.5)*1.6, z=surface(u,v), step=0.001;
        var dx=(surface(Math.min(1,u+step),v)-surface(Math.max(0,u-step),v))/(Math.min(1,u+step)-Math.max(0,u-step))/1.6;
        var dy=(surface(u,Math.min(1,v+step))-surface(u,Math.max(0,v-step)))/(Math.min(1,v+step)-Math.max(0,v-step))/1.98;
        var normalLength=Math.sqrt(dx*dx+dy*dy+1);
        vertices.push(x,y,z,-dx/normalLength,-dy/normalLength,1/normalLength,u,v);
      }
    }
    for (row=0; row<rows; row++) for (col=0; col<columns; col++) {
      var a=row*(columns+1)+col, b=a+columns+1;
      indices.push(a,b,a+1,a+1,b,b+1);
    }
    var vertexBuffer=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,vertexBuffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
    var indexBuffer=gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indexBuffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
    var stride=8*4, position=gl.getAttribLocation(program,"a_position"), normal=gl.getAttribLocation(program,"a_normal"), uv=gl.getAttribLocation(program,"a_uv");
    gl.enableVertexAttribArray(position); gl.vertexAttribPointer(position,3,gl.FLOAT,false,stride,0);
    gl.enableVertexAttribArray(normal); gl.vertexAttribPointer(normal,3,gl.FLOAT,false,stride,3*4);
    gl.enableVertexAttribArray(uv); gl.vertexAttribPointer(uv,2,gl.FLOAT,false,stride,6*4);
    var yawLoc=gl.getUniformLocation(program,"u_yaw"), pitchLoc=gl.getUniformLocation(program,"u_pitch");
    var breatheLoc=gl.getUniformLocation(program,"u_breathe"), blinkLoc=gl.getUniformLocation(program,"u_blink");
    var talkLoc=gl.getUniformLocation(program,"u_talk"), lightLoc=gl.getUniformLocation(program,"u_light"), gazeLoc=gl.getUniformLocation(program,"u_gaze");
    var texture=gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0,0,0,0);

    var lookX=0, lookY=0, smoothX=0, smoothY=0, lightX=0.52, lightY=0.62, talkingUntil=0, nextBlink=0, blinkStart=-1, raf=0, visible=true, ready=false;
    function draw(now) {
      raf=0;
      if (!ready) return;
      var ratio=Math.min(2,window.devicePixelRatio||1), width=Math.round(canvas.clientWidth*ratio), height=Math.round(canvas.clientHeight*ratio);
      if (canvas.width!==width||canvas.height!==height) { canvas.width=width; canvas.height=height; }
      gl.viewport(0,0,width,height); gl.clear(gl.COLOR_BUFFER_BIT);
      var time=now/1000, blink=0;
      if (!reduce) {
        if (blinkStart<0&&now>nextBlink) blinkStart=now;
        if (blinkStart>=0) { var progress=(now-blinkStart)/170; blink=progress<0.5?progress*2:Math.max(0,2-progress*2); if(progress>=1){blinkStart=-1;nextBlink=now+2800+Math.random()*3000;} }
      }
      var talk=!reduce&&now<talkingUntil?0.45+0.55*Math.max(0,Math.sin(now*0.018)):0;
      smoothX+=(lookX-smoothX)*(reduce?1:0.09); smoothY+=(lookY-smoothY)*(reduce?1:0.09);
      gl.uniform1f(yawLoc,reduce?0:smoothX*0.16+Math.sin(time*0.32)*0.018);
      gl.uniform1f(pitchLoc,reduce?0:smoothY*0.09+Math.sin(time*0.24)*0.012);
      gl.uniform1f(breatheLoc,reduce?0:Math.sin(time*1.5)*0.008);
      gl.uniform1f(blinkLoc,blink); gl.uniform1f(talkLoc,talk);
      gl.uniform2f(lightLoc,lightX,lightY);
      gl.uniform2f(gazeLoc,smoothX,-smoothY);
      gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
      if (!reduce&&visible&&!document.hidden) raf=window.requestAnimationFrame(draw);
    }
    function schedule() { if (visible&&!document.hidden&&!raf) raf=window.requestAnimationFrame(draw); }
    function upload() {
      if (!image.complete||!image.naturalWidth) return;
      try { gl.bindTexture(gl.TEXTURE_2D,texture); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image); }
      catch (_) { canvas.remove(); return; }
      ready=true; button.classList.add("has-3d-model"); nextBlink=performance.now()+1700+Math.random()*1800;
      gl.viewport(0,0,canvas.width,canvas.height); draw(performance.now()); schedule();
    }
    canvas.addEventListener("webglcontextlost",function (event) { event.preventDefault(); ready=false; canvas.remove(); button.classList.remove("has-3d-model"); });
    image.addEventListener("load",upload,{once:true});
    if (image.complete&&image.naturalWidth) upload();
    if ("IntersectionObserver" in window) new IntersectionObserver(function (entries) { visible=entries[0].isIntersecting; if (visible) schedule(); else if (raf) { window.cancelAnimationFrame(raf); raf=0; } }).observe(button);
    document.addEventListener("visibilitychange",function () { if (!document.hidden) schedule(); else if (raf) { window.cancelAnimationFrame(raf); raf=0; } });
    if (motionQuery&&motionQuery.addEventListener) motionQuery.addEventListener("change",function (event) { reduce=event.matches; if (reduce&&raf) { window.cancelAnimationFrame(raf); raf=0; draw(performance.now()); } else schedule(); });
    return {
      look:function (x,y,lx,ly) { lookX=x; lookY=y; lightX=lx; lightY=ly; if (reduce) draw(performance.now()); },
      talk:function (duration) { talkingUntil=performance.now()+duration; schedule(); }
    };
  }

  function mount() {
    var target = document.getElementById("professor-mascot");
    if (!target || target.getAttribute("data-mascot")) return;
    target.setAttribute("data-mascot", "1");
    var meshAvatar = null;

    var shell = node("div", "professor-shell");
    var intro = node("div", "professor-intro");
    intro.appendChild(node("span", "professor-kicker", copy("راهنمای تعاملی فیزیک", "YOUR PHYSICS GUIDE")));
    intro.appendChild(node("h2", "professor-title", copy("با پروفسور ویژن فکر کن", "Think with Professor Vision")));
    intro.appendChild(node("p", "professor-description", copy(
      "سؤال بپرس، یک مفهوم را مرور کن یا از او مثال بخواه. پاسخ‌گو در همین صفحه و بدون ارسال پیام‌ها به سرور کار می‌کند.",
      "Ask a question, review a concept, or request an example. This on-page guide works locally; your messages are not sent to a server."
    )));
    var localBadge = node("span", "professor-local-badge", copy("پاسخ‌گوی محلی · بدون ذخیرهٔ گفتگو", "LOCAL GUIDE · NO CHAT HISTORY SAVED"));
    intro.appendChild(localBadge);

    var scene = node("div", "professor-scene");
    scene.setAttribute("aria-label", copy("پروفسور ویژن، استاد فیزیک عطاویژن", "Professor Vision, the AtaVision physics guide"));
    var glow = node("span", "professor-scene-glow");
    glow.setAttribute("aria-hidden", "true");
    scene.appendChild(glow);
    var ring = node("span", "professor-scene-ring");
    ring.setAttribute("aria-hidden", "true");
    scene.appendChild(ring);
    var orbit = node("span", "professor-scene-orbit");
    orbit.setAttribute("aria-hidden", "true");
    scene.appendChild(orbit);

    [["E = mc²", "formula-chip formula-chip-one"], ["F = ma", "formula-chip formula-chip-two"], ["v = fλ", "formula-chip formula-chip-three"]].forEach(function (item) {
      var chip = node("span", "professor-formula " + item[1], item[0]);
      chip.setAttribute("aria-hidden", "true");
      scene.appendChild(chip);
    });

    var figure = node("button", "professor-figure");
    figure.type = "button";
    figure.setAttribute("aria-label", copy("گفتگو با پروفسور ویژن را باز کن", "Open a conversation with Professor Vision"));
    figure.setAttribute("aria-expanded", "false");
    figure.setAttribute("aria-controls", "professor-chat");
    var figureMotion = node("span", "professor-figure-motion");
    var image = node("img", "professor-figure-image");
    image.src = portrait;
    image.alt = copy("پرترهٔ واقع‌گرایانهٔ آلبرت اینشتین با لباس رسمی زرشکی پروفسور ویژن", "A realistic portrait of Albert Einstein in Professor Vision’s burgundy academic attire");
    image.width = 800;
    image.height = 993;
    image.decoding = "async";
    image.draggable = false;
    figureMotion.appendChild(image);
    figure.appendChild(figureMotion);
    scene.appendChild(figure);

    var bubble = node("div", "professor-speech-bubble", copy("سلام! چه چیزی از فیزیک ذهنت را مشغول کرده؟", "Hello! What is on your mind about physics?"));
    bubble.setAttribute("role", "status");
    bubble.setAttribute("aria-live", "polite");
    scene.appendChild(bubble);

    var assistant = node("section", "professor-chat");
    assistant.id = "professor-chat";
    assistant.hidden = true;
    assistant.setAttribute("aria-label", copy("گفتگو با راهنمای فیزیک", "Chat with the physics guide"));
    var chatHeader = node("div", "professor-chat-header");
    var chatTitleGroup = node("div", "professor-chat-title-group");
    chatTitleGroup.appendChild(node("strong", "professor-chat-title", copy("از کجا شروع کنیم؟", "Where shall we start?")));
    chatTitleGroup.appendChild(node("span", "professor-chat-subtitle", copy("یک موضوع را انتخاب کن یا سؤال خودت را بنویس", "Choose a topic or write your own question")));
    chatHeader.appendChild(chatTitleGroup);
    var closeButton = node("button", "professor-chat-close", copy("بستن", "Close"));
    closeButton.type = "button";
    closeButton.setAttribute("aria-label", copy("بستن پنجرهٔ گفتگو", "Close conversation"));
    chatHeader.appendChild(closeButton);
    assistant.appendChild(chatHeader);

    var log = node("div", "professor-chat-log");
    log.setAttribute("role", "log");
    log.setAttribute("aria-live", "polite");
    log.setAttribute("aria-relevant", "additions text");
    assistant.appendChild(log);

    var suggestions = node("div", "professor-suggestions");
    suggestions.setAttribute("aria-label", copy("پیشنهادهای گفتگو", "Suggested questions"));
    [
      [copy("قانون دوم نیوتن", "Newton’s second law"), "force"],
      [copy("انرژی جنبشی", "Kinetic energy"), "energy"],
      [copy("سرعت و زمان", "Speed and time"), "kinematics"],
      [copy("تکانه", "Momentum"), "momentum"],
      [copy("یک مثال ساده", "Give me an example"), "example"]
    ].forEach(function (item) {
      var suggestion = node("button", "professor-suggestion", item[0]);
      suggestion.type = "button";
      suggestion.setAttribute("data-intent", item[1]);
      suggestions.appendChild(suggestion);
    });
    assistant.appendChild(suggestions);

    var form = node("form", "professor-chat-form");
    var input = node("input", "professor-chat-input");
    input.type = "text";
    input.name = "question";
    input.autocomplete = "off";
    input.maxLength = 320;
    input.required = true;
    input.placeholder = copy("مثلاً: نیروی ۲ کیلوگرم با شتاب ۳ چقدر است؟", "For example: what force accelerates 2 kg at 3 m/s²?");
    input.setAttribute("aria-label", copy("سؤالت را بنویس", "Write your question"));
    form.appendChild(input);
    var submit = node("button", "professor-chat-submit", copy("بپرس", "Ask"));
    submit.type = "submit";
    form.appendChild(submit);
    assistant.appendChild(form);
    var footnote = node("p", "professor-chat-footnote", copy(
      "راهنمای آفلاین برای مفاهیم پایه؛ پاسخ‌ها جایگزین بررسی کتاب درسی نیستند.",
      "An offline guide to core ideas; verify important details with your course materials."
    ));
    assistant.appendChild(footnote);

    shell.appendChild(intro);
    shell.appendChild(scene);
    shell.appendChild(assistant);
    target.appendChild(shell);
    meshAvatar = mountMeshAvatar(figureMotion, image, figure);

    function openChat(focusInput) {
      assistant.hidden = false;
      figure.setAttribute("aria-expanded", "true");
      figure.classList.add("is-engaged");
      shell.classList.add("chat-open");
      if (focusInput) input.focus();
    }
    function closeChat() {
      assistant.hidden = true;
      figure.setAttribute("aria-expanded", "false");
      figure.classList.remove("is-engaged");
      shell.classList.remove("chat-open");
      figure.focus();
    }
    figure.addEventListener("click", function () {
      if (assistant.hidden) openChat(true); else closeChat();
    });
    closeButton.addEventListener("click", closeChat);
    assistant.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeChat();
    });

    function appendMessage(kind, text) {
      var message = node("p", "professor-message professor-message-" + kind, text);
      message.id = "professor-message-" + (++messageId);
      log.appendChild(message);
      log.scrollTop = log.scrollHeight;
    }

    function answerFor(raw, requestedIntent) {
      var text = normalize(raw);
      var intent = requestedIntent || "";
      if (!intent) {
        if (/توان|power/.test(text)) intent = "power";
        else if (/کار|انرژی|جنبشی|پتانسیل گرانشی|energy|work|kinetic/.test(text)) intent = "energy";
        else if (/چگالی|جرم حجمی|density/.test(text)) intent = "density";
        else if (/موج|طول موج|بسامد|فرکانس|سرعت موج|wave|frequency|wavelength/.test(text)) intent = "wave";
        else if (/اهم|ولتاژ|جریان الکتریکی|مقاومت|ohm|voltage|current|resistance/.test(text)) intent = "electricity";
        else if (/تکانه|اندازه حرکت|momentum/.test(text)) intent = "momentum";
        else if (/فشار|pressure/.test(text)) intent = "pressure";
        else if (/سرعت|تندی|مسافت|زمان|velocity|speed|distance|time/.test(text)) intent = "kinematics";
        else if (/نیرو|شتاب|نیوتن|جرم|force|acceleration|newton|f\s*=\s*m/.test(text)) intent = "force";
        else if (/مثال|نمونه|example|show me/.test(text)) intent = "example";
        else if (/حساب کن|calculate|work it out/.test(text) && lastIntent !== "welcome") intent = lastIntent;
        else if (/کمک|راهنما|چه کار|چی کار|help|what can you do/.test(text)) intent = "help";
        else if (/سلام|درود|hi\b|hello|hey\b/.test(text)) intent = "welcome";
        else if (/بیشتر|ساده تر|ساده‌تر|نفهمیدم|more|simpler|again|why\b/.test(text) && lastIntent !== "welcome") intent = lastIntent;
        else if (/آزمایشگاه|شبیه ساز|شبیه‌ساز|lab|simulation/.test(text)) intent = "lab";
      }
      if (intent === "example") intent = lastIntent === "welcome" ? "force-example" : lastIntent + "-example";
      else if (/مثال|نمونه|example|show me/.test(text) && intent && intent !== "welcome" && intent !== "help") intent += "-example";
      var answers = {
        welcome: copy("سلام! می‌توانم قانون‌های پایهٔ فیزیک را توضیح بدهم و مثال حل کنم. از نیرو، انرژی، موج یا الکتریسیته شروع کنیم؟", "Hello! I can explain core physics ideas and work through examples. Shall we start with forces, energy, waves, or electricity?"),
        force: copy("قانون دوم نیوتن می‌گوید برآیند نیرو برابر جرم ضرب‌در شتاب است: F = ma. اگر جرم بر حسب کیلوگرم و شتاب بر حسب متر بر مجذور ثانیه باشد، نیرو بر حسب نیوتن به دست می‌آید.", "Newton’s second law says net force equals mass times acceleration: F = ma. With mass in kilograms and acceleration in metres per second squared, the answer is in newtons."),
        "force-example": copy("مثال: اگر جرم جسم ۲ kg و شتابش ۳ m/s² باشد، F = ۲ × ۳ = ۶ N. یعنی برآیند نیروهای وارد بر جسم ۶ نیوتن است.", "Example: for a 2 kg object accelerating at 3 m/s², F = 2 × 3 = 6 N. The net force is 6 newtons."),
        energy: copy("کار مکانیکی وقتی انجام می‌شود که نیرو جابه‌جایی ایجاد کند. برای نیروی ثابت در راستای حرکت: W = Fd؛ اگر زاویه داشته باشیم: W = Fd cos θ. انرژی جنبشی هم برابر ½mv² است.", "Mechanical work happens when a force causes displacement. For a constant force along the motion, W = Fd; at an angle, W = Fd cos θ. Kinetic energy is ½mv²."),
        "energy-example": copy("مثال: نیروی ۱۰ N جسمی را ۳ m در همان راستا جابه‌جا می‌کند؛ پس W = ۱۰ × ۳ = ۳۰ J. اگر نیرو عمود بر حرکت باشد، کار آن نیرو صفر است.", "Example: a 10 N force moves an object 3 m in the same direction, so W = 10 × 3 = 30 J. A force perpendicular to the motion does zero work."),
        density: copy("چگالی مقدار جرم در واحد حجم است: ρ = m/V. مثلاً اگر ۲۰۰ گرم ماده ۱۰۰ cm³ حجم داشته باشد، چگالی آن ۲ g/cm³ است.", "Density is mass per unit volume: ρ = m/V. For example, 200 grams in 100 cm³ gives a density of 2 g/cm³."),
        "density-example": copy("یک مثال: جسمی با جرم ۵۰۰ g و حجم ۲۵۰ cm³ چگالی ρ = ۵۰۰ ÷ ۲۵۰ = ۲ g/cm³ دارد. اول واحدهای جرم و حجم را هماهنگ نگه دار.", "Example: an object with mass 500 g and volume 250 cm³ has density ρ = 500 ÷ 250 = 2 g/cm³. Keep the mass and volume units consistent."),
        wave: copy("برای موج، سرعت انتشار برابر بسامد ضرب‌در طول موج است: v = fλ. اگر f بر حسب هرتز و λ بر حسب متر باشد، v بر حسب m/s خواهد بود.", "For a wave, speed equals frequency times wavelength: v = fλ. With frequency in hertz and wavelength in metres, speed is in m/s."),
        "wave-example": copy("مثال: موجی با بسامد ۴ Hz و طول موج ۲ m سرعت v = ۴ × ۲ = ۸ m/s دارد.", "Example: a wave with frequency 4 Hz and wavelength 2 m travels at v = 4 × 2 = 8 m/s."),
        electricity: copy("قانون اهم رابطهٔ ولتاژ، جریان و مقاومت را می‌دهد: V = IR. اگر مقاومت ۴ Ω و جریان ۲ A باشد، ولتاژ ۸ V است.", "Ohm’s law relates voltage, current, and resistance: V = IR. A 4 Ω resistor carrying 2 A has a voltage of 8 V."),
        "electricity-example": copy("مثال: برای مقاومت ۶ Ω و ولتاژ ۱۲ V، جریان I = V/R = ۱۲ ÷ ۶ = ۲ A است.", "Example: for a 6 Ω resistor at 12 V, current I = V/R = 12 ÷ 6 = 2 A."),
        kinematics: copy("در حرکت یکنواخت، سرعت متوسط از v = Δx/Δt به دست می‌آید؛ یعنی جابه‌جایی را بر زمان تقسیم می‌کنیم. شیب نمودار مکان–زمان هم سرعت را نشان می‌دهد.", "For uniform motion, average velocity is v = Δx/Δt: divide displacement by elapsed time. The slope of a position–time graph is velocity."),
        "kinematics-example": copy("مثال: جابه‌جایی ۱۲۰ m در ۲۰ s یعنی v = ۱۲۰ ÷ ۲۰ = ۶ m/s. اگر مسیر رفت‌وبرگشت باشد، مسافت و جابه‌جایی یکی نیستند.", "Example: a displacement of 120 m in 20 s gives v = 120 ÷ 20 = 6 m/s. On a round trip, distance and displacement differ."),
        momentum: copy("تکانهٔ خطی برابر جرم ضرب‌در سرعت برداری است: p = mv. واحد SI آن kg·m/s است؛ در برخوردها، تکانهٔ کلِ یک سامانهٔ منزوی پایسته می‌ماند.", "Linear momentum is mass times velocity: p = mv. Its SI unit is kg·m/s; total momentum is conserved in an isolated system during collisions."),
        "momentum-example": copy("مثال: جسم ۲ kg که با سرعت ۳ m/s حرکت می‌کند، تکانهٔ p = ۲ × ۳ = ۶ kg·m/s دارد.", "Example: a 2 kg object moving at 3 m/s has momentum p = 2 × 3 = 6 kg·m/s."),
        power: copy("توان نرخ انجام کار یا انتقال انرژی است: P = W/Δt. یکای SI آن وات است؛ هر ۱ W برابر ۱ J/s است.", "Power is the rate of doing work or transferring energy: P = W/Δt. Its SI unit is the watt; 1 W equals 1 J/s."),
        "power-example": copy("مثال: اگر ۶۰ J کار در ۱۰ s انجام شود، توان متوسط P = ۶۰ ÷ ۱۰ = ۶ W است.", "Example: doing 60 J of work in 10 s gives an average power of P = 60 ÷ 10 = 6 W."),
        pressure: copy("فشار نیروی عمودی بر واحد سطح است: p = F/A. برای نیروی یکسان، سطح تماس کمتر یعنی فشار بیشتر؛ یکای SI فشار پاسکال (Pa = N/m²) است.", "Pressure is normal force per unit area: p = F/A. For the same force, a smaller contact area means greater pressure. The SI unit is pascal (Pa = N/m²)."),
        "pressure-example": copy("مثال: نیروی ۲۰ N روی سطح ۴ m² فشاری برابر p = ۲۰ ÷ ۴ = ۵ Pa ایجاد می‌کند.", "Example: a 20 N force over 4 m² produces p = 20 ÷ 4 = 5 Pa."),
        help: copy("می‌توانم حرکت، نیرو، تکانه، کار و انرژی، توان، فشار، چگالی، موج و مدارهای ساده را توضیح بدهم و با واحدها محاسبه کنم. اگر سؤال چندمرحله‌ای است، داده‌ها و واحدها را کامل بنویس.", "I can explain motion, forces, momentum, work and energy, power, pressure, density, waves, and simple circuits, and calculate with units. For multi-step questions, include all values and units."),
        lab: copy("آزمایشگاه تعاملی سایت پایین‌تر در بخش «آزمایشگاه» است. آنجا می‌توانی متغیرها را تغییر بدهی و نتیجه را ببینی.", "The interactive lab is further down in the Lab section. You can change variables there and observe the result."),
        unknown: copy("این سؤال از محدودهٔ راهنمای آفلاین من فراتر است. اگر موضوع یا فرمولش را بگویی، می‌توانم دست‌کم مفهوم پایه یا یک مثال مرتبط را توضیح بدهم.", "That is beyond what this offline guide can answer reliably. If you share the topic or formula, I can still explain the core idea or a related example.")
      };

      function valueFor(pattern) {
        var match = text.match(pattern);
        return match ? Number(match[1]) : NaN;
      }
      function showNumber(number) {
        return new Intl.NumberFormat(fa ? "fa-IR" : "en-US", { maximumFractionDigits: 4 }).format(number);
      }
      if (intent === "force") {
        var mass = valueFor(/(\d+(?:\.\d+)?)\s*(?:kg|کیلوگرم)(?=\s|$|[,،;؛.؟?])/);
        var acceleration = valueFor(/(\d+(?:\.\d+)?)\s*(?:m\/s(?:\^?2|²)|متر بر مجذور ثانیه)(?=\s|$|[,،;؛.؟?])/);
        if (Number.isFinite(mass) && Number.isFinite(acceleration)) {
          answers.force = copy("با قانون F = ma: " + showNumber(mass) + " kg × " + showNumber(acceleration) + " m/s² = " + showNumber(mass * acceleration) + " N. این محاسبه بر اساس واحدهایی است که نوشتی.", "Using F = ma: " + showNumber(mass) + " kg × " + showNumber(acceleration) + " m/s² = " + showNumber(mass * acceleration) + " N. This uses the units you provided.");
        }
      }
      if (intent === "energy") {
        if (/جنبشی|kinetic/.test(text)) {
          var kineticMass = valueFor(/(\d+(?:\.\d+)?)\s*(?:kg|کیلوگرم)(?=\s|$|[,،;؛.؟?])/);
          var kineticSpeed = valueFor(/(\d+(?:\.\d+)?)\s*(?:m\/s|متر بر ثانیه)(?=\s|$|[,،;؛.؟?])/);
          if (Number.isFinite(kineticMass) && Number.isFinite(kineticSpeed)) {
            answers.energy = copy("انرژی جنبشی: Eₖ = ½mv² = ½ × " + showNumber(kineticMass) + " × " + showNumber(kineticSpeed) + "² = " + showNumber(0.5 * kineticMass * kineticSpeed * kineticSpeed) + " J.", "Kinetic energy: Eₖ = ½mv² = ½ × " + showNumber(kineticMass) + " × " + showNumber(kineticSpeed) + "² = " + showNumber(0.5 * kineticMass * kineticSpeed * kineticSpeed) + " J.");
          }
        } else {
          var force = valueFor(/(\d+(?:\.\d+)?)\s*(?:n|نیوتن)(?=\s|$|[,،;؛.؟?])/);
          var distance = valueFor(/(\d+(?:\.\d+)?)\s*(?:m|متر)(?=\s|$|[,،;؛.؟?])/);
          if (Number.isFinite(force) && Number.isFinite(distance)) {
            answers.energy = copy("با فرض هم‌جهت‌بودن نیرو و جابه‌جایی: W = Fd = " + showNumber(force) + " × " + showNumber(distance) + " = " + showNumber(force * distance) + " J. اگر زاویه داشته باشیم باید در cos θ هم ضرب کنیم.", "Assuming force and displacement point the same way: W = Fd = " + showNumber(force) + " × " + showNumber(distance) + " = " + showNumber(force * distance) + " J. With an angle, multiply by cos θ.");
          }
        }
      }
      if (intent === "kinematics") {
        var travelDistance = valueFor(/(\d+(?:\.\d+)?)\s*(?:m|متر)(?=\s|$|[,،;؛.؟?])/);
        var elapsedTime = valueFor(/(\d+(?:\.\d+)?)\s*(?:s|sec|ثانیه)(?=\s|$|[,،;؛.؟?])/);
        if (Number.isFinite(travelDistance) && Number.isFinite(elapsedTime) && elapsedTime !== 0) {
          answers.kinematics = copy("سرعت متوسط v = Δx/Δt = " + showNumber(travelDistance) + " m ÷ " + showNumber(elapsedTime) + " s = " + showNumber(travelDistance / elapsedTime) + " m/s.", "Average velocity v = Δx/Δt = " + showNumber(travelDistance) + " m ÷ " + showNumber(elapsedTime) + " s = " + showNumber(travelDistance / elapsedTime) + " m/s.");
        }
      }
      if (intent === "momentum") {
        var momentumMass = valueFor(/(\d+(?:\.\d+)?)\s*(?:kg|کیلوگرم)(?=\s|$|[,،;؛.؟?])/);
        var momentumSpeed = valueFor(/(\d+(?:\.\d+)?)\s*(?:m\/s|متر بر ثانیه)(?=\s|$|[,،;؛.؟?])/);
        if (Number.isFinite(momentumMass) && Number.isFinite(momentumSpeed)) {
          answers.momentum = copy("تکانه p = mv = " + showNumber(momentumMass) + " kg × " + showNumber(momentumSpeed) + " m/s = " + showNumber(momentumMass * momentumSpeed) + " kg·m/s.", "Momentum p = mv = " + showNumber(momentumMass) + " kg × " + showNumber(momentumSpeed) + " m/s = " + showNumber(momentumMass * momentumSpeed) + " kg·m/s.");
        }
      }
      if (intent === "power") {
        var work = valueFor(/(\d+(?:\.\d+)?)\s*(?:j|joules?|ژول)(?=\s|$|[,،;؛.؟?])/);
        var duration = valueFor(/(\d+(?:\.\d+)?)\s*(?:s|sec|ثانیه)(?=\s|$|[,،;؛.؟?])/);
        if (Number.isFinite(work) && Number.isFinite(duration) && duration !== 0) {
          answers.power = copy("توان متوسط P = W/Δt = " + showNumber(work) + " J ÷ " + showNumber(duration) + " s = " + showNumber(work / duration) + " W.", "Average power P = W/Δt = " + showNumber(work) + " J ÷ " + showNumber(duration) + " s = " + showNumber(work / duration) + " W.");
        }
      }
      if (intent === "pressure") {
        var normalForce = valueFor(/(\d+(?:\.\d+)?)\s*(?:n|نیوتن)(?=\s|$|[,،;؛.؟?])/);
        var area = valueFor(/(\d+(?:\.\d+)?)\s*(?:m(?:\^?2|²)|متر مربع)(?=\s|$|[,،;؛.؟?])/);
        if (Number.isFinite(normalForce) && Number.isFinite(area) && area !== 0) {
          answers.pressure = copy("فشار p = F/A = " + showNumber(normalForce) + " N ÷ " + showNumber(area) + " m² = " + showNumber(normalForce / area) + " Pa.", "Pressure p = F/A = " + showNumber(normalForce) + " N ÷ " + showNumber(area) + " m² = " + showNumber(normalForce / area) + " Pa.");
        }
      }
      if (intent === "density") {
        var grams = valueFor(/(\d+(?:\.\d+)?)\s*(?:g|گرم)(?=\s|$|[,،;؛.؟?])/);
        var volume = valueFor(/(\d+(?:\.\d+)?)\s*(?:cm(?:\^?3|³)|سانتی متر مکعب|سانتی مترمکعب)(?=\s|$|[,،;؛.؟?])/);
        if (Number.isFinite(grams) && Number.isFinite(volume) && volume !== 0) {
          answers.density = copy("با ρ = m/V: " + showNumber(grams) + " g ÷ " + showNumber(volume) + " cm³ = " + showNumber(grams / volume) + " g/cm³.", "Using ρ = m/V: " + showNumber(grams) + " g ÷ " + showNumber(volume) + " cm³ = " + showNumber(grams / volume) + " g/cm³.");
        }
      }
      if (intent === "wave") {
        var frequency = valueFor(/(\d+(?:\.\d+)?)\s*(?:hz|هرتز)(?=\s|$|[,،;؛.؟?])/);
        var wavelength = valueFor(/(\d+(?:\.\d+)?)\s*(?:m|متر)(?=\s|$|[,،;؛.؟?])/);
        if (Number.isFinite(frequency) && Number.isFinite(wavelength)) {
          answers.wave = copy("با v = fλ: " + showNumber(frequency) + " Hz × " + showNumber(wavelength) + " m = " + showNumber(frequency * wavelength) + " m/s.", "Using v = fλ: " + showNumber(frequency) + " Hz × " + showNumber(wavelength) + " m = " + showNumber(frequency * wavelength) + " m/s.");
        }
      }
      if (intent === "electricity") {
        var voltage = valueFor(/(\d+(?:\.\d+)?)\s*(?:v|ولت)(?=\s|$|[,،;؛.؟?])/);
        var current = valueFor(/(\d+(?:\.\d+)?)\s*(?:a|آمپر)(?=\s|$|[,،;؛.؟?])/);
        var resistance = valueFor(/(\d+(?:\.\d+)?)\s*(?:ω|اهم)(?=\s|$|[,،;؛.؟?])/);
        if (Number.isFinite(voltage) && Number.isFinite(resistance) && resistance !== 0) {
          answers.electricity = copy("با قانون اهم: I = V/R = " + showNumber(voltage) + " V ÷ " + showNumber(resistance) + " Ω = " + showNumber(voltage / resistance) + " A.", "Using Ohm’s law: I = V/R = " + showNumber(voltage) + " V ÷ " + showNumber(resistance) + " Ω = " + showNumber(voltage / resistance) + " A.");
        } else if (Number.isFinite(current) && Number.isFinite(resistance)) {
          answers.electricity = copy("با قانون اهم: V = IR = " + showNumber(current) + " A × " + showNumber(resistance) + " Ω = " + showNumber(current * resistance) + " V.", "Using Ohm’s law: V = IR = " + showNumber(current) + " A × " + showNumber(resistance) + " Ω = " + showNumber(current * resistance) + " V.");
        }
      }
      if (!answers[intent]) intent = "unknown";
      return { intent: intent.replace(/-example$/, ""), answer: answers[intent] };
    }

    function send(raw, requestedIntent) {
      var question = String(raw || "").trim();
      if (!question) return;
      openChat(false);
      appendMessage("user", question);
      var result = answerFor(question, requestedIntent);
      lastIntent = result.intent;
      appendMessage("assistant", result.answer);
      bubble.textContent = result.answer;
      bubble.classList.add("is-visible");
      shell.classList.add("is-speaking");
      figure.classList.add("is-speaking");
      if (meshAvatar) meshAvatar.talk(reduce ? 0 : 1400);
      window.setTimeout(function () { shell.classList.remove("is-speaking"); figure.classList.remove("is-speaking"); }, reduce ? 0 : 1400);
      if (requestedIntent) input.value = "";
      if (!requestedIntent) input.value = "";
      input.focus();
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      send(input.value);
    });
    suggestions.addEventListener("click", function (event) {
      var button = event.target.closest("button[data-intent]");
      if (!button) return;
      var intent = button.getAttribute("data-intent");
      var prompts = {
        force: copy("قانون دوم نیوتن را توضیح بده", "Explain Newton’s second law"),
        energy: copy("انرژی جنبشی یعنی چه؟", "Explain kinetic energy"),
        kinematics: copy("سرعت متوسط را چطور حساب کنم؟", "How do I calculate average speed?"),
        momentum: copy("تکانه را با مثال توضیح بده", "Explain momentum with an example"),
        example: copy("یک مثال ساده بزن", "Give me a simple example")
      };
      send(prompts[intent], intent);
    });

    scene.addEventListener("pointermove", function (event) {
      if (reduce || event.pointerType !== "mouse") return;
      var bounds = scene.getBoundingClientRect();
      var x = Math.max(-0.5, Math.min(0.5, (event.clientX - bounds.left) / bounds.width - 0.5));
      var y = Math.max(-0.5, Math.min(0.5, (event.clientY - bounds.top) / bounds.height - 0.5));
      scene.style.setProperty("--look-x", (x * 2).toFixed(3));
      scene.style.setProperty("--look-y", (y * 2).toFixed(3));
      scene.style.setProperty("--light-x", ((x + 0.5) * 100).toFixed(1) + "%");
      scene.style.setProperty("--light-y", ((y + 0.5) * 100).toFixed(1) + "%");
      if (meshAvatar) meshAvatar.look(x, y, x + 0.5, 0.5 - y);
    });
    scene.addEventListener("pointerleave", function () {
      scene.style.setProperty("--look-x", "0");
      scene.style.setProperty("--look-y", "0");
      scene.style.setProperty("--light-x", "50%");
      scene.style.setProperty("--light-y", "40%");
      if (meshAvatar) meshAvatar.look(0, 0, 0.52, 0.62);
    });

    var helloTimer = window.setTimeout(function () {
      if (!reduce && !shell.classList.contains("chat-open")) bubble.classList.add("is-visible");
    }, 900);
    figure.addEventListener("click", function () { window.clearTimeout(helloTimer); bubble.classList.add("is-visible"); });
  }

  function boot() {
    var tries = 0;
    (function wait() {
      var target = document.getElementById("professor-mascot");
      if (target) { mount(); return; }
      if (++tries < 80) window.setTimeout(wait, 100);
    })();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
