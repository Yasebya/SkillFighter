(() => {
  const storageKey = "animal-crush-audio";
  const defaults = { music: 35, sfx: 70, muted: false };
  const controls = document.querySelector("#audioControls");
  const muteButton = document.querySelector("#audioMute");
  const settingsModal = document.querySelector("#settingsModal");
  const notice = document.querySelector("#audioNotice");
  const introSound = document.querySelector("#cinematicSound");
  const sliders = {
    music: document.querySelector("#musicVolume"),
    sfx: document.querySelector("#sfxVolume"),
  };
  const outputs = {
    music: document.querySelector("#musicVolumeValue"),
    sfx: document.querySelector("#sfxVolumeValue"),
  };
  let settings = { ...defaults };
  let context;
  let musicGain;
  let menuGain;
  let introGain;
  let sfxGain;
  let musicTimer;
  let musicStep = 0;
  let unlocked = false;
  let active = true;
  let introMode = false;
  let introStage = 0;
  let introStep = 0;

  function report(message, error) {
    console.error(message, error);
    notice.textContent = message;
    notice.hidden = false;
  }

  try {
    const saved = localStorage.getItem(storageKey);
    if (saved !== null) {
      const parsed = JSON.parse(saved);
      if (!parsed || !Number.isInteger(parsed.music) || parsed.music < 0 || parsed.music > 100
        || !Number.isInteger(parsed.sfx) || parsed.sfx < 0 || parsed.sfx > 100
        || typeof parsed.muted !== "boolean") {
        throw new Error("Invalid audio settings");
      }
      settings = { music: parsed.music, sfx: parsed.sfx, muted: parsed.muted };
    }
  } catch (error) {
    report("Audio settings could not be loaded; defaults are in use.", error);
  }

  function saveSettings() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(settings));
    } catch (error) {
      report("Audio settings could not be saved on this device.", error);
    }
  }

  function updateControls() {
    muteButton.textContent = settings.muted ? "MUTE AUDIO: ON" : "MUTE AUDIO: OFF";
    muteButton.setAttribute("aria-pressed", String(settings.muted));
    for (const channel of ["music", "sfx"]) {
      sliders[channel].value = settings[channel];
      outputs[channel].value = `${settings[channel]}%`;
      outputs[channel].textContent = `${settings[channel]}%`;
    }
    if (context) {
      musicGain.gain.setTargetAtTime(settings.muted ? 0 : settings.music / 100, context.currentTime, 0.02);
      sfxGain.gain.setTargetAtTime(settings.muted ? 0 : settings.sfx / 100, context.currentTime, 0.02);
    }
    updateIntroSoundPrompt();
  }

  function updateIntroSoundPrompt() {
    introSound.hidden = !introMode || settings.muted || settings.music === 0 || (context && context.state === "running");
  }

  function setMusicMode() {
    if (!context) return;
    const now = context.currentTime;
    menuGain.gain.cancelScheduledValues(now);
    introGain.gain.cancelScheduledValues(now);
    menuGain.gain.setTargetAtTime(introMode ? 0 : 1, now, introMode ? 0.08 : 0.2);
    introGain.gain.setTargetAtTime(introMode ? 1 : 0, now, introMode ? 0.08 : 0.2);
  }

  function createAudio() {
    if (context) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) throw new Error("Web Audio is not supported");
    context = new AudioContext();
    musicGain = context.createGain();
    menuGain = context.createGain();
    introGain = context.createGain();
    sfxGain = context.createGain();
    menuGain.connect(musicGain);
    introGain.connect(musicGain);
    musicGain.connect(context.destination);
    sfxGain.connect(context.destination);
    menuGain.gain.value = introMode ? 0 : 1;
    introGain.gain.value = introMode ? 1 : 0;
    context.addEventListener("statechange", () => {
      updateIntroSoundPrompt();
      if (introMode && context.state === "running" && active && !document.hidden) {
        unlocked = true;
        startMusic();
      }
    });
    updateControls();
  }

  function tone(destination, frequency, duration, type, volume, endFrequency = frequency) {
    const now = context.currentTime;
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);
    oscillator.frequency.exponentialRampToValueAtTime(endFrequency, now + duration);
    envelope.gain.setValueAtTime(0.0001, now);
    envelope.gain.exponentialRampToValueAtTime(volume, now + 0.01);
    envelope.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(envelope);
    envelope.connect(destination);
    oscillator.start(now);
    oscillator.stop(now + duration);
  }

  const melody = [261.63, 329.63, 392, 329.63, 293.66, 349.23, 440, 349.23,
    329.63, 392, 493.88, 392, 293.66, 349.23, 392, 246.94];
  const introMelody = [261.63, 329.63, 392, 523.25, 440, 392, 329.63, 392,
    293.66, 349.23, 440, 587.33, 523.25, 440, 392, 523.25];
  function playMusicStep() {
    if (!context || context.state !== "running" || !active || document.hidden || settings.muted || settings.music === 0) return;
    if (introMode) {
      const note = introMelody[introStep % introMelody.length];
      tone(introGain, note, 0.23, "triangle", 0.11 + introStage * 0.004);
      if (introStage >= 1 && introStep % 4 === 0) tone(introGain, note / 2, 0.48, "sine", 0.09);
      if (introStage >= 3 && introStep % 2 === 0) tone(introGain, note * 1.5, 0.2, "sine", 0.045);
      if (introStage >= 5 && introStep % 2 === 1) tone(introGain, 130, 0.09, "triangle", 0.055, 75);
      introStep += 1;
      return;
    }
    const note = melody[musicStep % melody.length];
    tone(menuGain, note, 0.22, "triangle", 0.11);
    if (musicStep % 4 === 0) tone(menuGain, note / 2, 0.55, "sine", 0.10);
    musicStep += 1;
  }

  function startMusic() {
    if (musicTimer || !unlocked || !active || document.hidden) return;
    playMusicStep();
    musicTimer = setInterval(playMusicStep, 250);
  }

  function stopMusic() {
    clearInterval(musicTimer);
    musicTimer = undefined;
  }

  function resumeAudio() {
    if (!active || document.hidden) return;
    try {
      createAudio();
      unlocked = true;
      if (context.state === "running") {
        startMusic();
      } else {
        context.resume().then(() => {
          updateIntroSoundPrompt();
          if (!active || document.hidden) {
            pauseAudio();
          } else if (context.state === "running") {
            startMusic();
          }
        }).catch((error) => report("Audio could not start. Tap the game to retry.", error));
      }
    } catch (error) {
      report("Audio is unavailable on this device.", error);
    }
  }

  function playEffect(name) {
    if (!context || context.state !== "running" || !active || document.hidden || settings.muted || settings.sfx === 0) return;
    const effects = {
      select: [650, 0.08, "sine", 0.10, 850],
      slash: [920, 0.11, "sawtooth", 0.10, 220],
      hit: [210, 0.14, "square", 0.08, 80],
      critical: [350, 0.20, "sawtooth", 0.08, 110],
      whirlwind: [180, 0.42, "sawtooth", 0.11, 720],
      wind: [280, 0.36, "triangle", 0.055, 105],
      lightning: [700, 0.25, "sawtooth", 0.07, 140],
      thunder: [78, 0.52, "triangle", 0.16, 42],
      victory: [523.25, 0.4, "triangle", 0.15, 1046.5],
      defeat: [330, 0.5, "triangle", 0.15, 110],
      warning: [220, 0.3, "square", 0.06, 330],
    };
    const effect = effects[name];
    if (effect) tone(sfxGain, ...effect);
  }

  muteButton.addEventListener("click", () => {
    settings.muted = !settings.muted;
    updateControls();
    saveSettings();
  });
  for (const channel of ["music", "sfx"]) {
    sliders[channel].addEventListener("input", () => {
      settings[channel] = Number(sliders[channel].value);
      updateControls();
      saveSettings();
    });
  }

  document.addEventListener("pointerdown", resumeAudio, { capture: true });
  document.addEventListener("keydown", resumeAudio, { capture: true });
  document.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (button && !button.disabled && !controls.contains(button) && !settingsModal.contains(button) && !button.classList.contains("combat-button")
      && button !== introSound && button.id !== "cinematicSkip") {
      playEffect("select");
    }
  });
  function pauseAudio() {
    stopMusic();
    if (context && context.state === "running") {
      context.suspend().catch((error) => report("Audio could not pause in the background.", error));
    }
  }

  function updateActivity() {
    if (!context) return;
    if (!active || document.hidden) {
      pauseAudio();
    } else if (unlocked) {
      resumeAudio();
    }
  }

  document.addEventListener("visibilitychange", updateActivity);

  function moveControls() {
    const host = document.querySelector(".settings-modal.open") || document.querySelector("#newGameConfirmModal.open")
      || document.querySelector(".cinematic.open")
      || document.querySelector(".modal.open") || document.body;
    if (controls.parentElement !== host) host.append(controls);
  }
  const observer = new MutationObserver(moveControls);
  document.querySelectorAll(".modal").forEach((modal) => observer.observe(modal, { attributes: true, attributeFilter: ["class"] }));
  moveControls();
  updateControls();
  window.gameAudio = {
    playEffect,
    moveControls,
    startIntro() {
      introMode = true;
      introStage = 0;
      introStep = 0;
      try {
        createAudio();
        setMusicMode();
        if (context.state === "running") {
          unlocked = true;
          if (musicTimer) playMusicStep();
          else startMusic();
        }
      } catch (error) {
        report("Audio is unavailable on this device.", error);
      }
      updateIntroSoundPrompt();
    },
    setIntroStage(stage) {
      introStage = stage;
    },
    endIntro() {
      introMode = false;
      setMusicMode();
      updateIntroSoundPrompt();
    },
    setActive(value) {
      active = value;
      updateActivity();
      window.dispatchEvent(new CustomEvent("animalcrushactivitychange", { detail: active }));
    },
  };
})();
