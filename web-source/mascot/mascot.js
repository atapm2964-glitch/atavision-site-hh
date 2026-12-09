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

  function mount() {
    var target = document.getElementById("professor-mascot");
    if (!target || target.getAttribute("data-mascot")) return;
    target.setAttribute("data-mascot", "1");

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
    image.alt = copy("تصویر سه‌بعدی واقع‌گرایانهٔ پروفسور ویژن با کت زرشکی", "A realistic 3D-rendered portrait of Professor Vision in a burgundy jacket");
    image.width = 800;
    image.height = 1000;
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
      [copy("انرژی و کار", "Work and energy"), "energy"],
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
        if (/مثال|نمونه|example|show me|برای من حساب|حساب کن/.test(text)) intent = "example";
        else if (/انرژی|کار|توان|energy|work|power/.test(text)) intent = "energy";
        else if (/چگالی|جرم حجمی|density/.test(text)) intent = "density";
        else if (/موج|طول موج|بسامد|فرکانس|سرعت موج|wave|frequency|wavelength/.test(text)) intent = "wave";
        else if (/اهم|ولتاژ|جریان الکتریکی|مقاومت|ohm|voltage|current|resistance/.test(text)) intent = "electricity";
        else if (/نیرو|شتاب|نیوتن|جرم|force|acceleration|newton|f\s*=\s*m/.test(text)) intent = "force";
        else if (/کمک|راهنما|چه کار|چی کار|help|what can you do/.test(text)) intent = "help";
        else if (/سلام|درود|hi\b|hello|hey\b/.test(text)) intent = "welcome";
        else if (/بیشتر|ساده تر|ساده‌تر|نفهمیدم|more|simpler|again|why\b/.test(text) && lastIntent !== "welcome") intent = lastIntent;
        else if (/آزمایشگاه|شبیه ساز|شبیه‌ساز|lab|simulation/.test(text)) intent = "lab";
      }
      if (intent === "example") intent = lastIntent === "welcome" ? "force-example" : lastIntent + "-example";
      if (intent === "force-example") intent = "force-example";
      if (intent === "energy-example") intent = "energy-example";
      if (intent === "density-example") intent = "density-example";
      if (intent === "wave-example") intent = "wave-example";
      if (intent === "electricity-example") intent = "electricity-example";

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
        help: copy("می‌توانم دربارهٔ نیرو و شتاب، کار و انرژی، چگالی، موج و قانون اهم توضیح بدهم یا یک مثال پایه حل کنم. سؤال را با واحدها بنویس تا دقیق‌تر راهنمایی کنم.", "I can explain forces and acceleration, work and energy, density, waves, and Ohm’s law, or solve a basic example. Include units for a more useful answer."),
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
        var force = valueFor(/(\d+(?:\.\d+)?)\s*(?:n|نیوتن)(?=\s|$|[,،;؛.؟?])/);
        var distance = valueFor(/(\d+(?:\.\d+)?)\s*(?:m|متر)(?=\s|$|[,،;؛.؟?])/);
        if (Number.isFinite(force) && Number.isFinite(distance)) {
          answers.energy = copy("با فرض هم‌جهت‌بودن نیرو و جابه‌جایی: W = Fd = " + showNumber(force) + " × " + showNumber(distance) + " = " + showNumber(force * distance) + " J. اگر زاویه داشته باشیم باید در cos θ هم ضرب کنیم.", "Assuming force and displacement point the same way: W = Fd = " + showNumber(force) + " × " + showNumber(distance) + " = " + showNumber(force * distance) + " J. With an angle, multiply by cos θ.");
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
        energy: copy("کار و انرژی یعنی چه؟", "What are work and energy?"),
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
