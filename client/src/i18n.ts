/// <reference types="vite/client" />
import raw from "./am.txt?raw";

const words = new Map(raw.split(/\r?\n/).filter((l) => l.includes("=")).map((l) => {
  const i = l.indexOf("=");
  return [l.slice(0, i).trim(), l.slice(i + 1).trim()] as [string, string];
}));
const amharic = localStorage.getItem("lang") === "am";

function translate(s: string) {
  const key = s.trim();
  const out = words.get(key) ?? key
    .replace(/ETB (-?[\d.]+)/g, (_, n) => n + " " + words.get("ETB"))
    .replace(/^Record sale/, () => words.get("Record sale")!)
    .replace(/^(\d+) (lines|active)$/, (_, n, w) => n + " " + words.get(w));
  return key ? s.replace(key, () => out) : s;
}

function visit(node: Node) {
  if (node instanceof Text) {
    const parent = node.parentElement;
    const value = node.nodeValue ?? "";
    const next = translate(value);
    if (!parent || parent.tagName === "TEXTAREA" || next === value) return;
    // keep the saved value in English
    if (parent instanceof HTMLOptionElement && !parent.hasAttribute("value")) parent.setAttribute("value", value);
    node.nodeValue = next;
  } else if (node instanceof Element) {
    const hint = node.getAttribute("placeholder");
    if (hint && translate(hint) !== hint) node.setAttribute("placeholder", translate(hint));
    node.childNodes.forEach(visit);
  }
}

if (amharic) {
  document.documentElement.lang = "am";
  new MutationObserver((changes) => changes.forEach((c) =>
    c.type === "childList" ? c.addedNodes.forEach(visit) : visit(c.target)
  )).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["placeholder"] });
}

const button = document.createElement("button");
button.textContent = amharic ? "English" : "\u12A0\u121B\u122D\u129B";
button.className = "fixed bottom-4 right-4 z-40 rounded-full bg-crust px-5 py-2 font-semibold text-white shadow-lg";
button.onclick = () => { localStorage.setItem("lang", amharic ? "en" : "am"); location.reload(); };
document.body.appendChild(button);