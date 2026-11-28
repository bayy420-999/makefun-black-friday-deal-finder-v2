// Hash routing. Two shapes, nothing else:
//   #/            the finder (filter state may follow as ?q=&category=...)
//   #/deal/<id>  one deal's detail page

export function parseRoute() {
  const raw = (location.hash || "#/").slice(1);
  const [path, query] = raw.split("?");
  const params = new URLSearchParams(query || "");
  if (path.startsWith("/deal/")) {
    return { view: "detail", id: decodeURIComponent(path.slice(6)), params };
  }
  return { view: "home", id: null, params };
}

export function goHome(params) {
  const qs = params && params.toString() ? "?" + params.toString() : "";
  location.hash = "#/" + qs;
}

export function goDeal(id) {
  location.hash = "#/deal/" + id;
}
