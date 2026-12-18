(function () {
  if (!window.PluginApi?.patch) {
    console.error("[SceneFlip] PluginApi.patch is unavailable.");
    return;
  }

  if (window.__sceneFlipButtonInstalled) return;
  window.__sceneFlipButtonInstalled = true;

  let currentSceneId = null;
  let flipped = false;
  let framePending = false;
  let configReady = false;
  let pluginConfig = {};
  let flippedScenes = {};
  let saveQueue = Promise.resolve();

  const attachedPlayers = new WeakSet();

  function loadConfig() {
    fetch("/graphql", {
      method: "POST",
      credentials: "same-origin",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({
        query: "{ configuration { plugins } }"
      })
    })
    .then(r => r.json())
    .then(r => {
      if (r.errors) throw new Error(JSON.stringify(r.errors));

      pluginConfig = {...(r.data.configuration.plugins?.SceneFlip || {})};
      flippedScenes = {...(pluginConfig.flippedScenes || {})};

      // Remove the temporary persistence test setting.
      delete pluginConfig.persistenceTest;

      configReady = true;
      flipped = !!flippedScenes[currentSceneId];

      console.log("[SceneFlip] Preferences loaded:", Object.keys(flippedScenes).length);
      scheduleUpdate();
    })
    .catch(error => {
      console.error("[SceneFlip] Could not load preferences:", error);
    });
  }

  function saveConfig() {
    const snapshot = {
      ...pluginConfig,
      flippedScenes: {...flippedScenes}
    };

    saveQueue = saveQueue.then(async () => {
      const response = await fetch("/graphql", {
        method: "POST",
        credentials: "same-origin",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
          query: "mutation ($id: ID!, $input: Map!) { configurePlugin(plugin_id: $id, input: $input) }",
          variables: {
            id: "SceneFlip",
            input: snapshot
          }
        })
      });

      const result = await response.json();

      if (result.errors) {
        throw new Error(JSON.stringify(result.errors));
      }

      pluginConfig = snapshot;
      console.log("[SceneFlip] Preferences saved.");
    }).catch(error => {
      console.error("[SceneFlip] Could not save preferences:", error);
    });
  }

  function updatePlayer() {
    const player = PluginApi.utils.InteractiveUtils.getPlayer();
    const el = player?.el?.();
    const video = el?.querySelector("video");

    if (!el || !video) return;

    let button = el.querySelector("#sceneflip-toggle");

    if (!button) {
      button = document.createElement("button");
      button.id = "sceneflip-toggle";
      button.type = "button";

      Object.assign(button.style, {
        position: "absolute",
        top: "12px",
        right: "12px",
        zIndex: "99999",
        padding: "10px 14px",
        background: "rgba(0,0,0,0.8)",
        color: "white",
        border: "1px solid white",
        borderRadius: "5px",
        cursor: "pointer",
        opacity: "1",
        transition: "opacity 300ms ease",
        pointerEvents: "auto"
      });

      button.addEventListener("click", event => {
        event.preventDefault();
        event.stopPropagation();

        if (!configReady || !currentSceneId) return;

        flipped = !flipped;

        if (flipped) {
          flippedScenes[currentSceneId] = true;
        } else {
          delete flippedScenes[currentSceneId];
        }

        const currentPlayer = PluginApi.utils.InteractiveUtils.getPlayer();
        const currentVideo = currentPlayer?.el?.()?.querySelector("video");

        if (currentVideo) {
          currentVideo.style.transform = flipped ? "scaleX(-1)" : "";
        }

        button.textContent = flipped ? "Flip: ON" : "Flip: OFF";
        showButton(el, button);

        saveConfig();
      });

      el.style.position = "relative";
      el.appendChild(button);
    }

    if (!attachedPlayers.has(el)) {
      attachedPlayers.add(el);

      el.addEventListener("pointermove", () => {
        showButton(el, button);
      }, { passive: true });

      showButton(el, button);
    }

    if (!configReady || !currentSceneId) {
      button.disabled = true;
      button.textContent = "Flip: Loading...";
      button.style.opacity = "1";
      button.style.pointerEvents = "none";
      return;
    }

    button.disabled = false;
    button.style.pointerEvents = "auto";

    flipped = !!flippedScenes[currentSceneId];
    video.style.transform = flipped ? "scaleX(-1)" : "";
    button.textContent = flipped ? "Flip: ON" : "Flip: OFF";
  }

  function showButton(el, button) {
    if (!configReady) return;

    clearTimeout(button._hideTimer);

    button.style.opacity = "1";
    button.style.pointerEvents = "auto";

    button._hideTimer = setTimeout(() => {
      button.style.opacity = "0";
      button.style.pointerEvents = "none";
    }, 2000);
  }

  function scheduleUpdate() {
    if (framePending) return;

    framePending = true;

    requestAnimationFrame(() => {
      framePending = false;
      updatePlayer();
    });
  }

  PluginApi.patch.before("ScenePlayer", (...args) => {
    const sceneId = args[0]?.scene?.id;

    if (sceneId && String(sceneId) !== currentSceneId) {
      currentSceneId = String(sceneId);
      flipped = !!flippedScenes[currentSceneId];
    }

    scheduleUpdate();
    return args;
  });

  loadConfig();

  console.log("[SceneFlip] Persistent version loaded.");
})();
