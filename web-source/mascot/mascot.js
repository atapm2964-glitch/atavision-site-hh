(function () {
  "use strict";

  var NS = "http://www.w3.org/2000/svg";
  var fa = !/^\/en(?:\/|$)/.test(window.location.pathname);
  var motionQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  var reduce = !!(motionQuery && motionQuery.matches);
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

  function el(tag, attrs, kids) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    (kids || []).forEach(function (c) { n.appendChild(c); });
    return n;
  }
  function div(cls, text) {
    var d = document.createElement("div");
    d.className = cls;
    if (text) d.textContent = text;
    return d;
  }
  function stop(o, c, off) { return el("stop", { offset: off, "stop-color": c }); }
  function grad(id, type, attrs, stops) {
    return el(type, Object.assign({ id: id }, attrs), stops.map(function (s) { return stop(0, s[1], s[0]); }));
  }
  function layer(z, kids) {
    var s = el("svg", { viewBox: "0 0 400 520", width: 400, height: 520, "class": "mascot-layer", "aria-hidden": "true" }, kids);
    s.style.transform = "translateZ(" + z + "px)";
    return s;
  }

  var SKIN = "#f0c29b";
  var tufts = [];
  function tuft(x, y, base, len, wid, fill) {
    var g = el("g", {}, [el("path", {
      d: "M0 0 C " + -wid + " " + -len * 0.35 + " " + -wid * 0.7 + " " + -len * 0.75 + " 0 " + -len +
         " C " + wid * 0.7 + " " + -len * 0.75 + " " + wid + " " + -len * 0.35 + " 0 0Z",
      fill: fill || "url(#mHair)", stroke: "#c7c5ba", "stroke-width": 1.5, "stroke-linejoin": "round"
    })]);
    tufts.push({ g: g, x: x, y: y, base: base, amp: 0.6 + Math.random() * 0.9, ph: Math.random() * 6.28 });
    return g;
  }

  function buildAnimatedAvatar() {
    var defs = el("svg", { width: 0, height: 0, style: "position:absolute", "aria-hidden": "true" }, [el("defs", {}, [
      grad("mSkin", "radialGradient", { cx: "50%", cy: "42%", r: "62%" }, [[0, "#f8d6b6"], [0.7, "#f0c29b"], [1, "#dca077"]]),
      grad("mHair", "linearGradient", { x1: 0, y1: 0, x2: 0, y2: 1 }, [[0, "#ffffff"], [1, "#d9dff0"]]),
      grad("mCoat", "linearGradient", { x1: 0, y1: 0, x2: 0, y2: 1 }, [[0, "#7a263b"], [1, "#3a1020"]]),
      grad("mGlass", "linearGradient", { x1: 0, y1: 0, x2: 1, y2: 1 }, [[0, "rgba(250,232,196,.42)"], [1, "rgba(180,137,69,.12)"]]),
      el("clipPath", { id: "mClipL" }, [el("ellipse", { cx: 153, cy: 238, rx: 21, ry: 24 })]),
      el("clipPath", { id: "mClipR" }, [el("ellipse", { cx: 247, cy: 238, rx: 21, ry: 24 })])
    ])]);

    /* ---- body ---- */
    var body = layer(-80, [
      el("path", { d: "M168 330 L232 330 L236 410 L164 410Z", fill: "#dca077" }),
      el("path", { d: "M20 520 C30 428 105 392 200 392 C295 392 370 428 380 520Z", fill: "url(#mCoat)", stroke: "#bd9958", "stroke-width": 2 }),
      el("path", { d: "M160 392 L200 462 L240 392 Z", fill: "#f3ead8" }),
      el("path", { d: "M160 392 L112 440 L158 470 L190 430Z", fill: "#f6eedf", stroke: "#bd9958", "stroke-width": 2, "stroke-linejoin": "round" }),
      el("path", { d: "M240 392 L288 440 L242 470 L210 430Z", fill: "#f6eedf", stroke: "#bd9958", "stroke-width": 2, "stroke-linejoin": "round" }),
      el("rect", { x: 262, y: 470, width: 64, height: 50, rx: 8, fill: "#491526", stroke: "#bd9958", "stroke-width": 2 }),
      el("rect", { x: 284, y: 452, width: 6, height: 30, rx: 3, fill: "#c4a064" }),
      el("rect", { x: 296, y: 456, width: 6, height: 26, rx: 3, fill: "#ead9b7" }),
      el("g", { transform: "translate(200 420)" }, [
        el("path", { d: "M0 0 L-38 -18 L-38 18Z", fill: "#c4a064" }),
        el("path", { d: "M0 0 L38 -18 L38 18Z", fill: "#5a162a" }),
        el("rect", { x: -9, y: -10, width: 18, height: 20, rx: 6, fill: "#d6b776" })
      ])
    ]);

    /* ---- head layers ---- */
    var hairBack = layer(-60, [
      el("g", { fill: "url(#mHair)", stroke: "#c7c5ba", "stroke-width": 1.5 }, [
        el("circle", { cx: 200, cy: 112, r: 66 }), el("circle", { cx: 120, cy: 128, r: 54 }), el("circle", { cx: 280, cy: 128, r: 54 }),
        el("circle", { cx: 76, cy: 188, r: 46 }), el("circle", { cx: 324, cy: 188, r: 46 }),
        el("circle", { cx: 66, cy: 252, r: 34 }), el("circle", { cx: 334, cy: 252, r: 34 }),
        el("ellipse", { cx: 200, cy: 190, rx: 138, ry: 100 })
      ])
    ]);
    var ears = layer(-24, [
      el("ellipse", { cx: 82, cy: 252, rx: 17, ry: 30, fill: "#e6ab82" }), el("ellipse", { cx: 318, cy: 252, rx: 17, ry: 30, fill: "#e6ab82" }),
      el("ellipse", { cx: 84, cy: 254, rx: 8, ry: 17, fill: "#d18f68" }), el("ellipse", { cx: 316, cy: 254, rx: 8, ry: 17, fill: "#d18f68" })
    ]);
    var face = layer(0, [
      el("path", { d: "M200 108 C285 108 322 178 320 250 C318 330 268 382 200 382 C132 382 82 330 80 250 C78 178 115 108 200 108Z", fill: "url(#mSkin)" }),
      el("g", { fill: "none", stroke: "#b97955", "stroke-width": 3, "stroke-linecap": "round", opacity: 0.28 }, [
        el("path", { d: "M138 162 Q200 148 262 162" }), el("path", { d: "M146 176 Q200 164 254 176" })
      ]),
      el("circle", { cx: 118, cy: 296, r: 24, fill: "#f08a8a", opacity: 0.32 }), el("circle", { cx: 282, cy: 296, r: 24, fill: "#f08a8a", opacity: 0.32 })
    ]);

    var pupL = el("g", {}, [el("circle", { r: 11.5, fill: "#2b1d16" }), el("circle", { cx: -4, cy: -4.5, r: 3.6, fill: "#fff" }), el("circle", { cx: 4, cy: 4, r: 1.8, fill: "#fff", opacity: 0.7 })]);
    var pupR = el("g", {}, [el("circle", { r: 11.5, fill: "#2b1d16" }), el("circle", { cx: -4, cy: -4.5, r: 3.6, fill: "#fff" }), el("circle", { cx: 4, cy: 4, r: 1.8, fill: "#fff", opacity: 0.7 })]);
    var lidL = el("rect", { x: 120, y: 0, width: 66, height: 52, fill: SKIN });
    var lidR = el("rect", { x: 214, y: 0, width: 66, height: 52, fill: SKIN });
    var eyes = layer(25, [
      el("ellipse", { cx: 153, cy: 238, rx: 21, ry: 24, fill: "#fff" }), el("ellipse", { cx: 247, cy: 238, rx: 21, ry: 24, fill: "#fff" }),
      el("g", { "clip-path": "url(#mClipL)" }, [pupL, lidL]), el("g", { "clip-path": "url(#mClipR)" }, [pupR, lidR])
    ]);
    var browL = el("path", { d: "M120 200 Q152 182 186 198", fill: "none", stroke: "#c7c5ba", "stroke-width": 13, "stroke-linecap": "round" });
    var browR = el("path", { d: "M214 198 Q248 182 280 200", fill: "none", stroke: "#c7c5ba", "stroke-width": 13, "stroke-linecap": "round" });
    var brows = layer(34, [browL, browR]);
    var glint = el("path", { d: "M128 222 Q136 212 148 210 M222 222 Q230 212 242 210", fill: "none", stroke: "#fff", "stroke-width": 4, "stroke-linecap": "round", opacity: 0.8 });
    var glasses = layer(52, [
      el("circle", { cx: 153, cy: 238, r: 38, fill: "url(#mGlass)", stroke: "#b38a4a", "stroke-width": 4.5 }),
      el("circle", { cx: 247, cy: 238, r: 38, fill: "url(#mGlass)", stroke: "#b38a4a", "stroke-width": 4.5 }),
      el("path", { d: "M190 232 Q200 224 210 232", fill: "none", stroke: "#b38a4a", "stroke-width": 4.5, "stroke-linecap": "round" }),
      el("path", { d: "M116 230 L86 224 M284 230 L314 224", stroke: "#b38a4a", "stroke-width": 4, "stroke-linecap": "round" }),
      glint
    ]);
    var mouthPath = el("path", { d: "", fill: "#7a2e35", stroke: "#7a2e35", "stroke-width": 4, "stroke-linecap": "round", "stroke-linejoin": "round" });
    var mouth = layer(45, [mouthPath]);
    var nose = layer(64, [
      el("ellipse", { cx: 200, cy: 280, rx: 19, ry: 16, fill: "#e8a47c" }),
      el("ellipse", { cx: 195, cy: 274, rx: 7, ry: 5, fill: "#f6c9a8", opacity: 0.9 }),
      el("circle", { cx: 192, cy: 288, r: 2.2, fill: "#b9704d", opacity: 0.6 }), el("circle", { cx: 208, cy: 288, r: 2.2, fill: "#b9704d", opacity: 0.6 })
    ]);
    var stache = el("g", {}, [
      el("path", {
        d: "M200 298 C182 288 150 292 128 308 C108 322 116 342 140 334 C160 327 180 320 200 320 C220 320 240 327 260 334 C284 342 292 322 272 308 C250 292 218 288 200 298Z",
        fill: "url(#mHair)", stroke: "#c7c5ba", "stroke-width": 2
      }),
      el("path", { d: "M200 300 L200 318", stroke: "#b38a4a", "stroke-width": 2 })
    ]);
    var stacheL = layer(70, [stache]);

    var hairFront = layer(38, [
      el("path", { d: "M92 190 C80 120 140 96 200 100 C260 96 320 120 308 190 C296 150 262 128 200 128 C138 128 104 150 92 190Z", fill: "url(#mHair)", stroke: "#c7c5ba", "stroke-width": 1.5 }),
      tuft(120, 124, -38, 86, 20), tuft(160, 112, -16, 100, 22), tuft(205, 106, 4, 108, 24), tuft(250, 112, 20, 98, 22), tuft(290, 126, 42, 84, 20),
      tuft(98, 168, -66, 70, 18), tuft(304, 170, 68, 70, 18), tuft(70, 220, -88, 56, 15), tuft(330, 222, 90, 56, 15)
    ]);
    tufts.forEach(function (t) { t.g.setAttribute("transform", "translate(" + t.x + " " + t.y + ") rotate(" + t.base + ")"); });

    var head = div("mascot-head");
    [hairBack, ears, face, eyes, brows, glasses, mouth, nose, stacheL, hairFront].forEach(function (l) { head.appendChild(l); });
    var bodyWrap = div("mascot-body");
    bodyWrap.appendChild(body);

    var ch = div("mascot-char");
    ch.setAttribute("aria-hidden", "true");
    ch.appendChild(defs);
    ch.appendChild(bodyWrap);
    ch.appendChild(head);
    return { char: ch, head: head, body: bodyWrap, pupL: pupL, pupR: pupR, lidL: lidL, lidR: lidR, browL: browL, browR: browR, mouth: mouthPath, stache: stache, glint: glint, tufts: tufts };
  }

  function MotionSpring(stiffness, damping) { this.k=stiffness; this.c=damping; this.x=0; this.v=0; this.t=0; }
  MotionSpring.prototype.step=function(dt){var a=this.k*(this.t-this.x)-this.c*this.v;this.v+=a*dt;this.x+=this.v*dt;return this.x;};
  function avatarClamp(v,a,b){return Math.max(a,Math.min(b,v));}
  function startAvatarMotion(stage,m){
    var yaw=new MotionSpring(150,15),pitch=new MotionSpring(150,15),hop=new MotionSpring(260,13),hair=new MotionSpring(90,5),smile=new MotionSpring(80,14),surprise=new MotionSpring(200,12),gazeX=new MotionSpring(260,28),gazeY=new MotionSpring(260,28),expression=new MotionSpring(58,13);
    var look={x:0,y:0},drag={active:false,moved:false,x:0,y:0,baseX:0,baseY:0,pointerId:-1},suppressClick=false,lastMove=0,last=0,prevYaw=0,blink=0,blinkAt=performance.now()/1000+1.7,blinkTime=-1,talkingUntil=0,raf=0,visible=true,expressionTimer=0;
    function fit(){var scale=Math.min(1.5,stage.clientWidth/410,stage.clientHeight/600);stage.style.setProperty("--mascot-scale",scale.toFixed(3));}
    fit();window.addEventListener("resize",fit);
    function aimPointer(event){if(reduce)return;var bounds=stage.getBoundingClientRect(),cx=bounds.left+bounds.width*.5,cy=bounds.top+bounds.height*.4;if(drag.active){var dx=event.clientX-drag.x,dy=event.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>7)drag.moved=true;if(drag.moved){look.x=avatarClamp(drag.baseX+dx/Math.max(220,window.innerWidth*.34),-1,1);look.y=avatarClamp(drag.baseY+dy/Math.max(180,window.innerHeight*.3),-1,1);}}else{look.x=avatarClamp((event.clientX-cx)/Math.max(320,bounds.width*.84),-1,1);look.y=avatarClamp((event.clientY-cy)/Math.max(260,bounds.height*.62),-1,1);}lastMove=performance.now()/1000;}
    function beginOrbit(event){if(reduce||(event.pointerType==="mouse"&&event.button!==0))return;drag.active=true;drag.moved=false;drag.x=event.clientX;drag.y=event.clientY;drag.baseX=look.x;drag.baseY=look.y;drag.pointerId=event.pointerId;stage.classList.add("is-dragging");if(stage.setPointerCapture&&event.pointerId!==undefined)try{stage.setPointerCapture(event.pointerId);}catch(_){}}
    function endOrbit(event){if(!drag.active||(event.pointerId!==undefined&&drag.pointerId!==event.pointerId))return;drag.active=false;stage.classList.remove("is-dragging");if(drag.moved){suppressClick=true;window.setTimeout(function(){suppressClick=false;},0);}}
    stage.addEventListener("pointerdown",beginOrbit);window.addEventListener("pointerup",endOrbit);window.addEventListener("pointercancel",endOrbit);
    window.addEventListener("pointermove",aimPointer,{passive:true});window.addEventListener("pointerdown",aimPointer,{passive:true});
    function mouthD(grin,open){
var w=20+grin*5,y=345,curve=6+grin*14;if(open>.05){var h=6+open*20;return "M"+(200-w)+" "+y+" Q200 "+(y+curve*.4)+" "+(200+w)+" "+y+" Q200 "+(y+h*1.6+curve)+" "+(200-w)+" "+y+"Z";}return "M"+(200-w)+" "+y+" Q200 "+(y+curve)+" "+(200+w)+" "+y;}
    function frame(now){raf=0;if(!visible||document.hidden)return;var t=now/1000,dt=last?Math.min(.033,t-last):.016;last=t;var idle=reduce||t-lastMove>3.2,tx=look.x,ty=look.y;if(idle){tx=reduce?0:Math.sin(t*.55)*.55;ty=reduce?0:Math.sin(t*.37+1)*.25;}yaw.t=tx*42;pitch.t=-ty*25;
      gazeX.t=(idle?tx:look.x)*9;gazeY.t=(idle?ty:look.y)*7;var sub=2,h=dt/sub;for(var i=0;i<sub;i++){yaw.step(h);pitch.step(h);hop.t=0;hop.step(h);smile.step(h);surprise.step(h);gazeX.step(h);gazeY.step(h);expression.step(h);}var velocity=(yaw.x-prevYaw)/Math.max(dt,.001);prevYaw=yaw.x;hair.t=-velocity*.35;for(i=0;i<sub;i++)hair.step(h);hair.x=avatarClamp(hair.x,-22,22);
      var breathe=reduce?0:Math.sin(t*1.8)*.5+.5;m.head.style.transform="translateY("+(hop.x*.1-breathe*2).toFixed(2)+"px) rotateY("+yaw.x.toFixed(2)+"deg) rotateX("+pitch.x.toFixed(2)+"deg) rotateZ("+(yaw.x*-.12).toFixed(2)+"deg)";m.body.style.transform="translateX("+(yaw.x*.5).toFixed(2)+"px) rotateY("+(yaw.x*.22).toFixed(2)+"deg) scaleY("+(1+breathe*.008).toFixed(4)+")";
      var surpriseLevel=avatarClamp(surprise.x*3.5,0,1),happy=avatarClamp(smile.x,0,1),mood=avatarClamp(expression.x,-1,1),ex=(yaw.x/42)*3+gazeX.x,ey=(-pitch.x/25)*2+gazeY.x;ex=avatarClamp(ex,-11,11);ey=avatarClamp(ey,-8,8);var pupilScale=1-surpriseLevel*.18;
      m.pupL.setAttribute("transform","translate("+(154.5+ex).toFixed(2)+" "+(238+ey).toFixed(2)+") scale("+pupilScale.toFixed(3)+")");m.pupR.setAttribute("transform","translate("+(245.5+ex).toFixed(2)+" "+(238+ey).toFixed(2)+") scale("+pupilScale.toFixed(3)+")");
      if(!reduce){if(blinkTime<0&&t>blinkAt)blinkTime=0;if(blinkTime>=0){blinkTime+=dt;var bp=blinkTime/.16;blink=bp<1?bp:Math.max(0,2-bp);if(bp>=2){blinkTime=-1;blink=0;blinkAt=t+(Math.random()<.18?.18:2.5+Math.random()*3.5);}}}
      var lid=avatarClamp(blink+happy*.14-surpriseLevel*.5,0,1),lidTransform="translate(0 "+(213-52*(1-lid)).toFixed(2)+")";m.lidL.setAttribute("transform",lidTransform);m.lidR.setAttribute("transform",lidTransform);m.lidL.setAttribute("height",52);m.lidR.setAttribute("height",52);
      var brow=-surpriseLevel*12-happy*3-mood*4+(ey<0?ey*.8:0);m.browL.setAttribute("transform","translate(0 "+brow.toFixed(2)+") rotate("+(-happy*4-surpriseLevel*6-mood*3)+" 152 196)");m.browR.setAttribute("transform","translate(0 "+brow.toFixed(2)+") rotate("+(happy*4+surpriseLevel*6+mood*3)+" 248 196)");m.glint.setAttribute("transform","translate("+(look.x*2.2).toFixed(2)+" "+(look.y*1.5).toFixed(2)+")");m.glint.setAttribute("opacity",lastMove&&t-lastMove<2?.95:.62);
      var talking=!reduce&&now<talkingUntil?Math.max(0,Math.sin(now*.018))*.82:surpriseLevel*.22;m.mouth.setAttribute("d",mouthD(avatarClamp(.35+happy*.55+mood*.1,0,1),talking));m.stache.setAttribute("transform","translate(0 "+(surpriseLevel*3).toFixed(2)+")");
      for(i=0;i<m.tufts.length;i++){var tuft=m.tufts[i],angle=reduce?tuft.base:tuft.base+hair.x*tuft.amp+Math.sin(t*1.6+tuft.ph)*2.2+surpriseLevel*tuft.base*.35;tuft.g.setAttribute("transform","translate("+tuft.x+" "+tuft.y+") rotate("+angle.toFixed(2)+")");}
      if(!reduce)raf=window.requestAnimationFrame(frame);
    }
    function schedule(){if(!raf&&visible&&!document.hidden)raf=window.requestAnimationFrame(frame);}
    if("IntersectionObserver" in window)new IntersectionObserver(function(entries){visible=entries[0].isIntersecting;if(visible){last=0;if(reduce)frame(performance.now());else schedule();}else if(raf){window.cancelAnimationFrame(raf);raf=0;}}).observe(stage);
    document.addEventListener("visibilitychange",function(){if(document.hidden){if(raf){window.cancelAnimationFrame(raf);raf=0;}}else{last=0;if(reduce)frame(performance.now());else schedule();}});
    if(motionQuery&&motionQuery.addEventListener)motionQuery.addEventListener("change",function(event){reduce=event.matches;if(reduce&&raf){window.cancelAnimationFrame(raf);raf=0;}last=0;if(reduce)frame(performance.now());else schedule();});
    last=0;if(reduce)frame(performance.now());else schedule();
    return {look:function(x,y){look.x=avatarClamp(x,-1,1);look.y=avatarClamp(y,-1,1);lastMove=performance.now()/1000;if(reduce)frame(performance.now());},consumeDrag:function(){var moved=suppressClick;suppressClick=false;return moved;},react:function(intent){if(reduce)return;var curious=intent==="unknown",delighted=/^(energy|example|wave|lab)$/.test(intent||"");expression.t=curious?-.55:delighted?.9:.45;surprise.v=14;surprise.t=0;surprise.x=.2;hop.v=delighted?-440:-380;hair.v+=700;smile.t=delighted?1:.72;window.clearTimeout(expressionTimer);expressionTimer=window.setTimeout(function(){smile.t=0;expression.t=0;},1200);},talk:function(duration){talkingUntil=performance.now()+duration;schedule();}};
  }

  function mount() {
    var target = document.getElementById("professor-mascot");
    if (!target || target.getAttribute("data-mascot")) return;
    target.setAttribute("data-mascot", "1");
    var avatarMotion = null;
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
    var orbitDepth = node("span", "professor-scene-orbit professor-scene-orbit-depth");
    orbitDepth.setAttribute("aria-hidden", "true");
    scene.appendChild(orbitDepth);
    var orbitVertical = node("span", "professor-scene-orbit professor-scene-orbit-vertical");
    orbitVertical.setAttribute("aria-hidden", "true");
    scene.appendChild(orbitVertical);

    [["E = mc²", "formula-chip formula-chip-one"], ["F = ma", "formula-chip formula-chip-two"], ["v = fλ", "formula-chip formula-chip-three"], ["P = W / t", "formula-chip formula-chip-four"], ["p = mv", "formula-chip formula-chip-five"]].forEach(function (item) {
      var chip = node("span", "professor-formula " + item[1], item[0]);
      chip.setAttribute("aria-hidden", "true");
      scene.appendChild(chip);
    });

    var figure = node("button", "professor-figure");
    figure.type = "button";
    figure.setAttribute("aria-label", copy("برای چرخاندن پروفسور ویژن با ظاهر آلبرت اینشتین بکش؛ برای گفتگو کلیک کن", "Drag to rotate Einstein-inspired Professor Vision; click to chat"));
    figure.setAttribute("aria-expanded", "false");
    figure.setAttribute("aria-controls", "professor-chat");
    var figureMotion = node("span", "professor-figure-motion");
    var animatedAvatar = buildAnimatedAvatar();
    figureMotion.appendChild(animatedAvatar.char);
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
    avatarMotion = startAvatarMotion(figure, animatedAvatar);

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
    figure.addEventListener("click", function (event) {
      if (avatarMotion && avatarMotion.consumeDrag()) { event.preventDefault(); return; }
      if (avatarMotion) avatarMotion.react();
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
      if (avatarMotion) { avatarMotion.react(result.intent); avatarMotion.talk(reduce ? 0 : 1400); }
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
      if (reduce) return;
      var bounds = scene.getBoundingClientRect();
      var x = Math.max(-0.5, Math.min(0.5, (event.clientX - bounds.left) / bounds.width - 0.5));
      var y = Math.max(-0.5, Math.min(0.5, (event.clientY - bounds.top) / bounds.height - 0.5));
      scene.style.setProperty("--look-x", (x * 2).toFixed(3));
      scene.style.setProperty("--look-y", (y * 2).toFixed(3));
      scene.style.setProperty("--light-x", ((x + 0.5) * 100).toFixed(1) + "%");
      scene.style.setProperty("--light-y", ((y + 0.5) * 100).toFixed(1) + "%");
    });
    scene.addEventListener("pointerleave", function () {
      scene.style.setProperty("--look-x", "0");
      scene.style.setProperty("--look-y", "0");
      scene.style.setProperty("--light-x", "50%");
      scene.style.setProperty("--light-y", "40%");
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
