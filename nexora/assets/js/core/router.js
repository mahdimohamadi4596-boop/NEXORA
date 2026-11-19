// روتر ساده مبتنی بر هش (#/path)
// پشتیبانی از پارامتر با سینتکس :name، مثلاً "/category/:slug"

const routes = [];

export function registerRoute(path, handler) {
  const names = [];
  const regex =
    path === "*"
      ? null
      : new RegExp(
          "^" +
            path.replace(/:([a-zA-Z]+)/g, (_, name) => {
              names.push(name);
              return "([^/]+)";
            }) +
            "$"
        );

  routes.push({ path, regex, names, handler });
}

export function navigate(path) {
  window.location.hash = path;
}

export function setView(html) {
  const app = document.getElementById("app");
  if (app) app.innerHTML = html;
}

function currentPath() {
  const hash = window.location.hash.replace(/^#/, "");
  return hash || "/";
}

function matchRoute(path) {
  for (const route of routes) {
    if (!route.regex) continue;
    const match = route.regex.exec(path);
    if (match) {
      const params = {};
      route.names.forEach((name, i) => {
        params[name] = decodeURIComponent(match[i + 1]);
      });
      return { handler: route.handler, params };
    }
  }

  const fallback = routes.find((route) => route.path === "*");
  return fallback ? { handler: fallback.handler, params: {} } : null;
}

async function resolve() {
  const found = matchRoute(currentPath());
  if (found) {
    await found.handler(found.params);
  }
  window.scrollTo(0, 0);
}

export function startRouter() {
  window.addEventListener("hashchange", resolve);
  resolve();
}