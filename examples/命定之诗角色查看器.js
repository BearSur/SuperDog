// 命定之诗加载器：CDN 回退 + 角色变量「资源版本」里的「角色管理库」
(async function () {
  var config = {"key":"角色管理库","roots":["https://testingcf.jsdelivr.net/gh/uikawinwing/CharInfo-Manager@v{version}","https://cdn.jsdelivr.net/gh/uikawinwing/CharInfo-Manager@v{version}","https://fastly.jsdelivr.net/gh/uikawinwing/CharInfo-Manager@v{version}","https://gcore.jsdelivr.net/gh/uikawinwing/CharInfo-Manager@v{version}"],"version":"0.3.7","variable":"资源版本","storageKey":"destiny:resource-root","loadedPrefix":"destiny:loaded:","timeout":6000};
  var resolve = async function resolveResourceRoot(config, entry) {
  var host = globalThis;
  var storage = null;
  try {
    storage = host.localStorage;
  } catch (error) {
    storage = null;
  }
  var roots = config.roots.slice();
  try {
    var preferred = storage && storage.getItem(config.storageKey);
    var at = -1;
    for (var i = 0; preferred && i < roots.length; i++)
      if (roots[i].indexOf(preferred + "/") === 0) at = i;
    if (at > 0) roots.unshift(roots.splice(at, 1)[0]);
  } catch (error) {
    at = -1;
  }
  var versions = [config.version];
  var custom = "";
  if (config.version) {
    try {
      var variables = host.getVariables
        ? host.getVariables({ type: "character" })
        : null;
      var chosen = variables && variables[config.variable];
      custom = String((chosen && chosen[config.key]) || "")
        .trim()
        .replace(/^v/i, "");
    } catch (error) {
      custom = "";
    }
    if (custom && !/^\d+\.\d+\.\d+$/.test(custom)) {
      notify(
        "「" +
          config.key +
          "」的版本应填写版本号，比如 " +
          config.version +
          "，这次先用卡内默认版本",
      );
      custom = "";
    }
    if (custom && custom !== config.version) versions.unshift(custom);
  }
  var tried = [];
  for (var v = 0; v < versions.length; v++) {
    for (var r = 0; r < roots.length; r++) {
      var root = roots[r].split("{version}").join(versions[v]);
      if (await reachable(root + "/" + entry)) {
        try {
          if (storage)
            storage.setItem(
              config.storageKey,
              root.split("/").slice(0, 3).join("/"),
            );
        } catch (error) {
          storage = null;
        }
        try {
          host.sessionStorage.setItem(
            config.loadedPrefix + config.key,
            JSON.stringify({
              version: versions[v],
              defaultVersion: config.version,
              root: root,
            }),
          );
        } catch (error) {
          void error;
        }
        if (versions[v] !== versions[0])
          notify(
            "「" +
              config.key +
              "」版本 " +
              versions[0] +
              " 加载不到，这次先用卡内默认的 " +
              versions[v],
          );
        return { root: root, version: versions[v] };
      }
      tried.push(root + "/" + entry);
    }
  }
  throw new Error(
    "「" + config.key + "」加载失败，已尝试：\n" + tried.join("\n"),
  );

  async function reachable(url) {
    var controller = new AbortController();
    var timer = setTimeout(function () {
      controller.abort();
    }, config.timeout);
    try {
      var response = await host.fetch(url, {
        method: "HEAD",
        signal: controller.signal,
      });
      return response.ok;
    } catch (error) {
      return false;
    } finally {
      clearTimeout(timer);
    }
  }
  function notify(text) {
    var key = config.storageKey + ":notice:" + text;
    try {
      if (host.sessionStorage.getItem(key)) return;
      host.sessionStorage.setItem(key, "1");
    } catch (error) {
      key = "";
    }
    if (host.toastr) host.toastr.warning(text);
    else console.warn(text);
  }
};
  try {
    var found = await resolve(config, "dist/char_info_viewer_runtime/index.js");
    await import(found.root + "/dist/char_info_viewer_runtime/index.js");
  } catch (error) {
    console.error(error);
    if (globalThis.toastr) globalThis.toastr.error(String(error.message || error));
  }
})();
