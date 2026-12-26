// The hero illustration: hold the key, speak, let go, and the sentence appears.
// It shows the real behaviour: the text arrives all at once when the key is released.
(function () {
  var lines = document.getElementById("demo-lines");
  var pill = document.getElementById("demo-pill");
  var bars = document.getElementById("demo-bars");
  var time = document.getElementById("demo-time");
  var key = document.getElementById("demo-key");
  if (!lines || !pill || !bars || !time || !key) return;
  // Without motion, the page keeps the still picture that is already in the HTML.
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var sentences = [
    "Thanks for the update. I read the proposal this morning and I think the plan is good.",
    "Could we move the review to Thursday afternoon? I am out on Wednesday.",
    "I will send the notes after lunch."
  ];
  var barEls = bars.children;
  var index = 0;
  var levelTimer = null;

  function wait(ms) { return new Promise(function (resolve) { setTimeout(resolve, ms); }); }

  function setBars(active) {
    for (var i = 0; i < barEls.length; i++) {
      barEls[i].style.height = (active ? 5 + Math.round(Math.random() * 18) : 4) + "px";
    }
  }

  async function dictate(sentence) {
    var seconds = Math.max(2, Math.round(sentence.split(" ").length / 3.2));
    key.dataset.down = "true";
    pill.dataset.state = "recording";
    time.textContent = "0:00";
    levelTimer = setInterval(function () { setBars(true); }, 110);
    for (var s = 1; s <= seconds; s++) {
      await wait(1000);
      time.textContent = "0:0" + Math.min(s, 9);
    }
    clearInterval(levelTimer);
    setBars(false);
    key.dataset.down = "false";
    pill.dataset.state = "working";
    await wait(450);
    pill.dataset.state = "idle";
    var p = document.createElement("p");
    p.className = "spoken";
    p.textContent = sentence;
    lines.appendChild(p);
  }

  async function run() {
    await wait(1400);
    for (;;) {
      lines.textContent = "";
      for (index = 0; index < sentences.length; index++) {
        await dictate(sentences[index]);
        await wait(1500);
      }
      await wait(2200);
    }
  }

  // Start once the illustration is on screen, and only then.
  if ("IntersectionObserver" in window) {
    var started = false;
    new IntersectionObserver(function (entries, observer) {
      if (entries[0].isIntersecting && !started) {
        started = true;
        observer.disconnect();
        run();
      }
    }, { threshold: 0.3 }).observe(pill.parentElement);
  } else {
    run();
  }
})();
