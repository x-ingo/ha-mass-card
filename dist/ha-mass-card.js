/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const W = globalThis, ce = W.ShadowRoot && (W.ShadyCSS === void 0 || W.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, he = Symbol(), pe = /* @__PURE__ */ new WeakMap();
let Se = class {
  constructor(e, t, i) {
    if (this._$cssResult$ = !0, i !== he) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = t;
  }
  get styleSheet() {
    let e = this.o;
    const t = this.t;
    if (ce && e === void 0) {
      const i = t !== void 0 && t.length === 1;
      i && (e = pe.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), i && pe.set(t, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const Re = (s) => new Se(typeof s == "string" ? s : s + "", void 0, he), Ue = (s, ...e) => {
  const t = s.length === 1 ? s[0] : e.reduce((i, r, n) => i + ((a) => {
    if (a._$cssResult$ === !0) return a.cssText;
    if (typeof a == "number") return a;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + a + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(r) + s[n + 1], s[0]);
  return new Se(t, s, he);
}, Le = (s, e) => {
  if (ce) s.adoptedStyleSheets = e.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
  else for (const t of e) {
    const i = document.createElement("style"), r = W.litNonce;
    r !== void 0 && i.setAttribute("nonce", r), i.textContent = t.cssText, s.appendChild(i);
  }
}, _e = ce ? (s) => s : (s) => s instanceof CSSStyleSheet ? ((e) => {
  let t = "";
  for (const i of e.cssRules) t += i.cssText;
  return Re(t);
})(s) : s;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: Ne, defineProperty: De, getOwnPropertyDescriptor: He, getOwnPropertyNames: Be, getOwnPropertySymbols: Ve, getPrototypeOf: je } = Object, $ = globalThis, me = $.trustedTypes, We = me ? me.emptyScript : "", ee = $.reactiveElementPolyfillSupport, U = (s, e) => s, G = { toAttribute(s, e) {
  switch (e) {
    case Boolean:
      s = s ? We : null;
      break;
    case Object:
    case Array:
      s = s == null ? s : JSON.stringify(s);
  }
  return s;
}, fromAttribute(s, e) {
  let t = s;
  switch (e) {
    case Boolean:
      t = s !== null;
      break;
    case Number:
      t = s === null ? null : Number(s);
      break;
    case Object:
    case Array:
      try {
        t = JSON.parse(s);
      } catch {
        t = null;
      }
  }
  return t;
} }, ue = (s, e) => !Ne(s, e), fe = { attribute: !0, type: String, converter: G, reflect: !1, useDefault: !1, hasChanged: ue };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), $.litPropertyMetadata ?? ($.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let T = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ?? (this.l = [])).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, t = fe) {
    if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
      const i = Symbol(), r = this.getPropertyDescriptor(e, i, t);
      r !== void 0 && De(this.prototype, e, r);
    }
  }
  static getPropertyDescriptor(e, t, i) {
    const { get: r, set: n } = He(this.prototype, e) ?? { get() {
      return this[t];
    }, set(a) {
      this[t] = a;
    } };
    return { get: r, set(a) {
      const l = r == null ? void 0 : r.call(this);
      n == null || n.call(this, a), this.requestUpdate(e, l, i);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? fe;
  }
  static _$Ei() {
    if (this.hasOwnProperty(U("elementProperties"))) return;
    const e = je(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(U("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(U("properties"))) {
      const t = this.properties, i = [...Be(t), ...Ve(t)];
      for (const r of i) this.createProperty(r, t[r]);
    }
    const e = this[Symbol.metadata];
    if (e !== null) {
      const t = litPropertyMetadata.get(e);
      if (t !== void 0) for (const [i, r] of t) this.elementProperties.set(i, r);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t, i] of this.elementProperties) {
      const r = this._$Eu(t, i);
      r !== void 0 && this._$Eh.set(r, t);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(e) {
    const t = [];
    if (Array.isArray(e)) {
      const i = new Set(e.flat(1 / 0).reverse());
      for (const r of i) t.unshift(_e(r));
    } else e !== void 0 && t.push(_e(e));
    return t;
  }
  static _$Eu(e, t) {
    const i = t.attribute;
    return i === !1 ? void 0 : typeof i == "string" ? i : typeof e == "string" ? e.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    var e;
    this._$ES = new Promise((t) => this.enableUpdating = t), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), (e = this.constructor.l) == null || e.forEach((t) => t(this));
  }
  addController(e) {
    var t;
    (this._$EO ?? (this._$EO = /* @__PURE__ */ new Set())).add(e), this.renderRoot !== void 0 && this.isConnected && ((t = e.hostConnected) == null || t.call(e));
  }
  removeController(e) {
    var t;
    (t = this._$EO) == null || t.delete(e);
  }
  _$E_() {
    const e = /* @__PURE__ */ new Map(), t = this.constructor.elementProperties;
    for (const i of t.keys()) this.hasOwnProperty(i) && (e.set(i, this[i]), delete this[i]);
    e.size > 0 && (this._$Ep = e);
  }
  createRenderRoot() {
    const e = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return Le(e, this.constructor.elementStyles), e;
  }
  connectedCallback() {
    var e;
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(!0), (e = this._$EO) == null || e.forEach((t) => {
      var i;
      return (i = t.hostConnected) == null ? void 0 : i.call(t);
    });
  }
  enableUpdating(e) {
  }
  disconnectedCallback() {
    var e;
    (e = this._$EO) == null || e.forEach((t) => {
      var i;
      return (i = t.hostDisconnected) == null ? void 0 : i.call(t);
    });
  }
  attributeChangedCallback(e, t, i) {
    this._$AK(e, i);
  }
  _$ET(e, t) {
    var n;
    const i = this.constructor.elementProperties.get(e), r = this.constructor._$Eu(e, i);
    if (r !== void 0 && i.reflect === !0) {
      const a = (((n = i.converter) == null ? void 0 : n.toAttribute) !== void 0 ? i.converter : G).toAttribute(t, i.type);
      this._$Em = e, a == null ? this.removeAttribute(r) : this.setAttribute(r, a), this._$Em = null;
    }
  }
  _$AK(e, t) {
    var n, a;
    const i = this.constructor, r = i._$Eh.get(e);
    if (r !== void 0 && this._$Em !== r) {
      const l = i.getPropertyOptions(r), o = typeof l.converter == "function" ? { fromAttribute: l.converter } : ((n = l.converter) == null ? void 0 : n.fromAttribute) !== void 0 ? l.converter : G;
      this._$Em = r;
      const c = o.fromAttribute(t, l.type);
      this[r] = c ?? ((a = this._$Ej) == null ? void 0 : a.get(r)) ?? c, this._$Em = null;
    }
  }
  requestUpdate(e, t, i, r = !1, n) {
    var a;
    if (e !== void 0) {
      const l = this.constructor;
      if (r === !1 && (n = this[e]), i ?? (i = l.getPropertyOptions(e)), !((i.hasChanged ?? ue)(n, t) || i.useDefault && i.reflect && n === ((a = this._$Ej) == null ? void 0 : a.get(e)) && !this.hasAttribute(l._$Eu(e, i)))) return;
      this.C(e, t, i);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, t, { useDefault: i, reflect: r, wrapped: n }, a) {
    i && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(e) && (this._$Ej.set(e, a ?? t ?? this[e]), n !== !0 || a !== void 0) || (this._$AL.has(e) || (this.hasUpdated || i || (t = void 0), this._$AL.set(e, t)), r === !0 && this._$Em !== e && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(e));
  }
  async _$EP() {
    this.isUpdatePending = !0;
    try {
      await this._$ES;
    } catch (t) {
      Promise.reject(t);
    }
    const e = this.scheduleUpdate();
    return e != null && await e, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    var i;
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this._$Ep) {
        for (const [n, a] of this._$Ep) this[n] = a;
        this._$Ep = void 0;
      }
      const r = this.constructor.elementProperties;
      if (r.size > 0) for (const [n, a] of r) {
        const { wrapped: l } = a, o = this[n];
        l !== !0 || this._$AL.has(n) || o === void 0 || this.C(n, void 0, a, o);
      }
    }
    let e = !1;
    const t = this._$AL;
    try {
      e = this.shouldUpdate(t), e ? (this.willUpdate(t), (i = this._$EO) == null || i.forEach((r) => {
        var n;
        return (n = r.hostUpdate) == null ? void 0 : n.call(r);
      }), this.update(t)) : this._$EM();
    } catch (r) {
      throw e = !1, this._$EM(), r;
    }
    e && this._$AE(t);
  }
  willUpdate(e) {
  }
  _$AE(e) {
    var t;
    (t = this._$EO) == null || t.forEach((i) => {
      var r;
      return (r = i.hostUpdated) == null ? void 0 : r.call(i);
    }), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(e)), this.updated(e);
  }
  _$EM() {
    this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = !1;
  }
  get updateComplete() {
    return this.getUpdateComplete();
  }
  getUpdateComplete() {
    return this._$ES;
  }
  shouldUpdate(e) {
    return !0;
  }
  update(e) {
    this._$Eq && (this._$Eq = this._$Eq.forEach((t) => this._$ET(t, this[t]))), this._$EM();
  }
  updated(e) {
  }
  firstUpdated(e) {
  }
};
T.elementStyles = [], T.shadowRootOptions = { mode: "open" }, T[U("elementProperties")] = /* @__PURE__ */ new Map(), T[U("finalized")] = /* @__PURE__ */ new Map(), ee == null || ee({ ReactiveElement: T }), ($.reactiveElementVersions ?? ($.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const L = globalThis, ge = (s) => s, F = L.trustedTypes, ye = F ? F.createPolicy("lit-html", { createHTML: (s) => s }) : void 0, Ae = "$lit$", x = `lit$${Math.random().toFixed(9).slice(2)}$`, Ee = "?" + x, Ge = `<${Ee}>`, E = document, N = () => E.createComment(""), D = (s) => s === null || typeof s != "object" && typeof s != "function", de = Array.isArray, Fe = (s) => de(s) || typeof (s == null ? void 0 : s[Symbol.iterator]) == "function", te = `[ 	
\f\r]`, z = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, ve = /-->/g, be = />/g, k = RegExp(`>|${te}(?:([^\\s"'>=/]+)(${te}*=${te}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), we = /'/g, xe = /"/g, Ie = /^(?:script|style|textarea|title)$/i, Ke = (s) => (e, ...t) => ({ _$litType$: s, strings: e, values: t }), h = Ke(1), I = Symbol.for("lit-noChange"), d = Symbol.for("lit-nothing"), $e = /* @__PURE__ */ new WeakMap(), P = E.createTreeWalker(E, 129);
function Te(s, e) {
  if (!de(s) || !s.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return ye !== void 0 ? ye.createHTML(e) : e;
}
const Je = (s, e) => {
  const t = s.length - 1, i = [];
  let r, n = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", a = z;
  for (let l = 0; l < t; l++) {
    const o = s[l];
    let c, u, p = -1, y = 0;
    for (; y < o.length && (a.lastIndex = y, u = a.exec(o), u !== null); ) y = a.lastIndex, a === z ? u[1] === "!--" ? a = ve : u[1] !== void 0 ? a = be : u[2] !== void 0 ? (Ie.test(u[2]) && (r = RegExp("</" + u[2], "g")), a = k) : u[3] !== void 0 && (a = k) : a === k ? u[0] === ">" ? (a = r ?? z, p = -1) : u[1] === void 0 ? p = -2 : (p = a.lastIndex - u[2].length, c = u[1], a = u[3] === void 0 ? k : u[3] === '"' ? xe : we) : a === xe || a === we ? a = k : a === ve || a === be ? a = z : (a = k, r = void 0);
    const g = a === k && s[l + 1].startsWith("/>") ? " " : "";
    n += a === z ? o + Ge : p >= 0 ? (i.push(c), o.slice(0, p) + Ae + o.slice(p) + x + g) : o + x + (p === -2 ? l : g);
  }
  return [Te(s, n + (s[t] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), i];
};
class H {
  constructor({ strings: e, _$litType$: t }, i) {
    let r;
    this.parts = [];
    let n = 0, a = 0;
    const l = e.length - 1, o = this.parts, [c, u] = Je(e, t);
    if (this.el = H.createElement(c, i), P.currentNode = this.el.content, t === 2 || t === 3) {
      const p = this.el.content.firstChild;
      p.replaceWith(...p.childNodes);
    }
    for (; (r = P.nextNode()) !== null && o.length < l; ) {
      if (r.nodeType === 1) {
        if (r.hasAttributes()) for (const p of r.getAttributeNames()) if (p.endsWith(Ae)) {
          const y = u[a++], g = r.getAttribute(p).split(x), v = /([.?@])?(.*)/.exec(y);
          o.push({ type: 1, index: n, name: v[2], strings: g, ctor: v[1] === "." ? Xe : v[1] === "?" ? Ye : v[1] === "@" ? et : Z }), r.removeAttribute(p);
        } else p.startsWith(x) && (o.push({ type: 6, index: n }), r.removeAttribute(p));
        if (Ie.test(r.tagName)) {
          const p = r.textContent.split(x), y = p.length - 1;
          if (y > 0) {
            r.textContent = F ? F.emptyScript : "";
            for (let g = 0; g < y; g++) r.append(p[g], N()), P.nextNode(), o.push({ type: 2, index: ++n });
            r.append(p[y], N());
          }
        }
      } else if (r.nodeType === 8) if (r.data === Ee) o.push({ type: 2, index: n });
      else {
        let p = -1;
        for (; (p = r.data.indexOf(x, p + 1)) !== -1; ) o.push({ type: 7, index: n }), p += x.length - 1;
      }
      n++;
    }
  }
  static createElement(e, t) {
    const i = E.createElement("template");
    return i.innerHTML = e, i;
  }
}
function M(s, e, t = s, i) {
  var a, l;
  if (e === I) return e;
  let r = i !== void 0 ? (a = t._$Co) == null ? void 0 : a[i] : t._$Cl;
  const n = D(e) ? void 0 : e._$litDirective$;
  return (r == null ? void 0 : r.constructor) !== n && ((l = r == null ? void 0 : r._$AO) == null || l.call(r, !1), n === void 0 ? r = void 0 : (r = new n(s), r._$AT(s, t, i)), i !== void 0 ? (t._$Co ?? (t._$Co = []))[i] = r : t._$Cl = r), r !== void 0 && (e = M(s, r._$AS(s, e.values), r, i)), e;
}
class Ze {
  constructor(e, t) {
    this._$AV = [], this._$AN = void 0, this._$AD = e, this._$AM = t;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(e) {
    const { el: { content: t }, parts: i } = this._$AD, r = ((e == null ? void 0 : e.creationScope) ?? E).importNode(t, !0);
    P.currentNode = r;
    let n = P.nextNode(), a = 0, l = 0, o = i[0];
    for (; o !== void 0; ) {
      if (a === o.index) {
        let c;
        o.type === 2 ? c = new B(n, n.nextSibling, this, e) : o.type === 1 ? c = new o.ctor(n, o.name, o.strings, this, e) : o.type === 6 && (c = new tt(n, this, e)), this._$AV.push(c), o = i[++l];
      }
      a !== (o == null ? void 0 : o.index) && (n = P.nextNode(), a++);
    }
    return P.currentNode = E, r;
  }
  p(e) {
    let t = 0;
    for (const i of this._$AV) i !== void 0 && (i.strings !== void 0 ? (i._$AI(e, i, t), t += i.strings.length - 2) : i._$AI(e[t])), t++;
  }
}
class B {
  get _$AU() {
    var e;
    return ((e = this._$AM) == null ? void 0 : e._$AU) ?? this._$Cv;
  }
  constructor(e, t, i, r) {
    this.type = 2, this._$AH = d, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = i, this.options = r, this._$Cv = (r == null ? void 0 : r.isConnected) ?? !0;
  }
  get parentNode() {
    let e = this._$AA.parentNode;
    const t = this._$AM;
    return t !== void 0 && (e == null ? void 0 : e.nodeType) === 11 && (e = t.parentNode), e;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(e, t = this) {
    e = M(this, e, t), D(e) ? e === d || e == null || e === "" ? (this._$AH !== d && this._$AR(), this._$AH = d) : e !== this._$AH && e !== I && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : Fe(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== d && D(this._$AH) ? this._$AA.nextSibling.data = e : this.T(E.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    var n;
    const { values: t, _$litType$: i } = e, r = typeof i == "number" ? this._$AC(e) : (i.el === void 0 && (i.el = H.createElement(Te(i.h, i.h[0]), this.options)), i);
    if (((n = this._$AH) == null ? void 0 : n._$AD) === r) this._$AH.p(t);
    else {
      const a = new Ze(r, this), l = a.u(this.options);
      a.p(t), this.T(l), this._$AH = a;
    }
  }
  _$AC(e) {
    let t = $e.get(e.strings);
    return t === void 0 && $e.set(e.strings, t = new H(e)), t;
  }
  k(e) {
    de(this._$AH) || (this._$AH = [], this._$AR());
    const t = this._$AH;
    let i, r = 0;
    for (const n of e) r === t.length ? t.push(i = new B(this.O(N()), this.O(N()), this, this.options)) : i = t[r], i._$AI(n), r++;
    r < t.length && (this._$AR(i && i._$AB.nextSibling, r), t.length = r);
  }
  _$AR(e = this._$AA.nextSibling, t) {
    var i;
    for ((i = this._$AP) == null ? void 0 : i.call(this, !1, !0, t); e !== this._$AB; ) {
      const r = ge(e).nextSibling;
      ge(e).remove(), e = r;
    }
  }
  setConnected(e) {
    var t;
    this._$AM === void 0 && (this._$Cv = e, (t = this._$AP) == null || t.call(this, e));
  }
}
class Z {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, t, i, r, n) {
    this.type = 1, this._$AH = d, this._$AN = void 0, this.element = e, this.name = t, this._$AM = r, this.options = n, i.length > 2 || i[0] !== "" || i[1] !== "" ? (this._$AH = Array(i.length - 1).fill(new String()), this.strings = i) : this._$AH = d;
  }
  _$AI(e, t = this, i, r) {
    const n = this.strings;
    let a = !1;
    if (n === void 0) e = M(this, e, t, 0), a = !D(e) || e !== this._$AH && e !== I, a && (this._$AH = e);
    else {
      const l = e;
      let o, c;
      for (e = n[0], o = 0; o < n.length - 1; o++) c = M(this, l[i + o], t, o), c === I && (c = this._$AH[o]), a || (a = !D(c) || c !== this._$AH[o]), c === d ? e = d : e !== d && (e += (c ?? "") + n[o + 1]), this._$AH[o] = c;
    }
    a && !r && this.j(e);
  }
  j(e) {
    e === d ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class Xe extends Z {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === d ? void 0 : e;
  }
}
class Ye extends Z {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== d);
  }
}
class et extends Z {
  constructor(e, t, i, r, n) {
    super(e, t, i, r, n), this.type = 5;
  }
  _$AI(e, t = this) {
    if ((e = M(this, e, t, 0) ?? d) === I) return;
    const i = this._$AH, r = e === d && i !== d || e.capture !== i.capture || e.once !== i.once || e.passive !== i.passive, n = e !== d && (i === d || r);
    r && this.element.removeEventListener(this.name, this, i), n && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    var t;
    typeof this._$AH == "function" ? this._$AH.call(((t = this.options) == null ? void 0 : t.host) ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class tt {
  constructor(e, t, i) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = i;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    M(this, e);
  }
}
const se = L.litHtmlPolyfillSupport;
se == null || se(H, B), (L.litHtmlVersions ?? (L.litHtmlVersions = [])).push("3.3.3");
const st = (s, e, t) => {
  const i = (t == null ? void 0 : t.renderBefore) ?? e;
  let r = i._$litPart$;
  if (r === void 0) {
    const n = (t == null ? void 0 : t.renderBefore) ?? null;
    i._$litPart$ = r = new B(e.insertBefore(N(), n), n, void 0, t ?? {});
  }
  return r._$AI(s), r;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const S = globalThis;
let C = class extends T {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    var t;
    const e = super.createRenderRoot();
    return (t = this.renderOptions).renderBefore ?? (t.renderBefore = e.firstChild), e;
  }
  update(e) {
    const t = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = st(t, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    var e;
    super.connectedCallback(), (e = this._$Do) == null || e.setConnected(!0);
  }
  disconnectedCallback() {
    var e;
    super.disconnectedCallback(), (e = this._$Do) == null || e.setConnected(!1);
  }
  render() {
    return I;
  }
};
var Pe;
C._$litElement$ = !0, C.finalized = !0, (Pe = S.litElementHydrateSupport) == null || Pe.call(S, { LitElement: C });
const ie = S.litElementPolyfillSupport;
ie == null || ie({ LitElement: C });
(S.litElementVersions ?? (S.litElementVersions = [])).push("4.2.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Ce = (s) => (e, t) => {
  t !== void 0 ? t.addInitializer(() => {
    customElements.define(s, e);
  }) : customElements.define(s, e);
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const it = { attribute: !0, type: String, converter: G, reflect: !1, hasChanged: ue }, rt = (s = it, e, t) => {
  const { kind: i, metadata: r } = t;
  let n = globalThis.litPropertyMetadata.get(r);
  if (n === void 0 && globalThis.litPropertyMetadata.set(r, n = /* @__PURE__ */ new Map()), i === "setter" && ((s = Object.create(s)).wrapped = !0), n.set(t.name, s), i === "accessor") {
    const { name: a } = t;
    return { set(l) {
      const o = e.get.call(this);
      e.set.call(this, l), this.requestUpdate(a, o, s, !0, l);
    }, init(l) {
      return l !== void 0 && this.C(a, void 0, s, l), l;
    } };
  }
  if (i === "setter") {
    const { name: a } = t;
    return function(l) {
      const o = this[a];
      e.call(this, l), this.requestUpdate(a, o, s, !0, l);
    };
  }
  throw Error("Unsupported decorator location: " + i);
};
function X(s) {
  return (e, t) => typeof t == "object" ? rt(s, e, t) : ((i, r, n) => {
    const a = r.hasOwnProperty(n);
    return r.constructor.createProperty(n, i), a ? Object.getOwnPropertyDescriptor(r, n) : void 0;
  })(s, e, t);
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function m(s) {
  return X({ ...s, state: !0, attribute: !1 });
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const nt = { CHILD: 2 }, at = (s) => (...e) => ({ _$litDirective$: s, values: e });
class ot {
  constructor(e) {
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AT(e, t, i) {
    this._$Ct = e, this._$AM = t, this._$Ci = i;
  }
  _$AS(e, t) {
    return this.update(e, t);
  }
  update(e, t) {
    return this.render(...t);
  }
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
class oe extends ot {
  constructor(e) {
    if (super(e), this.it = d, e.type !== nt.CHILD) throw Error(this.constructor.directiveName + "() can only be used in child bindings");
  }
  render(e) {
    if (e === d || e == null) return this._t = void 0, this.it = e;
    if (e === I) return e;
    if (typeof e != "string") throw Error(this.constructor.directiveName + "() called with a non-string value");
    if (e === this.it) return this._t;
    this.it = e;
    const t = [e];
    return t.raw = t, this._t = { _$litType$: this.constructor.resultType, strings: t, values: [] };
  }
}
oe.directiveName = "unsafeHTML", oe.resultType = 1;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
class le extends oe {
}
le.directiveName = "unsafeSVG", le.resultType = 2;
const lt = at(le), ct = Ue`
  :host {
    display: block;
    --accent: var(--primary-color, #03a9f4);
    --text: var(--primary-text-color, #212121);
    --text-sec: var(--secondary-text-color, #727272);
    --bg: var(--card-background-color, #fff);
    --divider: var(--divider-color, rgba(0, 0, 0, 0.12));
    --hover: var(--secondary-background-color, rgba(0, 0, 0, 0.04));
  }

  ha-card {
    display: flex;
    flex-direction: column;
    overflow: hidden;
    /* Höhe konfigurierbar (A2), Default 500 px. */
    height: var(--mass-card-height, 500px);
    position: relative;
  }

  .msg {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
    color: var(--text-sec);
    font-size: 14px;
  }
  .msg.error {
    color: var(--error-color, #f44336);
  }

  /* Reconnect-Banner (B3): Inhalt bleibt sichtbar, leicht gedimmt */
  .reconnect-bar {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    padding: 4px 8px;
    font-size: 12px;
    color: #fff;
    background: var(--warning-color, #ff9800);
    flex-shrink: 0;
  }
  .reconnect-bar ha-icon {
    --mdc-icon-size: 16px;
  }
  ha-card.reconnecting .tab-content {
    opacity: 0.6;
    transition: opacity 0.2s;
  }

  /* ── Header ── */
  .header {
    display: flex;
    align-items: center;
    padding: 0 12px 0 6px;
    gap: 8px;
    border-bottom: 1px solid var(--divider);
    min-height: 42px;
    position: relative;
  }

  .player-area {
    flex: 1;
    min-width: 0;
    position: relative;
  }

  .player-btn {
    background: none;
    border: none;
    padding: 6px 8px;
    border-radius: 6px;
    cursor: default;
    display: flex;
    align-items: center;
    gap: 2px;
    max-width: 100%;
  }
  .player-btn.clickable {
    cursor: pointer;
  }
  .player-btn.clickable:hover {
    background: var(--hover);
  }

  .player-name {
    font-size: 13px;
    color: var(--text-sec);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .chevron-icon {
    --mdc-icon-size: 16px;
    color: var(--text-sec);
  }

  .player-menu {
    position: absolute;
    top: calc(100% + 2px);
    left: 0;
    background: var(--bg);
    border: 1px solid var(--divider);
    border-radius: 8px;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.18);
    z-index: 100;
    min-width: 180px;
    overflow: hidden;
  }
  .player-menu-item {
    padding: 10px 16px;
    font-size: 13px;
    cursor: pointer;
    color: var(--text);
  }
  .player-menu-item:hover {
    background: var(--hover);
  }
  .player-menu-item.active {
    color: var(--accent);
    font-weight: 600;
  }

  .vol-area {
    display: flex;
    align-items: center;
    gap: 4px;
    flex-shrink: 0;
  }
  .vol-icon {
    --mdc-icon-size: 18px;
    color: var(--text-sec);
  }
  .vol-area input[type="range"] {
    width: 80px;
    accent-color: var(--accent);
    cursor: pointer;
  }

  /* ── Tab content ── */
  .tab-content {
    flex: 1;
    overflow: hidden;
  }

  /* ── Playing view ── */
  .playing-view {
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 12px 16px;
    gap: 10px;
    box-sizing: border-box;
  }

  .cover-wrap {
    flex-shrink: 0;
  }
  .cover {
    width: 190px;
    height: 190px;
    border-radius: 8px;
    object-fit: cover;
    box-shadow: 0 6px 24px rgba(0, 0, 0, 0.3);
    display: block;
  }
  .cover-placeholder {
    width: 190px;
    height: 190px;
    border-radius: 8px;
    background: var(--hover);
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .cover-placeholder ha-icon {
    --mdc-icon-size: 80px;
    color: var(--text-sec);
  }

  .track-info {
    width: 100%;
    max-width: 300px;
    text-align: center;
  }
  .track-title {
    font-size: 15px;
    font-weight: 600;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: var(--text);
  }

  .progress-wrap {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    max-width: 300px;
  }
  .time {
    font-size: 11px;
    color: var(--text-sec);
    flex-shrink: 0;
    min-width: 30px;
  }
  .time-r {
    text-align: right;
  }
  .progress-bar {
    flex: 1;
    height: 4px;
    border-radius: 2px;
    background: var(--divider);
    cursor: pointer;
    overflow: visible;
    position: relative;
  }
  .progress-bar:hover {
    height: 6px;
    margin-block: -1px;
  }
  .progress-fill {
    height: 100%;
    background: var(--accent);
    border-radius: 2px;
    transition: width 0.5s linear;
  }

  /* Transport — flat icon buttons like LMS Material np-std-button */
  .transport {
    display: flex;
    align-items: center;
    gap: 4px;
  }
  .icon-btn {
    background: none;
    border: none;
    cursor: pointer;
    padding: 6px;
    border-radius: 50%;
    color: var(--text);
    display: flex;
    align-items: center;
    justify-content: center;
    transition: background 0.15s;
  }
  .icon-btn:hover {
    background: var(--hover);
  }

  .skip-btn ha-icon {
    --mdc-icon-size: 36px;
  }
  .play-btn ha-icon {
    --mdc-icon-size: 52px;
  }
  .side-btn ha-icon {
    --mdc-icon-size: 22px;
  }

  .side-btn {
    margin: 0 4px;
  }
  .side-btn.active {
    color: var(--accent);
  }
  .side-btn.dimmed {
    opacity: 0.4;
  }

  /* ── Queue view ── */
  .queue-view {
    height: 100%;
    overflow-y: auto;
    padding: 2px 0;
  }
  .q-item {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 7px 14px;
    cursor: pointer;
    font-size: 13px;
    color: var(--text);
  }
  .q-item:hover {
    background: var(--hover);
  }
  .q-item.current {
    background: color-mix(in srgb, var(--accent) 10%, transparent);
    font-weight: 600;
  }
  .q-item.past {
    opacity: 0.38;
  }
  .q-num {
    width: 24px;
    text-align: right;
    font-size: 11px;
    color: var(--text-sec);
    flex-shrink: 0;
  }
  .q-play-icn {
    --mdc-icon-size: 14px;
    color: var(--accent);
    flex-shrink: 0;
    width: 24px;
  }
  .q-name {
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .q-dur {
    font-size: 11px;
    color: var(--text-sec);
    flex-shrink: 0;
  }

  /* ── Browse ── */
  .browse-view {
    height: 100%;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  .browse-header {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 4px 8px;
    border-bottom: 1px solid var(--divider);
    min-height: 40px;
    flex-shrink: 0;
  }
  .back-btn ha-icon {
    --mdc-icon-size: 20px;
  }
  .browse-title {
    font-size: 13px;
    font-weight: 500;
    color: var(--text-sec);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .browse-list {
    flex: 1;
    overflow-y: auto;
  }
  .browse-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 7px 14px;
    cursor: pointer;
    font-size: 13px;
    color: var(--text);
  }
  .browse-item:hover {
    background: var(--hover);
  }
  .browse-item-art {
    width: 40px;
    height: 40px;
    border-radius: 4px;
    background: var(--hover);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    overflow: hidden;
  }
  .browse-item-art img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .browse-item-art ha-icon {
    --mdc-icon-size: 22px;
    color: var(--text-sec);
  }
  .browse-item-info {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 1px;
  }
  .browse-item-name {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .browse-item-sub {
    font-size: 11px;
    color: var(--text-sec);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .browse-chevron {
    --mdc-icon-size: 18px;
    color: var(--text-sec);
    flex-shrink: 0;
  }

  /* ── Hover-Aktions-Buttons (LMS-Material-Style) ── */
  .browse-item-actions {
    display: flex;
    align-items: center;
    gap: 0;
    flex-shrink: 0;
    opacity: 0;
    transition: opacity 0.12s;
  }
  .browse-item:hover .browse-item-actions {
    opacity: 1;
  }
  .bact {
    background: none;
    border: none;
    cursor: pointer;
    padding: 5px;
    border-radius: 50%;
    color: var(--text-sec);
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .bact:hover:not(:disabled) {
    color: var(--text);
    background: rgba(0, 0, 0, 0.06);
  }
  .bact:disabled {
    opacity: 0.4;
    cursor: default;
  }
  .bact ha-icon {
    --mdc-icon-size: 20px;
  }
  /* F4: Container-Aktionen im Browse-Header — größere Trefferfläche (WCAG 2.5.8), Icon unverändert. */
  .browse-header .bact {
    min-width: 40px;
    min-height: 40px;
  }
  .browse-header-divider {
    width: 1px;
    align-self: stretch;
    margin: 6px 4px;
    background: var(--divider);
  }
  .search-icon {
    --mdc-icon-size: 20px;
    color: var(--text-sec);
    flex-shrink: 0;
  }
  .search-input {
    flex: 1;
    min-width: 0;
    border: none;
    outline: none;
    background: transparent;
    color: var(--text);
    font-size: 14px;
    padding: 4px 2px;
  }
  .search-input::placeholder {
    color: var(--text-sec);
  }

  /* ── Toast ── */
  .toast {
    position: absolute;
    bottom: 60px;
    left: 50%;
    transform: translateX(-50%);
    background: rgba(0, 0, 0, 0.82);
    color: #fff;
    font-size: 13px;
    padding: 8px 18px;
    border-radius: 20px;
    white-space: nowrap;
    z-index: 60;
    pointer-events: none;
    animation: toast-in 0.15s ease;
  }
  @keyframes toast-in {
    from {
      opacity: 0;
      transform: translateX(-50%) translateY(6px);
    }
    to {
      opacity: 1;
      transform: translateX(-50%) translateY(0);
    }
  }

  /* ── Tab bar — LMS Material style ── */
  .tab-bar {
    display: flex;
    border-top: 1px solid var(--divider);
    background: var(--bg);
    flex-shrink: 0;
  }
  .tab-btn {
    flex: 1;
    background: none;
    border: none;
    cursor: pointer;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 6px 4px 8px;
    gap: 2px;
    position: relative;
    color: var(--text-sec);
    transition: color 0.15s;
    overflow: hidden;
  }
  .tab-btn.active-nav {
    color: var(--accent);
  }
  .tab-btn.inactive-nav {
    opacity: 0.5;
  }
  .tab-btn.inactive-nav:hover {
    opacity: 0.8;
    color: var(--text);
  }
  .tab-btn ha-icon {
    --mdc-icon-size: 22px;
  }
  .tab-btn span {
    font-size: 10px;
    font-weight: 500;
    letter-spacing: 0.3px;
    text-transform: uppercase;
  }

  /* Pill indicator above active tab (LMS-Material style) */
  .pill {
    position: absolute;
    top: 0;
    left: 28%;
    right: 28%;
    height: 3px;
    border-radius: 0 0 3px 3px;
    background: var(--accent);
  }

  /* ── Header: dimmed name + sync icon ── */
  .player-name.dimmed {
    opacity: 0.45;
  }
  .link-icon {
    --mdc-icon-size: 16px;
    color: var(--accent);
    margin-left: 2px;
    cursor: pointer;
  }

  /* ── Player menu: rich rows ── */
  .pm-subheader {
    padding: 8px 16px 2px;
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.4px;
    text-transform: uppercase;
    color: var(--text-sec);
  }
  .player-menu-item {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .pm-badge {
    width: 16px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
  }
  .pm-badge ha-icon {
    --mdc-icon-size: 14px;
    color: var(--accent);
  }
  .pm-name {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .pm-name.dimmed {
    opacity: 0.45;
  }
  .pm-power {
    background: none;
    border: none;
    cursor: pointer;
    padding: 4px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .pm-power ha-icon {
    --mdc-icon-size: 18px;
  }
  .pm-power.on {
    color: var(--accent);
  }
  .pm-power.off {
    color: var(--text-sec);
    opacity: 0.5;
  }
  .pm-power:hover {
    background: var(--hover);
  }
  .pm-divider {
    height: 1px;
    background: var(--divider);
    margin: 4px 0;
  }
  .pm-action {
    color: var(--accent);
  }
  .pm-action-icon {
    --mdc-icon-size: 18px;
    color: var(--accent);
    flex-shrink: 0;
  }
  .pm-action-icon.dimmed {
    opacity: 0.5;
  }

  /* ── Track artist line ── */
  .track-artist {
    font-size: 12px;
    color: var(--text-sec);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    margin-top: 2px;
  }

  /* ── Queue: remove button + drag ── */
  .q-item {
    position: relative;
  }
  .q-item[draggable="true"] {
    cursor: grab;
  }
  .q-item.drag-over {
    box-shadow: inset 0 2px 0 var(--accent);
  }
  .q-remove {
    background: none;
    border: none;
    cursor: pointer;
    padding: 3px;
    border-radius: 50%;
    color: var(--text-sec);
    display: flex;
    align-items: center;
    flex-shrink: 0;
    opacity: 0;
    transition: opacity 0.12s;
  }
  .q-item:hover .q-remove {
    opacity: 1;
  }
  .q-remove:hover {
    color: var(--error-color, #f44336);
    background: var(--hover);
  }
  .q-remove ha-icon {
    --mdc-icon-size: 16px;
  }

  /* ── Dialog (Gruppieren) ── */
  .dialog-backdrop {
    position: absolute;
    inset: 0;
    background: rgba(0, 0, 0, 0.4);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 200;
    padding: 16px;
  }
  .dialog {
    background: var(--bg);
    border-radius: 12px;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
    width: 100%;
    max-width: 340px;
    display: flex;
    flex-direction: column;
    max-height: 100%;
    overflow: hidden;
  }
  .dialog-title {
    padding: 16px 16px 8px;
    font-size: 15px;
    font-weight: 600;
    color: var(--text);
  }
  .dialog-body {
    overflow-y: auto;
    padding: 4px 0;
  }
  .grp-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 16px;
    cursor: pointer;
    color: var(--text);
    font-size: 14px;
  }
  .grp-item:hover {
    background: var(--hover);
  }
  .grp-check {
    --mdc-icon-size: 22px;
    color: var(--text-sec);
    flex-shrink: 0;
  }
  .grp-check.checked {
    color: var(--accent);
  }
  .grp-name {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .dialog-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 12px 12px;
  }
  .grp-count {
    font-size: 12px;
    color: var(--text-sec);
  }
  .dialog-actions .spacer {
    flex: 1;
  }
  .dialog-btn {
    background: none;
    border: none;
    cursor: pointer;
    padding: 8px 14px;
    border-radius: 6px;
    font-size: 13px;
    font-weight: 600;
    color: var(--text-sec);
    text-transform: uppercase;
    letter-spacing: 0.3px;
  }
  .dialog-btn:hover {
    background: var(--hover);
  }
  .dialog-btn.primary {
    color: var(--accent);
  }

  /* ── Inline-SVG-Logos (Provider/Player), monochrom in Textfarbe ── */
  .vis-svg {
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  .vis-svg svg {
    width: 100%;
    height: 100%;
  }
  /* CSS-fill schlägt SVG-Präsentationsattribut → monochrome Tönung.
       Alle Shape-Elemente abdecken (nicht nur <path>), sonst bleiben Logos blass. */
  .vis-svg svg,
  .vis-svg svg path,
  .vis-svg svg circle,
  .vis-svg svg rect,
  .vis-svg svg polygon,
  .vis-svg svg ellipse,
  .vis-svg svg g {
    fill: currentColor;
  }

  /* Player-Typ-Icon vor dem Namen (#1) */
  .pm-type {
    flex-shrink: 0;
    width: 20px;
    height: 20px;
    color: var(--text);
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  ha-icon.pm-type {
    --mdc-icon-size: 18px;
  }
  img.pm-type {
    width: 18px;
    height: 18px;
    object-fit: contain;
    border-radius: 3px;
  }
  .pm-type.vis-svg svg {
    width: 18px;
    height: 18px;
  }

  .hdr-type {
    flex-shrink: 0;
    width: 18px;
    height: 18px;
    color: var(--text);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    margin-right: 3px;
  }
  ha-icon.hdr-type {
    --mdc-icon-size: 16px;
  }
  img.hdr-type {
    width: 16px;
    height: 16px;
    object-fit: contain;
  }
  .hdr-type.vis-svg svg {
    width: 16px;
    height: 16px;
  }

  /* Browse-Listen-Art (Provider-Logo / Cover / mdi) */
  img.browse-art-vis {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  ha-icon.browse-art-vis {
    --mdc-icon-size: 22px;
    color: var(--text-sec);
  }
  .browse-art-vis.vis-svg {
    width: 62%;
    height: 62%;
    color: var(--text);
  }

  /* ── Browse-Header: Layout-Toggle ── */
  .browse-spacer {
    flex: 1;
  }
  .layout-btn ha-icon {
    --mdc-icon-size: 20px;
  }

  /* ── Browse-Grid (#2) ── */
  .browse-grid {
    flex: 1;
    overflow-y: auto;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(96px, 1fr));
    gap: 12px;
    padding: 12px;
    align-content: start;
  }
  .grid-tile {
    cursor: pointer;
    min-width: 0;
  }
  .grid-art {
    position: relative;
    width: 100%;
    aspect-ratio: 1 / 1;
    border-radius: 8px;
    overflow: hidden;
    background: var(--hover);
    display: flex;
    align-items: center;
    justify-content: center;
  }
  img.grid-art-vis {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  ha-icon.grid-art-vis {
    --mdc-icon-size: 40px;
    color: var(--text-sec);
  }
  .grid-art-vis.vis-svg {
    width: 56%;
    height: 56%;
    color: var(--text);
  }
  .grid-name {
    margin-top: 6px;
    font-size: 12px;
    color: var(--text);
    text-align: center;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .grid-sub {
    font-size: 10px;
    color: var(--text-sec);
    text-align: center;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .grid-actions {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 2px;
    background: rgba(0, 0, 0, 0.45);
    opacity: 0;
    transition: opacity 0.12s;
  }
  .grid-tile:hover .grid-actions {
    opacity: 1;
  }
  .grid-actions .bact {
    color: #fff;
  }
  .grid-actions .bact:hover {
    background: rgba(255, 255, 255, 0.18);
  }
`, re = 1e4, ht = 1e3, ut = 3e4;
class Me {
  constructor(e, t) {
    this.ws = null, this.msgCounter = 0, this.pending = /* @__PURE__ */ new Map(), this.eventHandlers = [], this.connectPromise = null, this.connectResolve = null, this.connectReject = null, this.reconnectTimer = null, this.reconnectAttempts = 0, this.serverInfo = null, this.connected = !1, this.authFailed = !1, this.lastError = null, this.url = e, this.token = t;
  }
  connect() {
    return this.connectPromise ? this.connectPromise : (this.connectPromise = new Promise((e, t) => {
      this.connectResolve = e, this.connectReject = t, this._openSocket();
    }), this.connectPromise);
  }
  disconnect() {
    var e;
    this.reconnectTimer && clearTimeout(this.reconnectTimer), this.reconnectTimer = null, this._rejectAllPending("Verbindung getrennt"), (e = this.ws) == null || e.close(), this.ws = null, this.connected = !1, this.connectPromise = null;
  }
  /** Alle offenen Commands abräumen (z.B. bei Disconnect) — keine ewig hängenden Promises. */
  _rejectAllPending(e) {
    for (const [, t] of this.pending)
      t.timer && clearTimeout(t.timer), t.reject(new Error(e));
    this.pending.clear();
  }
  onEvent(e) {
    return this.eventHandlers.push(e), () => {
      this.eventHandlers = this.eventHandlers.filter((t) => t !== e);
    };
  }
  async sendCommand(e, t) {
    const i = String(++this.msgCounter), r = { message_id: i, command: e, args: t };
    return new Promise((n, a) => {
      if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
        a(new Error("Nicht mit Music Assistant verbunden"));
        return;
      }
      const l = setTimeout(() => {
        this.pending.delete(i) && a(new Error(`Timeout: '${e}' ohne Antwort (${re / 1e3}s)`));
      }, re);
      this.pending.set(i, { resolve: n, reject: a, timer: l });
      try {
        this.ws.send(JSON.stringify(r));
      } catch (o) {
        clearTimeout(l), this.pending.delete(i), a(o);
      }
    });
  }
  // Convenience API wrappers
  getPlayers() {
    return this.sendCommand("players/all");
  }
  getQueues() {
    return this.sendCommand("player_queues/all");
  }
  getQueue(e) {
    return this.sendCommand("player_queues/get", { queue_id: e });
  }
  getQueueItems(e, t = 500, i = 0) {
    return this.sendCommand("player_queues/items", { queue_id: e, limit: t, offset: i });
  }
  playPause(e) {
    return this.sendCommand("player_queues/play_pause", { queue_id: e });
  }
  next(e) {
    return this.sendCommand("player_queues/next", { queue_id: e });
  }
  previous(e) {
    return this.sendCommand("player_queues/previous", { queue_id: e });
  }
  stop(e) {
    return this.sendCommand("player_queues/stop", { queue_id: e });
  }
  setVolume(e, t) {
    return this.sendCommand("players/cmd/volume_set", { player_id: e, volume_level: t });
  }
  seek(e, t) {
    return this.sendCommand("player_queues/seek", { queue_id: e, position: t });
  }
  browse(e) {
    return this.sendCommand("music/browse", e ? { path: e } : {});
  }
  getProviderManifests() {
    return this.sendCommand("providers/manifests");
  }
  playMedia(e, t, i = "play") {
    return this.sendCommand("player_queues/play_media", { queue_id: e, media: t, option: i });
  }
  // --- Player power & grouping ---
  setPower(e, t) {
    return this.sendCommand("players/cmd/power", { player_id: e, powered: t });
  }
  setVolumeMuted(e, t) {
    return this.sendCommand("players/cmd/volume_mute", { player_id: e, muted: t });
  }
  /**
   * Player zu einem Ziel-Player (Sync-Leader/Gruppe) hinzufügen/entfernen.
   * Ein einziger Delta-Befehl statt n Einzelbefehle (siehe set_members in MA).
   */
  setMembers(e, t, i) {
    return this.sendCommand("players/cmd/set_members", {
      target_player: e,
      player_ids_to_add: t,
      player_ids_to_remove: i
    });
  }
  ungroup(e) {
    return this.sendCommand("players/cmd/ungroup", { player_id: e });
  }
  // --- Queue editing ---
  /** pos_shift: >0 = nach unten, <0 = nach oben, 0 = an den Anfang (als Nächstes). */
  moveQueueItem(e, t, i) {
    return this.sendCommand("player_queues/move_item", { queue_id: e, queue_item_id: t, pos_shift: i });
  }
  deleteQueueItem(e, t) {
    return this.sendCommand("player_queues/delete_item", {
      queue_id: e,
      item_id_or_index: t
    });
  }
  // Internal
  _openSocket() {
    const e = new WebSocket(this.url);
    this.ws = e, e.onopen = () => {
    }, e.onmessage = (t) => {
      const i = JSON.parse(t.data);
      this._handleMessage(i);
    }, e.onerror = () => {
      var t;
      this.lastError || (this.lastError = "WebSocket-Fehler"), (t = this.connectReject) == null || t.call(this, new Error("WebSocket error"));
    }, e.onclose = () => {
      var t;
      this.connected = !1, this._rejectAllPending("Verbindung unterbrochen"), (t = this.onStateChange) == null || t.call(this), this._scheduleReconnect();
    };
  }
  async _handleMessage(e) {
    var i, r;
    const t = e;
    if ("server_version" in t) {
      this.serverInfo = t, this.token ? await this._authenticate(this.token) : (this.reconnectAttempts = 0, this.lastError = null, this.connected = !0, (i = this.onStateChange) == null || i.call(this), (r = this.connectResolve) == null || r.call(this, this.serverInfo), this.connectResolve = null);
      return;
    }
    if ("result" in t || "error_code" in t) {
      const n = t.message_id, a = this.pending.get(n);
      if (!a) return;
      if ("error_code" in t) {
        a.timer && clearTimeout(a.timer), this.pending.delete(n), a.reject(new Error(String(t.details)));
        return;
      }
      const l = t.partial === !0, o = t.result;
      if (l && Array.isArray(o)) {
        (a.accumulated ?? (a.accumulated = [])).push(...o), a.timer && (clearTimeout(a.timer), a.timer = void 0);
        return;
      }
      a.timer && clearTimeout(a.timer), this.pending.delete(n), a.resolve(
        a.accumulated && Array.isArray(o) ? [...a.accumulated, ...o] : o
      );
      return;
    }
    if ("event" in t) {
      const n = t;
      for (const a of this.eventHandlers) a(n);
    }
  }
  async _authenticate(e) {
    const t = String(++this.msgCounter), i = {
      message_id: t,
      command: "auth",
      args: { token: e }
    }, r = setTimeout(() => {
      var n;
      this.pending.delete(t) && (this.lastError = "Authentifizierung: Timeout", (n = this.connectReject) == null || n.call(this, new Error(this.lastError)));
    }, re);
    return new Promise((n, a) => {
      this.pending.set(t, {
        timer: r,
        resolve: () => {
          var l, o;
          r && clearTimeout(r), this.reconnectAttempts = 0, this.authFailed = !1, this.lastError = null, this.connected = !0, (l = this.onStateChange) == null || l.call(this), (o = this.connectResolve) == null || o.call(this, this.serverInfo), this.connectResolve = null, n();
        },
        reject: (l) => {
          var o;
          r && clearTimeout(r), this.authFailed = !0, this.lastError = `Token ungültig/abgelehnt: ${l instanceof Error ? l.message : l}`, (o = this.connectReject) == null || o.call(this, new Error(this.lastError)), a(l);
        }
      }), this.ws.send(JSON.stringify(i));
    });
  }
  _scheduleReconnect() {
    if (this.reconnectTimer || this.authFailed) return;
    const e = Math.min(ut, ht * 2 ** this.reconnectAttempts) + Math.random() * 500;
    this.reconnectAttempts++, this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null, this.connectPromise = null, this.connect();
    }, e);
  }
}
class dt {
  constructor(e, t) {
    this.handlers = [], this.client = new Me(e, t), this.client.onStateChange = () => {
      var i;
      return (i = this.onStateChange) == null ? void 0 : i.call(this);
    }, this.unsubInner = this.client.onEvent((i) => this._translate(i));
  }
  get connected() {
    return this.client.connected;
  }
  get authFailed() {
    return this.client.authFailed;
  }
  get lastError() {
    return this.client.lastError;
  }
  async connect() {
    await this.client.connect();
  }
  disconnect() {
    var e;
    (e = this.unsubInner) == null || e.call(this), this.unsubInner = void 0, this.handlers = [], this.client.disconnect();
  }
  onEvent(e) {
    return this.handlers.push(e), () => {
      this.handlers = this.handlers.filter((t) => t !== e);
    };
  }
  _emit(e) {
    for (const t of this.handlers) t(e);
  }
  /** MA-WS-Event → normalisiertes BackendEvent (object_id = queue_id = player_id bei MA). */
  _translate(e) {
    switch (e.event) {
      case "queue_updated":
      case "queue_added":
        this._emit({ kind: "queues" });
        break;
      case "queue_items_updated":
        e.object_id && this._emit({ kind: "queue-items", playerId: e.object_id });
        break;
      case "queue_time_updated":
        if (e.object_id) {
          const t = e.data;
          this._emit({ kind: "elapsed", playerId: e.object_id, elapsed: t.elapsed_time });
        }
        break;
      case "player_updated":
      case "player_added":
      case "player_removed":
        this._emit({ kind: "players" });
        break;
    }
  }
  // --- Daten ---
  async getPlayers() {
    return (await this.client.getPlayers()).map(
      (t) => t.supported_features.includes("queue") ? t : { ...t, supported_features: [...t.supported_features, "queue"] }
    );
  }
  getQueues() {
    return this.client.getQueues();
  }
  getQueueItems(e) {
    return this.client.getQueueItems(e);
  }
  getProviderManifests() {
    return this.client.getProviderManifests();
  }
  browse(e) {
    return this.client.browse(e);
  }
  // --- Transport / Wiedergabe ---
  playPause(e) {
    return this.client.playPause(e);
  }
  next(e) {
    return this.client.next(e);
  }
  previous(e) {
    return this.client.previous(e);
  }
  seek(e, t) {
    return this.client.seek(e, t);
  }
  setShuffle(e, t) {
    return this.client.sendCommand("player_queues/shuffle", {
      queue_id: e,
      shuffle_enabled: t
    });
  }
  setRepeat(e, t) {
    return this.client.sendCommand("player_queues/repeat", {
      queue_id: e,
      repeat_mode: t
    });
  }
  playIndex(e, t) {
    return this.client.sendCommand("player_queues/play_index", {
      queue_id: e,
      index: t
    });
  }
  playMedia(e, t, i) {
    return this.client.playMedia(e, t, i);
  }
  // --- Queue-Editing ---
  moveQueueItem(e, t, i) {
    return this.client.moveQueueItem(e, t, i);
  }
  deleteQueueItem(e, t) {
    return this.client.deleteQueueItem(e, t);
  }
  // --- Player ---
  setVolume(e, t) {
    return this.client.setVolume(e, t);
  }
  setMuted(e, t) {
    return this.client.setVolumeMuted(e, t);
  }
  setPower(e, t) {
    return this.client.setPower(e, t);
  }
  setMembers(e, t, i) {
    return this.client.setMembers(e, t, i);
  }
  ungroup(e) {
    return this.client.ungroup(e);
  }
}
const q = "lms-ha:", A = (s) => `${q}${s}`, b = (s) => s.startsWith(q) ? s.slice(q.length) : s, K = "lmsmedia:", ke = 5e3, pt = 200, _t = "tags:acdgKlNuxJ";
function R(s, e) {
  return K + JSON.stringify([s, e]);
}
function ne(s) {
  if (!s || !s.startsWith(K)) return null;
  try {
    const [e, t] = JSON.parse(s.slice(K.length));
    return { contentType: String(e), contentId: String(t) };
  } catch {
    return null;
  }
}
const ae = (s) => !!s && s.startsWith(K);
function mt(s) {
  switch (s) {
    case "artist":
    case "contributing_artist":
    case "composer":
      return "artist";
    case "playlist":
      return "playlist";
    case "podcast":
      return "podcast";
    case "album":
      return "album";
    default:
      return "album";
  }
}
function ft(s) {
  return s === "channel" || s === "url" ? "radio" : "track";
}
function gt(s, e) {
  const t = !!s.can_expand, i = !!s.can_play;
  if (!t && !i) return null;
  const r = R(s.media_content_type, s.media_content_id), n = Oe(s.thumbnail, e), a = n ? { type: "thumb", path: n, provider: "", remotely_accessible: !0 } : void 0;
  let l;
  t && i ? l = mt(s.media_class) : t ? l = "folder" : l = ft(s.media_class);
  const o = { media_type: l, item_id: s.media_content_id, name: s.title, image: a };
  return l === "folder" ? o.path = r : o.uri = r, o;
}
function yt(s) {
  if (!s) return null;
  const e = /^\/imageproxy\/([^/]+)/.exec(s);
  if (e)
    try {
      const t = decodeURIComponent(e[1]);
      if (t.startsWith("http")) return t;
    } catch {
    }
  return s.startsWith("http") ? s : null;
}
function vt(s, e) {
  const t = String(s.id ?? ""), i = s.name ?? s.text ?? "", r = "app-" + e, n = yt(s.image ?? s.icon), a = n ? { type: "thumb", path: n, provider: "", remotely_accessible: !0 } : void 0, l = typeof s.url == "string" ? s.url : void 0;
  if (s.type === "search")
    return { media_type: "search", item_id: t, name: i, image: a, path: R(r, t) };
  if (s.isaudio && l)
    return { media_type: "track", item_id: t, name: i, image: a, uri: R("music", l) };
  if (s.hasitems) {
    const o = { media_type: "folder", item_id: t, name: i, image: a, path: R(r, t) };
    return l && (o.uri = R("music", l)), o;
  }
  return null;
}
const Q = {
  TURN_ON: 128,
  TURN_OFF: 256,
  VOLUME_SET: 4,
  VOLUME_MUTE: 8,
  GROUPING: 524288
};
function bt(s) {
  const e = [];
  return s & Q.TURN_ON && s & Q.TURN_OFF && e.push("power"), s & Q.VOLUME_SET && e.push("volume_set"), s & Q.VOLUME_MUTE && e.push("volume_mute"), s & Q.GROUPING && e.push("set_members"), e;
}
function qe(s) {
  switch (s) {
    case "playing":
      return "playing";
    case "paused":
      return "paused";
    case "buffering":
      return "buffering";
    default:
      return "idle";
  }
}
function wt(s) {
  return s === "one" || s === "all" ? s : "off";
}
function Oe(s, e) {
  return typeof s != "string" || !s ? null : s.startsWith("http") ? s : `${e}${s}`;
}
const J = (s) => typeof s == "number" && !Number.isNaN(s) ? s : null;
function xt(s, e = [], t = !1) {
  const i = s.attributes, r = bt(J(i.supported_features) ?? 0);
  t && r.push("queue");
  const n = r.includes("power"), a = J(i.volume_level), o = (Array.isArray(i.group_members) ? i.group_members : []).filter((u) => u !== s.entity_id).map(A), c = e.filter((u) => u !== s.entity_id).map(A);
  return {
    player_id: A(s.entity_id),
    name: i.friendly_name ?? s.entity_id,
    display_name: i.friendly_name ?? s.entity_id,
    icon: typeof i.icon == "string" ? i.icon : void 0,
    type: "player",
    provider: "squeezebox",
    available: s.state !== "unavailable",
    powered: n ? s.state !== "off" : null,
    volume_level: a === null ? null : Math.round(a * 100),
    volume_muted: typeof i.is_volume_muted == "boolean" ? i.is_volume_muted : null,
    playback_state: qe(s.state),
    active_source: null,
    supported_features: r,
    group_members: o,
    can_group_with: c,
    synced_to: null
  };
}
function $t(s, e) {
  const t = s.attributes, i = qe(s.state), r = Oe(t.entity_picture, e), n = r ? { type: "thumb", path: r, provider: "", remotely_accessible: !0 } : void 0, a = t.media_title, l = t.media_artist, o = t.media_album_name, c = J(t.media_duration), u = a ? {
    queue_id: A(s.entity_id),
    queue_item_id: "current",
    name: a,
    duration: c,
    media_item: {
      name: a,
      artists: l ? [{ item_id: "", provider: "squeezebox", name: l, media_type: "artist" }] : void 0,
      album: o ? { item_id: "", provider: "squeezebox", name: o, media_type: "album" } : void 0,
      image: n,
      media_type: "track"
    },
    image: n
  } : null, p = J(t.media_position) ?? 0, y = Date.parse(String(t.media_position_updated_at ?? "")) || Date.now(), g = i === "playing" ? p + (Date.now() - y) / 1e3 : p, v = t.query_result, w = Array.isArray(v == null ? void 0 : v.playlist_loop) ? v.playlist_loop : null, Y = v == null ? void 0 : v.playlist_cur_index, Qe = w && Y != null && Y !== "" ? Number(Y) : null;
  return {
    queue_id: A(s.entity_id),
    active: !0,
    display_name: t.friendly_name ?? s.entity_id,
    available: s.state !== "unavailable",
    items: (w == null ? void 0 : w.length) ?? 0,
    shuffle_enabled: t.shuffle === !0,
    repeat_mode: wt(t.repeat),
    current_index: Qe,
    elapsed_time: g,
    elapsed_time_last_updated: Date.now() / 1e3,
    playback_speed: 1,
    state: i,
    current_item: u,
    next_item: null
  };
}
function kt(s, e) {
  const t = s, i = Array.isArray(t == null ? void 0 : t.playlist_loop) ? t.playlist_loop : null;
  if (!i) return { items: [], currentIndex: null };
  const r = A(e), n = i.map((o, c) => {
    const u = o.title || o.url || "—", p = o.artist, y = o.album, g = o.duration, v = typeof g == "number" ? g : typeof g == "string" && parseFloat(g) || null;
    return {
      queue_id: r,
      queue_item_id: String(c),
      name: u,
      duration: v,
      media_item: {
        name: u,
        artists: p ? [{ item_id: "", provider: "squeezebox", name: p, media_type: "artist" }] : void 0,
        album: y ? { item_id: "", provider: "squeezebox", name: y, media_type: "album" } : void 0,
        media_type: "track"
      }
    };
  }), a = t == null ? void 0 : t.playlist_cur_index, l = a != null && a !== "" ? Number(a) : null;
  return { items: n, currentIndex: l };
}
function Pt(s) {
  if (!s) return "∅";
  const e = s.attributes;
  return [
    s.state,
    e.volume_level,
    e.is_volume_muted,
    e.shuffle,
    e.repeat,
    e.media_title,
    e.media_artist,
    e.media_album_name,
    e.media_duration,
    e.media_position,
    e.media_position_updated_at,
    e.entity_picture,
    e.supported_features,
    Array.isArray(e.group_members) ? e.group_members.join(",") : "",
    ze(e.query_result)
  ].join("|");
}
function ze(s) {
  const e = s;
  if (!e) return "";
  const t = Array.isArray(e.playlist_loop) ? e.playlist_loop.length : 0;
  return `${e.playlist_timestamp}:${e.playlist_cur_index}:${t}`;
}
class St {
  constructor(e, t) {
    this.handlers = [], this._signatures = /* @__PURE__ */ new Map(), this._queueSignatures = /* @__PURE__ */ new Map(), this._wasConnected = !1, this._activeEntityId = null, this._rawQueryPending = null, this.entityIds = e, this._origin = t ?? (typeof location < "u" ? location.origin : "");
  }
  // --- Lifecycle ---
  // Es gibt keine eigene Verbindung — der Browser ist über HA bereits authentifiziert.
  // „Verbunden" = ein `hass` mit States liegt vor.
  async connect() {
    this._hass && this._markConnected();
  }
  disconnect() {
    this._stopQueuePoll(), this.handlers = [], this._signatures.clear(), this._queueSignatures.clear(), this._rawQueryPending && (clearTimeout(this._rawQueryPending.timer), this._rawQueryPending = null), this._wasConnected = !1, this._hass = void 0, this._activeEntityId = null;
  }
  get connected() {
    var e;
    return !!((e = this._hass) != null && e.states);
  }
  get authFailed() {
    return !1;
  }
  get lastError() {
    return null;
  }
  onEvent(e) {
    return this.handlers.push(e), () => {
      this.handlers = this.handlers.filter((t) => t !== e);
    };
  }
  _emit(e) {
    for (const t of this.handlers) t(e);
  }
  _markConnected() {
    var e;
    this._wasConnected || (this._wasConnected = !0, (e = this.onStateChange) == null || e.call(this));
  }
  /** Vom Card auf jede `hass`-Änderung gerufen. Diff der getrackten Entities → Events. */
  updateHass(e) {
    var a, l;
    if (this._hass = e, !(e != null && e.states)) return;
    const t = !this._wasConnected;
    this._markConnected();
    let i = null;
    if (this._rawQueryPending) {
      const o = this._rawQueryPending, c = (a = e.states[o.entityId]) == null ? void 0 : a.attributes.query_result;
      c && Array.isArray(c.loop_loop) && this._qrSig(c) !== o.sig && (this._rawQueryPending = null, clearTimeout(o.timer), i = o.entityId, o.resolve(c));
    }
    let r = !1;
    const n = [];
    for (const o of this.entityIds) {
      const c = Pt(e.states[o]);
      this._signatures.get(o) !== c && (this._signatures.set(o, c), r = !0);
      const u = ze((l = e.states[o]) == null ? void 0 : l.attributes.query_result);
      this._queueSignatures.get(o) !== u && (this._queueSignatures.set(o, u), o !== i && n.push(o));
    }
    if (!t) {
      r && (this._emit({ kind: "players" }), this._emit({ kind: "queues" }));
      for (const o of n)
        this._emit({ kind: "queue-items", playerId: A(o) });
    }
  }
  /**
   * Merkt sich die LMS-Entity des gewählten Players (für Browse) und steuert den Queue-Poll:
   * Wechsel auf einen LMS-Player → sofort frische Queue anstoßen + 5-s-Poll starten; Wechsel
   * weg (MA/null) → Poll stoppen. MA-IDs ergeben `null`. Bei gleicher Entity passiert nichts.
   */
  setActivePlayer(e) {
    const t = e != null && e.startsWith(q) ? b(e) : null;
    t !== this._activeEntityId && (this._activeEntityId = t, this._stopQueuePoll(), t && this._queueCapable(t) && (this._requestQueue(t), this._queuePollTimer = setInterval(() => this._requestQueue(t), ke)));
  }
  _stopQueuePoll() {
    this._queuePollTimer && (clearInterval(this._queuePollTimer), this._queuePollTimer = void 0);
  }
  /** Frische volle Queue anstoßen — Ergebnis landet asynchron im Attribut `query_result`. */
  _requestQueue(e) {
    this._sqz(e, "call_query", "status", ["0", "999", _t]);
  }
  /** Billiger Fingerabdruck eines query_result (Suchergebnis), um „neu" von „alt" zu trennen. */
  _qrSig(e) {
    var i;
    if (!e) return "∅";
    const t = Array.isArray(e.loop_loop) ? e.loop_loop : null;
    return `${e.count}|${e.title ?? ""}|${t ? t.length : -1}|${((i = t == null ? void 0 : t[0]) == null ? void 0 : i.id) ?? ""}`;
  }
  /**
   * Rohe `call_query`-Abfrage, deren Ergebnis im geteilten `query_result`-Attribut landet.
   * Da der Queue-Poll dasselbe Attribut nutzt, wird er für die Dauer ausgesetzt; das Ergebnis
   * wird über die nächste `updateHass`-Änderung (anderer Fingerabdruck) aufgelöst.
   */
  _rawQuery(e, t, i) {
    var l, o, c;
    this._rawQueryPending && (clearTimeout(this._rawQueryPending.timer), this._rawQueryPending.reject(new Error("Abfrage abgebrochen")), this._rawQueryPending = null);
    const r = !!this._queuePollTimer;
    this._stopQueuePoll();
    const n = this._qrSig(
      (c = (o = (l = this._hass) == null ? void 0 : l.states) == null ? void 0 : o[e]) == null ? void 0 : c.attributes.query_result
    ), a = () => {
      const u = this._activeEntityId;
      r && u && this._queueCapable(u) && !this._queuePollTimer && (this._requestQueue(u), this._queuePollTimer = setInterval(() => this._requestQueue(u), ke));
    };
    return new Promise((u, p) => {
      const y = setTimeout(() => {
        var g;
        ((g = this._rawQueryPending) == null ? void 0 : g.timer) === y && (this._rawQueryPending = null), a(), p(new Error("Zeitüberschreitung bei der Abfrage."));
      }, 8e3);
      this._rawQueryPending = {
        entityId: e,
        sig: n,
        resolve: (g) => {
          a(), u(g);
        },
        reject: (g) => {
          a(), p(g);
        },
        timer: y
      }, this._sqz(e, "call_query", t, i).catch((g) => {
        var v;
        ((v = this._rawQueryPending) == null ? void 0 : v.timer) === y && (this._rawQueryPending = null), clearTimeout(y), a(), p(g);
      });
    });
  }
  // --- Daten ---
  _states() {
    var t;
    const e = (t = this._hass) == null ? void 0 : t.states;
    return e ? this.entityIds.map((i) => e[i]).filter((i) => !!i && i.state !== "unavailable") : [];
  }
  async getPlayers() {
    return this._states().map(
      (e) => xt(e, this.entityIds, this._queueCapable(e.entity_id))
    );
  }
  /**
   * Volle Queue nur für echte squeezebox-Entities (call_query/call_method). Erkennung per
   * Entity-Plattform; ist die Registry-Info nicht da, Fallback auf globale Service-Existenz.
   */
  _queueCapable(e) {
    var i, r, n, a, l, o;
    const t = (n = (r = (i = this._hass) == null ? void 0 : i.entities) == null ? void 0 : r[e]) == null ? void 0 : n.platform;
    return t ? t === "squeezebox" : !!((o = (l = (a = this._hass) == null ? void 0 : a.services) == null ? void 0 : l.squeezebox) != null && o.call_query);
  }
  async getQueues() {
    return this._states().map((e) => $t(e, this._origin));
  }
  // Reiner Lesezugriff auf das (asynchron via call_query befüllte) Attribut `query_result`.
  // Bewusst KEIN call_query hier — das würde mit dem queue-items-Event eine Schleife bilden.
  // Frische Daten stößt setActivePlayer / der Poll / eine Queue-Änderung an.
  async getQueueItems(e) {
    var r, n, a;
    const t = b(e), i = (a = (n = (r = this._hass) == null ? void 0 : r.states) == null ? void 0 : n[t]) == null ? void 0 : a.attributes.query_result;
    return kt(i, t).items;
  }
  // MA-spezifisch (Provider-Logos) — für LMS irrelevant.
  async getProviderManifests() {
    return [];
  }
  /** Entity für Browse: gewählter LMS-Player, sonst erste verfügbare (Library ist serverweit). */
  _browseEntityId() {
    var t, i;
    const e = (t = this._hass) == null ? void 0 : t.states;
    return e ? this._activeEntityId && e[this._activeEntityId] ? this._activeEntityId : ((i = this._states()[0]) == null ? void 0 : i.entity_id) ?? null : null;
  }
  // Browse über die HA-WS (media_player/browse_media). Wurzel = ohne content_id/-type →
  // Favorites/Apps/Radios + Library; Apps enthalten u.a. die LMS-Spotify-App "Spotty".
  // (Paging > browse_limit/1000 wird hier noch nicht behandelt — Residuum aus Phase 0 §R3.)
  async browse(e) {
    const t = this._browseEntityId();
    if (!t) return [];
    const i = ne(e);
    if (i && i.contentType.startsWith("app-"))
      return this._rawBrowse(t, i.contentType.slice(4), i.contentId);
    const r = { type: "media_player/browse_media", entity_id: t };
    i && (r.media_content_id = i.contentId, r.media_content_type = i.contentType);
    const n = await this._ws(r);
    return ((n == null ? void 0 : n.children) ?? []).map((a) => gt(a, this._origin)).filter((a) => a !== null);
  }
  /** Suche im App-Kontext: Roh-Browse des Such-Knotens mit `search:<term>`. */
  async search(e, t) {
    const i = this._browseEntityId(), r = ne(e);
    return !i || !r || !r.contentType.startsWith("app-") ? [] : this._rawBrowse(i, r.contentType.slice(4), r.contentId, t.trim());
  }
  /** Rohes App-Menü über `<appCmd> items 0 N [item_id:…] [search:…] want_url:1`. */
  async _rawBrowse(e, t, i, r) {
    const n = ["items", "0", String(pt), "want_url:1"];
    i && n.push("item_id:" + i), r && n.push("search:" + r);
    const a = await this._rawQuery(e, t, n);
    return (Array.isArray(a == null ? void 0 : a.loop_loop) ? a.loop_loop : []).map((o) => vt(o, t)).filter((o) => o !== null);
  }
  /**
   * LMS: Der encodierte `path` eines Ordners ist auch ein gültiges `play_media`-Ziel —
   * selbst bei `can_play=false` (verifiziert für Spotty-Playlists: HA spielt den Container).
   * Damit kann F4 die ganze geöffnete Liste abspielen/einreihen.
   */
  folderPlayUri(e) {
    return e.media_type === "folder" ? e.uri ?? e.path : e.uri;
  }
  // --- Service-Aufrufe (alle über hass) ---
  _call(e, t = {}) {
    const i = this._hass;
    return i != null && i.callService ? i.callService("media_player", e, t).then(() => {
    }) : Promise.resolve();
  }
  _ws(e) {
    const t = this._hass;
    return t != null && t.callWS ? t.callWS(e) : Promise.reject(new Error("hass.callWS nicht verfügbar"));
  }
  /** squeezebox.call_query (lesend, Ergebnis → query_result) bzw. call_method (schreibend). */
  _sqz(e, t, i, r) {
    const n = this._hass;
    return n != null && n.callService ? n.callService("squeezebox", t, { entity_id: e, command: i, parameters: r }).then(() => {
    }) : Promise.resolve();
  }
  _entityData(e, t = {}) {
    return { entity_id: b(e), ...t };
  }
  // --- Transport / Wiedergabe ---
  playPause(e) {
    return this._call("media_play_pause", this._entityData(e));
  }
  next(e) {
    return this._call("media_next_track", this._entityData(e));
  }
  previous(e) {
    return this._call("media_previous_track", this._entityData(e));
  }
  seek(e, t) {
    return this._call("media_seek", this._entityData(e, { seek_position: t }));
  }
  setShuffle(e, t) {
    return this._call("shuffle_set", this._entityData(e, { shuffle: t }));
  }
  setRepeat(e, t) {
    return this._call("repeat_set", this._entityData(e, { repeat: t }));
  }
  // "Ab hier abspielen": squeezebox.call_method playlist index <index>.
  async playIndex(e, t) {
    const i = b(e);
    await this._sqz(i, "call_method", "playlist", ["index", String(t)]), this._requestQueue(i);
  }
  // media_player.play_media mit media_content_id/-type aus dem (kodierten) Browse-uri.
  // enqueue ∈ play|replace|next|add → 1:1 auf HAs MediaPlayerEnqueue.
  async playMedia(e, t, i) {
    const r = ne(t);
    if (!r) throw new Error("Ungültige LMS-Medien-ID.");
    const n = b(e);
    await this._call("play_media", {
      entity_id: n,
      media_content_id: r.contentId,
      media_content_type: r.contentType,
      enqueue: i
    }), this._requestQueue(n), setTimeout(() => this._requestQueue(n), 1200);
  }
  // --- Queue-Editing (squeezebox.call_method playlist …) ---
  // queue_item_id = Quell-Index (siehe parseQueueLoop); Ziel = Quelle + posShift.
  async moveQueueItem(e, t, i) {
    const r = b(e), n = Number(t), a = n + i;
    await this._sqz(r, "call_method", "playlist", ["move", String(n), String(a)]), this._requestQueue(r);
  }
  async deleteQueueItem(e, t) {
    const i = b(e);
    await this._sqz(i, "call_method", "playlist", ["delete", String(Number(t))]), this._requestQueue(i);
  }
  // --- Player ---
  setVolume(e, t) {
    return this._call("volume_set", this._entityData(e, { volume_level: t / 100 }));
  }
  setMuted(e, t) {
    return this._call("volume_mute", this._entityData(e, { is_volume_muted: t }));
  }
  setPower(e, t) {
    return this._call(t ? "turn_on" : "turn_off", this._entityData(e));
  }
  // --- Gruppieren ---
  // HA kennt nur join (Mitglieder zur Gruppe des Leaders hinzufügen) und unjoin (Player aus
  // seiner Gruppe lösen) — kein Delta-set_members wie MA. Daher: Entfernte einzeln unjoinen,
  // Hinzugefügte in einem join an den Ziel-Player (= Leader) hängen.
  async setMembers(e, t, i) {
    const r = [];
    for (const n of i) r.push(this._call("unjoin", { entity_id: b(n) }));
    t.length && r.push(
      this._call("join", {
        entity_id: b(e),
        group_members: t.map(b)
      })
    ), await Promise.all(r);
  }
  ungroup(e) {
    return this._call("unjoin", this._entityData(e));
  }
}
class At {
  constructor() {
    this.handlers = [], this._unsubs = [], this._activePlayerId = null;
  }
  setMass(e) {
    this.ma = this._wire(e);
  }
  setLms(e) {
    this.lms = this._wire(e);
  }
  /** Verkabelt ein Sub-Backend: State- und Event-Signale nach außen durchreichen. */
  _wire(e) {
    return e.onStateChange = () => {
      var t;
      return (t = this.onStateChange) == null ? void 0 : t.call(this);
    }, this._unsubs.push(e.onEvent((t) => this._emit(t))), e;
  }
  get _all() {
    return [this.ma, this.lms].filter((e) => !!e);
  }
  /** Routing rein über das Player-ID-Präfix. */
  _route(e) {
    return e.startsWith(q) ? this.lms : this.ma;
  }
  // --- Lifecycle ---
  async connect() {
    const e = await Promise.allSettled(this._all.map((t) => t.connect()));
    if (!this.connected && e.every((t) => t.status === "rejected"))
      throw new Error(this.lastError ?? "Verbindung fehlgeschlagen");
  }
  disconnect() {
    for (const e of this._unsubs) e();
    this._unsubs = [], this.handlers = [];
    for (const e of this._all) e.disconnect();
    this.ma = void 0, this.lms = void 0;
  }
  get connected() {
    return this._all.some((e) => e.connected);
  }
  /** Nur final, wenn ALLE vorhandenen Quellen final gescheitert sind (LMS scheitert nie). */
  get authFailed() {
    const e = this._all;
    return e.length > 0 && e.every((t) => t.authFailed);
  }
  get lastError() {
    for (const e of this._all) if (e.lastError) return e.lastError;
    return null;
  }
  updateHass(e) {
    var t;
    for (const i of this._all) (t = i.updateHass) == null || t.call(i, e);
  }
  setActivePlayer(e) {
    var t;
    this._activePlayerId = e;
    for (const i of this._all) (t = i.setActivePlayer) == null || t.call(i, e);
  }
  onEvent(e) {
    return this.handlers.push(e), () => {
      this.handlers = this.handlers.filter((t) => t !== e);
    };
  }
  _emit(e) {
    for (const t of this.handlers) t(e);
  }
  // --- Daten (Merge beider Quellen) ---
  async _merge(e) {
    const t = await Promise.allSettled(this._all.map(e)), i = [];
    for (const r of t) r.status === "fulfilled" && i.push(...r.value);
    return i;
  }
  getPlayers() {
    return this._merge((e) => e.getPlayers());
  }
  getQueues() {
    return this._merge((e) => e.getQueues());
  }
  getProviderManifests() {
    return this._merge((e) => e.getProviderManifests());
  }
  getQueueItems(e) {
    var t;
    return ((t = this._route(e)) == null ? void 0 : t.getQueueItems(e)) ?? Promise.resolve([]);
  }
  // Browse-Routing: LMS-kodierte Pfade (tiefere Navigation) gehen an LMS; die Wurzel
  // (path leer) und MA-Pfade an die Quelle des gewählten Players, sonst MA bevorzugt.
  browse(e) {
    var r, n;
    if (ae(e)) return ((r = this.lms) == null ? void 0 : r.browse(e)) ?? Promise.resolve([]);
    const i = !!((n = this._activePlayerId) != null && n.startsWith(q)) ? this.lms ?? this.ma : this.ma ?? this.lms;
    return (i == null ? void 0 : i.browse(e)) ?? Promise.resolve([]);
  }
  // F4: Play-URI eines Ordner-Containers — an die Quelle des Items (per Pfad-Präfix) routen.
  folderPlayUri(e) {
    var i;
    const t = ae(e.path) ? this.lms : this.ma;
    return (i = t == null ? void 0 : t.folderPlayUri) == null ? void 0 : i.call(t, e);
  }
  // App-Suche — an die Quelle des Such-Knotens (per Pfad-Präfix) routen.
  search(e, t) {
    var r;
    const i = ae(e) ? this.lms : this.ma;
    return ((r = i == null ? void 0 : i.search) == null ? void 0 : r.call(i, e, t)) ?? Promise.resolve([]);
  }
  // --- Transport / Wiedergabe (per Player-ID geroutet) ---
  playPause(e) {
    var t;
    return ((t = this._route(e)) == null ? void 0 : t.playPause(e)) ?? Promise.resolve();
  }
  next(e) {
    var t;
    return ((t = this._route(e)) == null ? void 0 : t.next(e)) ?? Promise.resolve();
  }
  previous(e) {
    var t;
    return ((t = this._route(e)) == null ? void 0 : t.previous(e)) ?? Promise.resolve();
  }
  seek(e, t) {
    var i;
    return ((i = this._route(e)) == null ? void 0 : i.seek(e, t)) ?? Promise.resolve();
  }
  setShuffle(e, t) {
    var i;
    return ((i = this._route(e)) == null ? void 0 : i.setShuffle(e, t)) ?? Promise.resolve();
  }
  setRepeat(e, t) {
    var i;
    return ((i = this._route(e)) == null ? void 0 : i.setRepeat(e, t)) ?? Promise.resolve();
  }
  playIndex(e, t) {
    var i;
    return ((i = this._route(e)) == null ? void 0 : i.playIndex(e, t)) ?? Promise.resolve();
  }
  playMedia(e, t, i) {
    var r;
    return ((r = this._route(e)) == null ? void 0 : r.playMedia(e, t, i)) ?? Promise.resolve();
  }
  // --- Queue-Editing ---
  moveQueueItem(e, t, i) {
    var r;
    return ((r = this._route(e)) == null ? void 0 : r.moveQueueItem(e, t, i)) ?? Promise.resolve();
  }
  deleteQueueItem(e, t) {
    var i;
    return ((i = this._route(e)) == null ? void 0 : i.deleteQueueItem(e, t)) ?? Promise.resolve();
  }
  // --- Player ---
  setVolume(e, t) {
    var i;
    return ((i = this._route(e)) == null ? void 0 : i.setVolume(e, t)) ?? Promise.resolve();
  }
  setMuted(e, t) {
    var i;
    return ((i = this._route(e)) == null ? void 0 : i.setMuted(e, t)) ?? Promise.resolve();
  }
  setPower(e, t) {
    var i;
    return ((i = this._route(e)) == null ? void 0 : i.setPower(e, t)) ?? Promise.resolve();
  }
  setMembers(e, t, i) {
    var r;
    return ((r = this._route(e)) == null ? void 0 : r.setMembers(e, t, i)) ?? Promise.resolve();
  }
  ungroup(e) {
    var t;
    return ((t = this._route(e)) == null ? void 0 : t.ungroup(e)) ?? Promise.resolve();
  }
}
const j = {
  POWER: "power",
  SET_MEMBERS: "set_members",
  /** Synthetisch (nicht von MA): Player bietet eine vollständige, editierbare Warteschlange.
   *  MA immer; LMS nur bei squeezebox-Entities. Steuert die Sichtbarkeit des Queue-Tabs. */
  QUEUE: "queue"
};
var Et = Object.defineProperty, It = Object.getOwnPropertyDescriptor, V = (s, e, t, i) => {
  for (var r = i > 1 ? void 0 : i ? It(e, t) : e, n = s.length - 1, a; n >= 0; n--)
    (a = s[n]) && (r = (i ? a(e, t, r) : a(r)) || r);
  return i && r && Et(e, t, r), r;
};
let O = class extends C {
  constructor() {
    super(...arguments), this._players = [], this._loadError = null, this._loadedKey = null, this._computeLabel = (s) => ({
      url: "Music-Assistant-URL (WebSocket, optional)",
      token: "API-Token",
      player_id: "Standard-Player (optional)",
      ha_players: "LMS-/HA-Player (optional)",
      height: "Höhe"
    })[s.name] ?? s.name, this._computeHelper = (s) => {
      var e;
      return {
        url: "z. B. ws://192.168.2.102:8095/ws — leer lassen für reinen LMS-/HA-Betrieb",
        token: "Aus MA: Einstellungen → Authentifizierung → Token erstellen",
        player_id: this._players.length || !((e = this._config) != null && e.url) ? "Player, der beim Laden vorausgewählt wird" : this._loadError ? `Player-Liste nicht ladbar (${this._loadError}) — ID manuell eingeben` : "Verbinde…",
        ha_players: "media_player-Entities (z. B. LMS/squeezebox), die zusätzlich zu MA gesteuert werden"
      }[s.name];
    };
  }
  setConfig(s) {
    this._config = s, this._scheduleLoadPlayers();
  }
  disconnectedCallback() {
    super.disconnectedCallback(), clearTimeout(this._loadTimer);
  }
  // --- Schema (dynamisch, wegen Player-Optionen) ---
  _schema() {
    const s = this._players.length ? {
      name: "player_id",
      selector: {
        select: {
          mode: "dropdown",
          custom_value: !0,
          options: this._players.map((e) => ({
            value: e.player_id,
            label: e.display_name || e.name || e.player_id
          }))
        }
      }
    } : { name: "player_id", selector: { text: {} } };
    return [
      { name: "url", selector: { text: {} } },
      { name: "token", selector: { text: { type: "password" } } },
      s,
      {
        name: "ha_players",
        selector: { entity: { multiple: !0, filter: { domain: "media_player" } } }
      },
      {
        name: "height",
        selector: {
          number: { min: 250, max: 1e3, step: 10, mode: "box", unit_of_measurement: "px" }
        }
      }
    ];
  }
  // --- Player dynamisch nachladen ---
  _scheduleLoadPlayers() {
    clearTimeout(this._loadTimer), this._loadTimer = setTimeout(() => this._loadPlayers(), 400);
  }
  async _loadPlayers() {
    var r, n;
    const s = (r = this._config) == null ? void 0 : r.url, e = (n = this._config) == null ? void 0 : n.token;
    if (!s) {
      this._players = [], this._loadedKey = null;
      return;
    }
    const t = `${s}|${e ?? ""}`;
    if (t === this._loadedKey) return;
    this._loadedKey = t, this._loadError = null;
    const i = new Me(s, e);
    try {
      await i.connect(), this._players = await i.getPlayers();
    } catch (a) {
      this._players = [], this._loadError = String(a instanceof Error ? a.message : a);
    } finally {
      i.disconnect();
    }
    this.requestUpdate();
  }
  // --- Änderungen zurückmelden ---
  _valueChanged(s) {
    s.stopPropagation();
    const e = s.detail.value, t = {
      ...this._config ?? { type: "custom:ha-mass-card", url: "" },
      ...e
    };
    t.url || delete t.url, t.token || delete t.token, t.player_id || delete t.player_id, (!t.ha_players || t.ha_players.length === 0) && delete t.ha_players, t.height || delete t.height, this._config = t, this._scheduleLoadPlayers(), this.dispatchEvent(
      new CustomEvent("config-changed", {
        detail: { config: t },
        bubbles: !0,
        composed: !0
      })
    );
  }
  render() {
    return this._config ? h`
      <ha-form
        .hass=${this.hass}
        .data=${this._config}
        .schema=${this._schema()}
        .computeLabel=${this._computeLabel}
        .computeHelper=${this._computeHelper}
        @value-changed=${this._valueChanged}
      ></ha-form>
    ` : d;
  }
};
V([
  X({ attribute: !1 })
], O.prototype, "hass", 2);
V([
  m()
], O.prototype, "_config", 2);
V([
  m()
], O.prototype, "_players", 2);
V([
  m()
], O.prototype, "_loadError", 2);
O = V([
  Ce("ha-mass-card-editor")
], O);
function Tt(s) {
  return s ? s.startsWith("mdi:") ? s : s.startsWith("mdi-") ? `mdi:${s.slice(4)}` : `mdi:${s}` : null;
}
function Ct(s) {
  var t;
  const e = (t = s.metadata) == null ? void 0 : t.images;
  return e != null && e.length ? e.find((i) => i.type === "thumb") ?? e[0] : s.image ?? null;
}
function Mt(s, e, t = 256) {
  var r;
  if (!s) return null;
  if (s.proxy_id) return `${e}/imageproxy/${s.proxy_id}?size=${t}`;
  if ((r = s.path) != null && r.startsWith("http")) return s.path;
  if (!s.path) return null;
  const i = new URLSearchParams({
    path: s.path,
    provider: s.provider || "url",
    size: String(t)
  });
  return `${e}/imageproxy?${i.toString()}`;
}
function qt(s) {
  return (s == null ? void 0 : s.replace(/^ws/, "http").replace(/\/ws$/, "")) ?? "";
}
function Ot(s) {
  const { candidateIds: e, preferred: t, playingId: i, prev: r, prevPlaying: n, userSelected: a } = s, l = new Set(e), o = i && l.has(i) ? i : null, c = !!r && l.has(r);
  return a && c ? r : t && l.has(t) ? t : c ? !n && o ? o : r : o ?? e[0] ?? null;
}
function zt(s) {
  if (!s.length) return "list";
  const e = /* @__PURE__ */ new Set(["track", "radio"]);
  let t = 0, i = 0;
  for (const r of s)
    e.has(r.media_type) ? t++ : i++;
  return t > i ? "list" : "grid";
}
var Qt = Object.defineProperty, Rt = Object.getOwnPropertyDescriptor, f = (s, e, t, i) => {
  for (var r = i > 1 ? void 0 : i ? Rt(e, t) : e, n = s.length - 1, a; n >= 0; n--)
    (a = s[n]) && (r = (i ? a(e, t, r) : a(r)) || r);
  return i && r && Qt(e, t, r), r;
};
const Ut = "0.12.2";
let _ = class extends C {
  constructor() {
    super(...arguments), this._connected = !1, this._error = null, this._players = [], this._queues = [], this._queueItems = [], this._selectedPlayerId = null, this._elapsed = 0, this._tab = "playing", this._playerMenuOpen = !1, this._browseItems = [], this._browseLoading = !1, this._browseStack = [], this._browseError = null, this._searchOpen = !1, this._searchPath = null, this._searchValue = "", this._toast = null, this._groupDialogOpen = !1, this._groupSelection = /* @__PURE__ */ new Set(), this._dragIndex = null, this._dragOverIndex = null, this._browseViewOverride = null, this._manifests = /* @__PURE__ */ new Map(), this._everConnected = !1, this._backend = null, this._backendKey = null, this._lastElapsedUpdated = 0, this._playbackSpeed = 1, this._pendingRefresh = { players: !1, queues: !1, items: !1 }, this._optimisticPower = /* @__PURE__ */ new Map(), this._browseCache = /* @__PURE__ */ new Map(), this._browseGeneration = 0, this._userSelected = !1, this._onKeyDown = (s) => {
      if (s.key === "Escape") {
        if (this._groupDialogOpen) this._groupDialogOpen = !1;
        else if (this._playerMenuOpen) this._playerMenuOpen = !1;
        else return;
        s.stopPropagation();
      }
    };
  }
  // --- HA Lovelace Card API ---
  setConfig(s) {
    const e = !!s && typeof s.url == "string" && !!s.url.trim(), t = !!s && Array.isArray(s.ha_players) && s.ha_players.length > 0;
    if (!e && !t)
      throw new Error(
        "ha-mass-card: 'url' (Music-Assistant-WebSocket) oder 'ha_players' (LMS/HA-media_player-Entities) ist erforderlich."
      );
    if (e && !/^wss?:\/\//.test(s.url))
      throw new Error("ha-mass-card: 'url' muss mit ws:// oder wss:// beginnen.");
    this.config = s;
  }
  static getStubConfig() {
    return { url: "ws://192.168.2.102:8095/ws" };
  }
  static getConfigElement() {
    return document.createElement("ha-mass-card-editor");
  }
  /** Konfigurierte Card-Höhe in px (A2). */
  get _height() {
    var s;
    return ((s = this.config) == null ? void 0 : s.height) ?? 500;
  }
  /** Masonry-Sizing: Höhe in 50-px-Einheiten. */
  getCardSize() {
    return Math.max(1, Math.round(this._height / 50));
  }
  /** Sections-View-Sizing (12-Spalten-Raster, ~56 px/Reihe) (A1). */
  getGridOptions() {
    return {
      rows: Math.max(4, Math.round(this._height / 56)),
      columns: 12,
      min_columns: 6,
      min_rows: 4
    };
  }
  // --- Lifecycle ---
  connectedCallback() {
    super.connectedCallback(), this._initClient(), window.addEventListener("keydown", this._onKeyDown);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._cleanup(), window.removeEventListener("keydown", this._onKeyDown);
  }
  updated(s) {
    var e, t;
    s.has("config") && (this._initClient(), this.style.setProperty("--mass-card-height", `${this._height}px`)), s.has("hass") && ((t = (e = this._backend) == null ? void 0 : e.updateHass) == null || t.call(e, this.hass));
  }
  // --- Client init ---
  async _initClient() {
    var r, n, a, l;
    const s = (r = this.config) == null ? void 0 : r.url, e = ((n = this.config) == null ? void 0 : n.ha_players) ?? [];
    if (!s && e.length === 0) return;
    if (s && typeof location < "u" && location.protocol === "https:" && s.startsWith("ws://")) {
      this._error = "HTTPS-Dashboard kann sich nicht zu ws:// verbinden (vom Browser blockiert). Music Assistant per wss:// (TLS) anbinden.", this.requestUpdate();
      return;
    }
    const t = `${s ?? ""}|${((a = this.config) == null ? void 0 : a.token) ?? ""}|${e.join(",")}`;
    if (this._backend && this._backendKey === t) return;
    this._cleanup(), this._backendKey = t, this._error = null;
    const i = new At();
    s && i.setMass(new dt(s, (l = this.config) == null ? void 0 : l.token)), e.length && i.setLms(new St(e)), this._backend = i, i.onStateChange = () => {
      this._backend === i && (this._connected = i.connected, i.connected ? (this._everConnected = !0, this._error = null, this._loadData(i)) : i.authFailed && (this._error = i.lastError ?? "Authentifizierung fehlgeschlagen"), this.requestUpdate());
    }, this._unsubEvents = i.onEvent((o) => {
      if (this._backend === i)
        switch (o.kind) {
          case "queues":
            this._scheduleRefresh({ queues: !0 });
            break;
          case "queue-items":
            o.playerId === this._selectedPlayerId && this._scheduleRefresh({ items: !0 });
            break;
          case "elapsed":
            o.playerId === this._selectedPlayerId && (this._elapsed = o.elapsed, this._lastElapsedUpdated = Date.now());
            break;
          case "players":
            this._scheduleRefresh({ players: !0 });
            break;
        }
    }), i.updateHass(this.hass);
    try {
      await i.connect();
    } catch (o) {
      this._backend === i && (this._error = String(o));
    }
  }
  async _loadData(s) {
    this._backend === s && (this._refreshManifests(), await this._refreshPlayers(), await this._refreshQueues(), this._ensureSelection(), this._selectedPlayerId && await this._refreshQueueItems(this._selectedPlayerId), this._startProgressTimer());
  }
  _cleanup() {
    var e;
    (e = this._unsubEvents) == null || e.call(this), this._unsubEvents = void 0;
    const s = this._backend;
    this._backend = null, this._backendKey = null, s == null || s.disconnect(), clearInterval(this._progressTimer), this._progressTimer = void 0, clearTimeout(this._toastTimer), clearTimeout(this._refreshTimer), this._refreshTimer = void 0;
  }
  async _refreshPlayers() {
    this._backend && (this._players = await this._backend.getPlayers(), this._optimisticPower.clear());
  }
  /** Provider-Manifeste (Logos) einmalig laden — ändern sich praktisch nie. */
  async _refreshManifests() {
    if (this._backend)
      try {
        const s = await this._backend.getProviderManifests(), e = /* @__PURE__ */ new Map();
        for (const t of s) e.set(t.domain, t);
        this._manifests = e;
      } catch {
      }
  }
  async _refreshQueues() {
    if (!this._backend) return;
    this._queues = await this._backend.getQueues();
    const s = this._currentQueue;
    s && (this._elapsed = s.elapsed_time, this._lastElapsedUpdated = Date.now(), this._playbackSpeed = s.playback_speed ?? 1);
  }
  async _refreshQueueItems(s) {
    this._backend && (this._queueItems = await this._backend.getQueueItems(s));
  }
  /**
   * Bündelt Refreshes über ein kurzes Zeitfenster. Ein Event-Sturm (z.B. beim
   * Gruppieren/Auflösen) führt so zu höchstens einem Satz Round-Trips statt Dutzenden.
   */
  _scheduleRefresh(s) {
    s.players && (this._pendingRefresh.players = !0), s.queues && (this._pendingRefresh.queues = !0), s.items && (this._pendingRefresh.items = !0), !this._refreshTimer && (this._refreshTimer = setTimeout(async () => {
      this._refreshTimer = void 0;
      const e = this._pendingRefresh;
      this._pendingRefresh = { players: !1, queues: !1, items: !1 }, e.players && await this._refreshPlayers(), e.queues && await this._refreshQueues(), (e.players || e.queues) && this._ensureSelection(), e.items && this._selectedPlayerId && this._refreshQueueItems(this._selectedPlayerId);
    }, 250));
  }
  _startProgressTimer() {
    clearInterval(this._progressTimer), this._progressTimer = setInterval(() => {
      const s = this._currentQueue;
      if ((s == null ? void 0 : s.state) === "playing") {
        const e = (Date.now() - this._lastElapsedUpdated) / 1e3;
        this._elapsed = (s.elapsed_time ?? 0) + e * this._playbackSpeed;
      }
    }, 500);
  }
  get _currentQueue() {
    return this._queues.find((s) => s.queue_id === this._selectedPlayerId) ?? null;
  }
  get _currentPlayer() {
    return this._players.find((s) => s.player_id === this._selectedPlayerId) ?? null;
  }
  /**
   * Hat der gewählte Player eine volle, editierbare Warteschlange? (MA immer; LMS nur bei
   * squeezebox.) Steuert die Sichtbarkeit des Queue-Tabs (Degradations-UX). Default `true`,
   * solange (noch) kein Player-Objekt vorliegt — verhindert Flackern beim Player-Flapping.
   */
  get _queueAvailable() {
    const s = this._currentPlayer;
    return s ? this._supports(s, j.QUEUE) : !0;
  }
  /** Tatsächlich angezeigter Tab — fällt auf "playing" zurück, wenn der Queue-Tab verborgen ist. */
  get _effectiveTab() {
    return this._tab === "queue" && !this._queueAvailable ? "playing" : this._tab;
  }
  /**
   * Auswählbare Geräte = Vereinigung aus Playern UND Queues. Wichtig, weil ein überlasteter
   * MA-Server zeitweise `players/all=[]` liefert, die Queues (=steuerbare Geräte) aber bestehen
   * bleiben. So verschwindet die Auswahl nicht, sobald Player „wegflappen".
   */
  _selectable() {
    const s = /* @__PURE__ */ new Map();
    for (const e of this._queues)
      e.available !== !1 && s.set(e.queue_id, { id: e.queue_id, name: e.display_name, player: null, isGroup: !1 });
    for (const e of this._players) {
      if (e.available === !1) continue;
      const t = s.get(e.player_id), i = this._playerName(e), r = e.type === "group";
      t ? (t.player = e, t.name = i, t.isGroup = r) : s.set(e.player_id, { id: e.player_id, name: i, player: e, isGroup: r });
    }
    return [...s.values()];
  }
  /**
   * Stellt sicher, dass ein sinnvolles Gerät gewählt ist — robust gegen den Connect-Race
   * (s. chooseSelection). Wird bei jedem Refresh aufgerufen, daher idempotent.
   */
  _ensureSelection() {
    var n;
    const s = this._selectable(), e = this._queues.find((a) => a.active && a.state !== "idle"), t = this._selectedPlayerId, i = this._queues.find((a) => a.queue_id === t), r = Ot({
      candidateIds: s.map((a) => a.id),
      preferred: (n = this.config) == null ? void 0 : n.player_id,
      playingId: (e == null ? void 0 : e.queue_id) ?? null,
      prev: t,
      prevPlaying: !!i && i.active && i.state !== "idle",
      userSelected: this._userSelected
    });
    this._setSelectedPlayer(r);
  }
  /**
   * Setzt den gewählten Player und hält Browse-Routing konsistent: erst die Quelle beim
   * Backend aktualisieren, dann (bei MA↔LMS-Wechsel) den Browse-Tab zurücksetzen/neu laden —
   * sonst lädt der Reset noch über die alte Quelle.
   */
  _setSelectedPlayer(s) {
    var t, i;
    const e = s !== this._selectedPlayerId && this._sourceOf(s) !== this._sourceOf(this._selectedPlayerId);
    this._selectedPlayerId = s, (i = (t = this._backend) == null ? void 0 : t.setActivePlayer) == null || i.call(t, s), e && this._resetBrowse();
  }
  // --- Actions ---
  _cmd(s) {
    s().then(() => this._refreshQueues());
  }
  _onPlayPause() {
    this._backend && this._selectedPlayerId && this._cmd(() => this._backend.playPause(this._selectedPlayerId));
  }
  _onNext() {
    this._backend && this._selectedPlayerId && this._cmd(() => this._backend.next(this._selectedPlayerId));
  }
  _onPrevious() {
    this._backend && this._selectedPlayerId && this._cmd(() => this._backend.previous(this._selectedPlayerId));
  }
  _onShuffle() {
    const s = this._currentQueue;
    this._backend && s && this._backend.setShuffle(s.queue_id, !s.shuffle_enabled).then(() => this._refreshQueues());
  }
  _onRepeat() {
    const s = this._currentQueue;
    if (!this._backend || !s) return;
    const e = { off: "one", one: "all", all: "off" };
    this._backend.setRepeat(s.queue_id, e[s.repeat_mode]).then(() => this._refreshQueues());
  }
  _onVolumeChange(s) {
    const e = Number(s.target.value), t = this._currentPlayer;
    this._backend && t && this._backend.setVolume(t.player_id, e);
  }
  async _onSelectPlayer(s) {
    this._userSelected = !0, this._playerMenuOpen = !1, this._setSelectedPlayer(s), await this._refreshQueues(), await this._refreshQueueItems(s);
  }
  /** Quelle eines (namespaced) Player-IDs — zum Erkennen von MA↔LMS-Wechseln. */
  _sourceOf(s) {
    return s != null && s.startsWith("lms-ha:") ? "lms" : "ma";
  }
  /** Browse-Tab vollständig zurücksetzen (Cache, Verlauf, Inhalte) und ggf. Wurzel neu laden. */
  _resetBrowse() {
    this._browseCache.clear(), this._browseStack = [], this._browseItems = [], this._browseError = null, this._browseLoading = !1, this._browseViewOverride = null, this._browseGeneration++, this._tab === "browse" && this._loadBrowse(void 0);
  }
  _onQueueItemClick(s) {
    this._backend && this._selectedPlayerId && this._backend.playIndex(this._selectedPlayerId, s).then(() => this._refreshQueues());
  }
  _onProgressClick(s, e) {
    if (!e || !this._selectedPlayerId || !this._backend) return;
    const t = s.currentTarget, i = Math.round(s.offsetX / t.clientWidth * e);
    this._backend.seek(this._selectedPlayerId, i);
  }
  // --- Player helpers (Identität, Features, Power) ---
  _playerName(s) {
    return s.display_name || s.name || s.player_id;
  }
  _supports(s, e) {
    return !!s && Array.isArray(s.supported_features) && s.supported_features.includes(e);
  }
  /** Power-fähige Player: an = powered===true. Player ohne POWER-Feature gelten als „immer an". */
  _isPlayerOn(s) {
    const e = this._optimisticPower.get(s.player_id);
    return e !== void 0 ? e : this._supports(s, j.POWER) ? s.powered === !0 : !0;
  }
  _isGrouped(s) {
    var e;
    return !!s && ((((e = s.group_members) == null ? void 0 : e.length) ?? 0) > 0 || !!s.synced_to);
  }
  _onTogglePower(s, e) {
    if (s.stopPropagation(), !this._backend) return;
    const t = !this._isPlayerOn(e);
    this._optimisticPower.set(e.player_id, t), this.requestUpdate(), this._backend.setPower(e.player_id, t).then(() => this._scheduleRefresh({ players: !0 })).catch((i) => {
      this._optimisticPower.delete(e.player_id), this._showToast(`Schalten fehlgeschlagen: ${i}`), this.requestUpdate();
    });
  }
  // --- Gruppieren (set_members) ---
  _openGroupDialog() {
    const s = this._currentPlayer;
    s && (this._groupSelection = new Set(s.group_members ?? []), this._groupDialogOpen = !0, this._playerMenuOpen = !1);
  }
  _closeGroupDialog() {
    this._groupDialogOpen = !1;
  }
  _onGroupToggle(s) {
    const e = new Set(this._groupSelection);
    e.has(s) ? e.delete(s) : e.add(s), this._groupSelection = e;
  }
  async _applyGroup() {
    const s = this._currentPlayer;
    if (!s || !this._backend) return;
    const e = new Set(s.group_members ?? []), t = this._groupSelection, i = [...t].filter((n) => !e.has(n)), r = [...e].filter((n) => !t.has(n));
    this._groupDialogOpen = !1, !(i.length === 0 && r.length === 0) && (t.size === 0 ? await this._backend.ungroup(s.player_id) : await this._backend.setMembers(s.player_id, i, r), this._scheduleRefresh({ players: !0, queues: !0 }));
  }
  // --- Queue: Drag-Reorder & Entfernen ---
  _onQueueDragStart(s, e) {
    var t;
    this._dragIndex = e, (t = s.dataTransfer) == null || t.setData("text/plain", String(e)), s.dataTransfer && (s.dataTransfer.effectAllowed = "move");
  }
  _onQueueDragOver(s, e) {
    s.preventDefault(), this._dragOverIndex !== e && (this._dragOverIndex = e);
  }
  _onQueueDrop(s, e) {
    s.preventDefault();
    const t = this._dragIndex;
    if (this._dragIndex = null, this._dragOverIndex = null, t === null || t === e || !this._backend || !this._selectedPlayerId) return;
    const i = this._queueItems[t];
    if (!i) return;
    const r = e - t;
    this._backend.moveQueueItem(this._selectedPlayerId, i.queue_item_id, r).then(() => this._refreshQueueItems(this._selectedPlayerId));
  }
  _onQueueDragEnd() {
    this._dragIndex = null, this._dragOverIndex = null;
  }
  _onRemoveQueueItem(s, e) {
    s.stopPropagation(), !(!this._backend || !this._selectedPlayerId) && this._backend.deleteQueueItem(this._selectedPlayerId, e.queue_item_id).then(() => this._refreshQueueItems(this._selectedPlayerId));
  }
  // --- Render ---
  render() {
    var s, e, t;
    return !((s = this.config) != null && s.url) && !((t = (e = this.config) == null ? void 0 : e.ha_players) != null && t.length) ? h`<ha-card><div class="msg error">Keine Quelle konfiguriert.</div></ha-card>` : this._error ? h`<ha-card
        ><div class="msg error">Verbindungsfehler: ${this._error}</div></ha-card
      >` : !this._connected && !this._everConnected ? h`<ha-card><div class="msg">Verbinde…</div></ha-card>` : h`
      <ha-card class=${this._connected ? "" : "reconnecting"}>
        ${this._connected ? d : h`<div class="reconnect-bar">
              <ha-icon icon="mdi:lan-disconnect"></ha-icon> Verbindung verloren – neu verbinden…
            </div>`}
        ${this._renderHeader()}
        <div class="tab-content">
          ${this._effectiveTab === "playing" ? this._renderPlaying() : d}
          ${this._effectiveTab === "queue" ? this._renderQueue() : d}
          ${this._effectiveTab === "browse" ? this._renderBrowse() : d}
        </div>
        ${this._renderTabBar()}
        ${this._toast ? h`<div class="toast">${this._toast}</div>` : d}
        ${this._groupDialogOpen ? this._renderGroupDialog() : d}
      </ha-card>
    `;
  }
  // --- Header ---
  _renderHeader() {
    const s = this._currentQueue, e = this._currentPlayer, t = e ? this._playerName(e) : (s == null ? void 0 : s.display_name) ?? "—", i = (e == null ? void 0 : e.volume_level) ?? null, r = this._selectable().length > 1, n = !!e && !this._isPlayerOn(e), a = this._isGrouped(e);
    return h`
      <div
        class="header"
        @click=${(l) => {
      l.target === l.currentTarget && (this._playerMenuOpen = !1);
    }}
      >
        <div class="player-area">
          <button
            class="player-btn ${r ? "clickable" : ""}"
            ?disabled=${!r}
            @click=${() => {
      r && (this._playerMenuOpen = !this._playerMenuOpen);
    }}
          >
            ${e ? this._renderVisual(this._playerVisual(e), "hdr-type") : d}
            <span class="player-name ${n ? "dimmed" : ""}">${t}</span>
            ${a ? h`<ha-icon
                  class="link-icon"
                  icon="mdi:link-variant"
                  title="Gruppiert — Gruppierung bearbeiten"
                  @click=${(l) => {
      l.stopPropagation(), this._openGroupDialog();
    }}
                ></ha-icon>` : d}
            ${r ? h`<ha-icon
                  class="chevron-icon"
                  icon="mdi:chevron-${this._playerMenuOpen ? "up" : "down"}"
                ></ha-icon>` : d}
          </button>
          ${this._playerMenuOpen ? this._renderPlayerMenu() : d}
        </div>
        ${i !== null ? h` <div class="vol-area">
              <ha-icon class="vol-icon" icon="mdi:volume-high"></ha-icon>
              <input
                type="range"
                min="0"
                max="100"
                .value=${String(i)}
                @change=${this._onVolumeChange}
              />
            </div>` : d}
      </div>
    `;
  }
  _renderPlayerMenu() {
    const s = this._selectable(), e = s.filter((l) => !l.isGroup), t = s.filter((l) => l.isGroup), i = t.length > 0, r = this._currentPlayer, n = this._supports(r, j.SET_MEMBERS), a = (l) => {
      var v;
      const o = l.id === this._selectedPlayerId, c = l.player, u = c ? c.playback_state === "playing" : ((v = this._queues.find((w) => w.queue_id === l.id)) == null ? void 0 : v.state) === "playing", p = !!c && this._supports(c, j.POWER), y = c ? this._isPlayerOn(c) : !0, g = c ? this._playerVisual(c) : { kind: "mdi", icon: "mdi:speaker" };
      return h`
        <div
          class="player-menu-item ${o ? "active" : ""}"
          @click=${() => this._onSelectPlayer(l.id)}
        >
          ${this._renderVisual(g, "pm-type")}
          <span class="pm-badge">
            ${u ? h`<ha-icon icon="mdi:play"></ha-icon>` : d}
          </span>
          <span class="pm-name ${p && !y ? "dimmed" : ""}">${l.name}</span>
          ${p && c ? h`<button
                class="pm-power ${y ? "on" : "off"}"
                title=${y ? `${l.name} ausschalten` : `${l.name} einschalten`}
                @click=${(w) => this._onTogglePower(w, c)}
              >
                <ha-icon icon="mdi:power"></ha-icon>
              </button>` : d}
        </div>
      `;
    };
    return h`
      <div class="player-menu">
        ${i && e.length ? h`<div class="pm-subheader">Standard-Player</div>` : d}
        ${e.map(a)} ${i ? h`<div class="pm-subheader">Gruppen</div>` : d}
        ${t.map(a)}
        ${n ? h` <div class="pm-divider"></div>
              <div class="player-menu-item pm-action" @click=${() => this._openGroupDialog()}>
                <ha-icon class="pm-action-icon" icon="mdi:link-variant"></ha-icon>
                <span class="pm-name">Gruppieren …</span>
              </div>` : d}
      </div>
    `;
  }
  // --- Gruppieren-Dialog ---
  _renderGroupDialog() {
    const s = this._currentPlayer;
    if (!s) return d;
    const t = (s.can_group_with ?? []).map((r) => this._players.find((n) => n.player_id === r)).filter((r) => !!r), i = this._groupSelection.size;
    return h`
      <div class="dialog-backdrop" @click=${() => this._closeGroupDialog()}>
        <div
          class="dialog"
          role="dialog"
          aria-modal="true"
          aria-label="Player gruppieren"
          @click=${(r) => r.stopPropagation()}
        >
          <div class="dialog-title">Player gruppieren mit „${this._playerName(s)}"</div>
          <div class="dialog-body">
            ${t.length === 0 ? h`<div class="msg">Keine gruppierbaren Player verfügbar.</div>` : t.map((r) => {
      const n = this._groupSelection.has(r.player_id);
      return h`
                    <div class="grp-item" @click=${() => this._onGroupToggle(r.player_id)}>
                      <ha-icon
                        class="grp-check ${n ? "checked" : ""}"
                        icon=${n ? "mdi:checkbox-marked" : "mdi:checkbox-blank-outline"}
                      ></ha-icon>
                      <span class="grp-name">${this._playerName(r)}</span>
                    </div>
                  `;
    })}
          </div>
          <div class="dialog-actions">
            <span class="grp-count">${i} ${"Player"}</span>
            <span class="spacer"></span>
            <button class="dialog-btn" @click=${() => this._closeGroupDialog()}>Abbrechen</button>
            <button class="dialog-btn primary" @click=${() => this._applyGroup()}>
              Gruppieren
            </button>
          </div>
        </div>
      </div>
    `;
  }
  // --- Tab: Playing ---
  _renderPlaying() {
    var o, c;
    const s = this._currentQueue, e = (s == null ? void 0 : s.current_item) ?? null, t = (s == null ? void 0 : s.state) === "playing", i = (e == null ? void 0 : e.duration) ?? 0, r = i > 0 ? Math.min(this._elapsed / i * 100, 100) : 0, n = this._imageUrl((e == null ? void 0 : e.image) ?? ((o = e == null ? void 0 : e.media_item) == null ? void 0 : o.image), 512), a = (s == null ? void 0 : s.shuffle_enabled) ?? !1, l = (s == null ? void 0 : s.repeat_mode) ?? "off";
    return h`
      <div class="playing-view">
        <!-- Cover -->
        <div class="cover-wrap">
          ${n ? h`<img class="cover" src=${n} alt="" />` : h`<div class="cover-placeholder"><ha-icon icon="mdi:music-note"></ha-icon></div>`}
        </div>

        <!-- Track info -->
        <div class="track-info">
          <div class="track-title">${((c = e == null ? void 0 : e.media_item) == null ? void 0 : c.name) ?? (e == null ? void 0 : e.name) ?? "—"}</div>
          ${this._artistLine(e) ? h`<div class="track-artist">${this._artistLine(e)}</div>` : d}
        </div>

        <!-- Progress -->
        <div class="progress-wrap">
          <span class="time">${this._formatTime(this._elapsed)}</span>
          <div class="progress-bar" @click=${(u) => this._onProgressClick(u, i)}>
            <div class="progress-fill" style="width:${r}%"></div>
          </div>
          <span class="time time-r">${i ? this._formatTime(i) : ""}</span>
        </div>

        <!-- Transport -->
        <div class="transport">
          <!-- Shuffle -->
          <button
            class="icon-btn side-btn ${a ? "active" : "dimmed"}"
            @click=${this._onShuffle}
            title="Shuffle"
          >
            <ha-icon icon="mdi:shuffle"></ha-icon>
          </button>

          <!-- Prev / Play-Pause / Next -->
          <button class="icon-btn skip-btn" @click=${this._onPrevious} title="Zurück">
            <ha-icon icon="mdi:skip-previous"></ha-icon>
          </button>
          <button
            class="icon-btn play-btn"
            @click=${this._onPlayPause}
            title=${t ? "Pause" : "Play"}
          >
            <ha-icon icon=${t ? "mdi:pause-circle" : "mdi:play-circle"}></ha-icon>
          </button>
          <button class="icon-btn skip-btn" @click=${this._onNext} title="Weiter">
            <ha-icon icon="mdi:skip-next"></ha-icon>
          </button>

          <!-- Repeat -->
          <button
            class="icon-btn side-btn ${l !== "off" ? "active" : "dimmed"}"
            @click=${this._onRepeat}
            title="Wiederholen"
          >
            <ha-icon icon=${l === "one" ? "mdi:repeat-once" : "mdi:repeat"}></ha-icon>
          </button>
        </div>
      </div>
    `;
  }
  // --- Tab: Queue ---
  _renderQueue() {
    const s = this._currentQueue, e = (s == null ? void 0 : s.current_index) ?? null;
    return this._queueItems.length ? h`
      <div class="queue-view">
        ${this._queueItems.map((t, i) => {
      const r = e !== null && i === e, n = e !== null && i < e, a = e !== null && i > e, l = this._dragOverIndex === i && this._dragIndex !== null;
      return h`
            <div
              class="q-item ${r ? "current" : ""} ${n ? "past" : ""} ${l ? "drag-over" : ""}"
              draggable=${a ? "true" : "false"}
              @click=${() => this._onQueueItemClick(i)}
              @dragstart=${(o) => this._onQueueDragStart(o, i)}
              @dragover=${(o) => this._onQueueDragOver(o, i)}
              @drop=${(o) => this._onQueueDrop(o, i)}
              @dragend=${() => this._onQueueDragEnd()}
            >
              ${r ? h`<ha-icon class="q-play-icn" icon="mdi:play"></ha-icon>` : h`<span class="q-num">${i + 1}</span>`}
              <span class="q-name">${t.name}</span>
              <span class="q-dur">${t.duration ? this._formatTime(t.duration) : ""}</span>
              ${a ? h`<button
                    class="q-remove"
                    title="Aus Warteschlange entfernen"
                    @click=${(o) => this._onRemoveQueueItem(o, t)}
                  >
                    <ha-icon icon="mdi:close"></ha-icon>
                  </button>` : d}
            </div>
          `;
    })}
      </div>
    ` : h`<div class="msg">Warteschlange ist leer.</div>`;
  }
  // --- Tab: Browse ---
  async _loadBrowse(s) {
    const e = s ?? "", t = this._browseCache.get(e);
    if (t) {
      this._browseItems = t, this._browseLoading = !1, this._browseError = null;
      return;
    }
    if (!this._backend) return;
    const i = ++this._browseGeneration;
    this._browseLoading = !0, this._browseError = null;
    try {
      const r = await this._backend.browse(s);
      if (this._browseGeneration !== i) return;
      const n = r.filter((a) => {
        var l;
        return a.name !== ".." && ((l = a.name) == null ? void 0 : l.trim()) !== "..";
      });
      this._browseCache.set(e, n), this._browseItems = n;
    } catch (r) {
      if (this._browseGeneration !== i) return;
      this._browseError = String(r);
    } finally {
      this._browseGeneration === i && (this._browseLoading = !1);
    }
  }
  async _onBrowseItem(s) {
    var i, r;
    const e = s, t = s.name || e.sort_name || s.item_id || "—";
    if (s.media_type === "search") {
      this._openSearch(s.path ?? null);
      return;
    }
    if (s.media_type === "folder") {
      this._browseStack = [
        ...this._browseStack,
        {
          path: s.path,
          name: t,
          image: this._itemImage(s) ?? void 0,
          uri: (r = (i = this._backend) == null ? void 0 : i.folderPlayUri) == null ? void 0 : r.call(i, s),
          mediaType: s.media_type
        }
      ], await this._loadBrowse(s.path);
      return;
    }
    if (_._NAV_TYPES.has(s.media_type) && s.uri) {
      this._browseStack = [
        ...this._browseStack,
        {
          path: s.uri,
          name: t,
          image: this._itemImage(s) ?? void 0,
          uri: s.uri,
          mediaType: s.media_type
        }
      ], await this._loadBrowse(s.uri);
      return;
    }
    s.uri && this._quickPlay(s, "play");
  }
  _quickPlay(s, e) {
    s.uri && this._playUri(s.uri, e);
  }
  /**
   * Spielt/reiht eine beliebige URI ein — Einzel-Item (F2) wie ganzer Container (F4)
   * nutzen dieselbe Pipeline: Tab-Wechsel, Toast-Texte, Refresh, Fehler-Toast.
   */
  _playUri(s, e) {
    if (!this._selectedPlayerId || !this._backend) return;
    const t = e === "play" ? "replace" : e;
    this._backend.playMedia(this._selectedPlayerId, s, t).then(() => this._refreshQueues()).catch((i) => this._showToast(String(i instanceof Error ? i.message : i))), e === "play" ? this._tab = "playing" : this._showToast(
      e === "next" ? "Als Nächstes hinzugefügt" : "Zur Warteschlange hinzugefügt"
    );
  }
  _showToast(s) {
    this._toast = s, clearTimeout(this._toastTimer), this._toastTimer = setTimeout(() => {
      this._toast = null;
    }, 2500);
  }
  async _onBrowseBack() {
    const s = [...this._browseStack];
    s.pop(), this._browseStack = s;
    const e = s[s.length - 1];
    e != null && e.search ? await this._loadSearch(e.search) : await this._loadBrowse(e == null ? void 0 : e.path);
  }
  // --- Suche (App-Kontext, z. B. Spotty) ---
  _openSearch(s) {
    s && (this._searchPath = s, this._searchValue = "", this._searchOpen = !0, this.updateComplete.then(() => {
      const e = this.renderRoot.querySelector(".search-input");
      e == null || e.focus();
    }));
  }
  _cancelSearch() {
    this._searchOpen = !1, this._searchValue = "", this._searchPath = null;
  }
  async _submitSearch() {
    const s = this._searchValue.trim(), e = this._searchPath;
    !s || !e || (this._searchOpen = !1, this._browseStack = [...this._browseStack, { path: void 0, name: `Suche: ${s}`, search: { path: e, term: s } }], await this._loadSearch({ path: e, term: s }));
  }
  async _loadSearch(s) {
    var t;
    if (!((t = this._backend) != null && t.search)) return;
    const e = ++this._browseGeneration;
    this._browseLoading = !0, this._browseError = null;
    try {
      const i = await this._backend.search(s.path, s.term);
      if (this._browseGeneration !== e) return;
      this._browseItems = i;
    } catch (i) {
      if (this._browseGeneration !== e) return;
      this._browseError = String(i instanceof Error ? i.message : i);
    } finally {
      this._browseGeneration === e && (this._browseLoading = !1);
    }
  }
  _renderBrowse() {
    var a;
    const s = this._browseStack.length === 0, e = ((a = this._browseStack[this._browseStack.length - 1]) == null ? void 0 : a.name) ?? "Browse", t = this._browseLayout, i = this._browseStack[this._browseStack.length - 1], r = !!(i != null && i.uri) && !this._browseLoading && !this._browseError && this._browseItems.length > 0 && // Nur wenn die geladene Liste aus abspielbaren Einträgen besteht (Tracks/Alben mit uri).
    // Schließt reine Navigations-Ordner aus (z. B. Spotty „Suchen"/„Genres", App-Wurzel),
    // deren Kinder selbst wieder uri-lose Ordner sind.
    this._browseItems.every((l) => !!l.uri), n = !this._selectedPlayerId;
    return h`
      <div class="browse-view">
        <!-- Breadcrumb / Back / Container-Aktionen / Layout-Toggle -->
        <div class="browse-header">
          ${this._searchOpen ? this._renderSearchBar() : h`
                ${s ? d : h` <button class="icon-btn back-btn" @click=${this._onBrowseBack}>
                      <ha-icon icon="mdi:arrow-left"></ha-icon>
                    </button>`}
                <span class="browse-title">${e}</span>
                <span class="browse-spacer"></span>
                ${r ? this._renderContainerActions(i.uri, n) : d}
                <button
                  class="icon-btn layout-btn"
                  title=${t === "grid" ? "Als Liste anzeigen" : "Als Raster anzeigen"}
                  @click=${() => this._toggleBrowseLayout(t)}
                >
                  <ha-icon icon=${t === "grid" ? "mdi:view-list" : "mdi:view-grid"}></ha-icon>
                </button>
              `}
        </div>

        <!-- Body: Loading / Error / Items -->
        ${this._browseLoading ? h`<div class="msg">Lade…</div>` : this._browseError ? h`<div class="msg error">Fehler: ${this._browseError}</div>` : this._browseItems.length === 0 ? h`<div class="msg">Keine Einträge.</div>` : t === "grid" ? this._renderBrowseGrid(s) : h`<div class="browse-list">
                    ${this._browseItems.map((l) => this._renderBrowseItem(l, s))}
                  </div>`}
      </div>
    `;
  }
  /** Such-Eingabezeile im Browse-Header (App-Kontext, z. B. Spotty). */
  _renderSearchBar() {
    return h`
      <ha-icon class="search-icon" icon="mdi:magnify"></ha-icon>
      <input
        class="search-input"
        type="search"
        .value=${this._searchValue}
        placeholder="Suchbegriff…"
        @input=${(s) => this._searchValue = s.target.value}
        @keydown=${(s) => {
      s.key === "Enter" ? this._submitSearch() : s.key === "Escape" && this._cancelSearch();
    }}
      />
      <button class="icon-btn" title="Suchen" @click=${this._submitSearch}>
        <ha-icon icon="mdi:magnify"></ha-icon>
      </button>
      <button class="icon-btn" title="Abbrechen" @click=${this._cancelSearch}>
        <ha-icon icon="mdi:close"></ha-icon>
      </button>
    `;
  }
  /** F4: Drei Knöpfe (Play/Als Nächstes/Zur Warteschlange) für den ganzen Container + Trenner. */
  _renderContainerActions(s, e) {
    const t = (r) => () => {
      e || this._playUri(s, r);
    }, i = (r) => e ? "Kein Player gewählt" : r;
    return h`
      <button
        class="bact"
        aria-label="Jetzt spielen"
        title=${i("Jetzt spielen")}
        ?disabled=${e}
        @click=${t("play")}
      >
        <ha-icon icon="mdi:play"></ha-icon>
      </button>
      <button
        class="bact"
        aria-label="Als Nächstes"
        title=${i("Als Nächstes")}
        ?disabled=${e}
        @click=${t("next")}
      >
        <ha-icon icon="mdi:playlist-play"></ha-icon>
      </button>
      <button
        class="bact"
        aria-label="Zur Warteschlange"
        title=${i("Zur Warteschlange")}
        ?disabled=${e}
        @click=${t("add")}
      >
        <ha-icon icon="mdi:playlist-plus"></ha-icon>
      </button>
      <span class="browse-header-divider"></span>
    `;
  }
  _toggleBrowseLayout(s) {
    this._browseViewOverride = s === "grid" ? "list" : "grid";
  }
  _renderBrowseGrid(s) {
    return h`
      <div class="browse-grid">
        ${this._browseItems.map((e) => {
      const t = this._browseVisual(e, s), i = e, r = e.name || i.sort_name || i.title || e.item_id || "—", n = i.artists, a = n != null && n.length ? n.map((o) => o.name).join(", ") : null, l = (o) => o.stopPropagation();
      return h`
            <div class="grid-tile" @click=${() => this._onBrowseItem(e)}>
              <div class="grid-art">
                ${this._renderVisual(t, "grid-art-vis")}
                ${e.uri ? h` <div class="grid-actions">
                      <button
                        class="bact"
                        title="Jetzt spielen"
                        @click=${(o) => {
        l(o), this._quickPlay(e, "play");
      }}
                      >
                        <ha-icon icon="mdi:play"></ha-icon>
                      </button>
                      <button
                        class="bact"
                        title="Als Nächstes"
                        @click=${(o) => {
        l(o), this._quickPlay(e, "next");
      }}
                      >
                        <ha-icon icon="mdi:playlist-play"></ha-icon>
                      </button>
                      <button
                        class="bact"
                        title="Zur Warteschlange"
                        @click=${(o) => {
        l(o), this._quickPlay(e, "add");
      }}
                      >
                        <ha-icon icon="mdi:playlist-plus"></ha-icon>
                      </button>
                    </div>` : d}
              </div>
              <div class="grid-name">${r}</div>
              ${a ? h`<div class="grid-sub">${a}</div>` : d}
            </div>
          `;
    })}
      </div>
    `;
  }
  _renderBrowseItem(s, e = !1) {
    const t = this._browseVisual(s, e), i = s.media_type === "folder", r = _._NAV_TYPES.has(s.media_type), n = s, a = s.name || n.sort_name || n.title || s.item_id || "—", l = n.artists, o = l != null && l.length ? l.map((u) => u.name).join(", ") : null, c = (u) => u.stopPropagation();
    return h`
      <div class="browse-item" @click=${() => this._onBrowseItem(s)}>
        <div class="browse-item-art">${this._renderVisual(t, "browse-art-vis")}</div>
        <div class="browse-item-info">
          <span class="browse-item-name">${a}</span>
          ${o ? h`<span class="browse-item-sub">${o}</span>` : d}
        </div>

        <!-- Hover-Aktionen (wie LMS-Material): play / next / add -->
        ${s.uri ? h`
              <div class="browse-item-actions">
                <button
                  class="bact"
                  title="Jetzt spielen"
                  @click=${(u) => {
      c(u), this._quickPlay(s, "play");
    }}
                >
                  <ha-icon icon="mdi:play"></ha-icon>
                </button>
                <button
                  class="bact"
                  title="Als Nächstes"
                  @click=${(u) => {
      c(u), this._quickPlay(s, "next");
    }}
                >
                  <ha-icon icon="mdi:playlist-play"></ha-icon>
                </button>
                <button
                  class="bact"
                  title="Zur Warteschlange"
                  @click=${(u) => {
      c(u), this._quickPlay(s, "add");
    }}
                >
                  <ha-icon icon="mdi:playlist-plus"></ha-icon>
                </button>
              </div>
            ` : d}
        ${i || r && !s.uri ? h`<ha-icon class="browse-chevron" icon="mdi:chevron-right"></ha-icon>` : d}
      </div>
    `;
  }
  // --- Icon-/Bild-Auflösung (Provider-Logos, Player-Typ) ---
  _normalizeMdi(s) {
    return Tt(s);
  }
  /** Provider-Domain → Logo-Visual, falls Manifest vorhanden. */
  _domainVisual(s) {
    if (!s) return null;
    const e = this._manifests.get(s);
    if (e != null && e.icon_svg_monochrome) return { kind: "svg", svg: e.icon_svg_monochrome };
    const t = this._normalizeMdi(e == null ? void 0 : e.icon);
    return t ? { kind: "mdi", icon: t } : null;
  }
  /** Führendes Player-Typ-Icon (#1): Squeezebox-/Provider-Logo vs. Geräte-Icon. */
  _playerVisual(s) {
    var t;
    if (s.provider === "universal_player") {
      const i = (o) => !!o && o !== "sendspin", r = s.output_protocols ?? [], n = (t = r.find(
        (o) => o.output_protocol_id === s.active_output_protocol
      )) == null ? void 0 : t.protocol_domain, a = i(n) ? n : r.map((o) => o.protocol_domain).find(i), l = this._domainVisual(a);
      if (l) return l;
    } else {
      const i = this._domainVisual(s.provider);
      if (i) return i;
    }
    if (/airplay/i.test(this._playerName(s)))
      return this._domainVisual("airplay") ?? { kind: "mdi", icon: "mdi:apple-airplay" };
    const e = this._normalizeMdi(s.icon);
    return e ? { kind: "mdi", icon: e } : { kind: "mdi", icon: "mdi:speaker" };
  }
  _itemImage(s) {
    return Ct(s);
  }
  /** Bild eines Browse-Items für Liste & Grid. isRoot → Provider-Logo erlaubt. */
  _browseVisual(s, e) {
    var r;
    if (e && s.media_type === "folder" && s.provider) {
      const n = this._domainVisual(s.provider);
      if (n) return n;
    }
    const t = this._imageUrl(this._itemImage(s));
    if (t) return { kind: "img", url: t };
    const i = s.media_type !== "folder" ? this._imageUrl((r = this._browseStack[this._browseStack.length - 1]) == null ? void 0 : r.image) : null;
    return i ? { kind: "img", url: i } : { kind: "mdi", icon: this._mediaTypeIcon(s.media_type) };
  }
  _renderVisual(s, e) {
    return s.kind === "svg" ? h`<span class="${e} vis-svg">${lt(s.svg)}</span>` : s.kind === "img" ? h`<img class="${e}" src=${s.url} alt="" />` : h`<ha-icon class="${e}" icon=${s.icon}></ha-icon>`;
  }
  _smartLayout() {
    return zt(this._browseItems);
  }
  get _browseLayout() {
    return this._browseViewOverride ?? this._smartLayout();
  }
  _mediaTypeIcon(s) {
    return {
      folder: "mdi:folder-music",
      artist: "mdi:account-music",
      album: "mdi:album",
      track: "mdi:music-note",
      playlist: "mdi:playlist-music",
      radio: "mdi:radio",
      podcast: "mdi:podcast",
      audiobook: "mdi:book-music",
      search: "mdi:magnify"
    }[s] ?? "mdi:music";
  }
  // --- Tab Bar (LMS-Material-style) ---
  // Immer das gefüllte Icon — aktiv/inaktiv nur per CSS-Opacity.
  // *-outline Varianten sind in HA's MDI-Set nicht zuverlässig vorhanden.
  _renderTabBar() {
    const s = [
      { id: "browse", label: "Browse", icon: "mdi:music-box-multiple" },
      { id: "playing", label: "Playing", icon: "mdi:music-note" },
      // Queue-Tab nur, wenn der gewählte Player eine volle Warteschlange hat (Degradations-UX).
      ...this._queueAvailable ? [{ id: "queue", label: "Queue", icon: "mdi:playlist-music" }] : []
    ];
    return h`
      <div class="tab-bar">
        ${s.map((e) => {
      const t = this._effectiveTab === e.id;
      return h`
            <button
              class="tab-btn ${t ? "active-nav" : "inactive-nav"}"
              @click=${() => this._onTabClick(e.id)}
            >
              ${t ? h`<div class="pill"></div>` : d}
              <ha-icon icon=${e.icon}></ha-icon>
              <span>${e.label}</span>
            </button>
          `;
    })}
      </div>
    `;
  }
  _onTabClick(s) {
    this._tab = s, s === "browse" && !this._browseItems.length && !this._browseLoading && this._loadBrowse(void 0);
  }
  // --- Helpers ---
  get _httpBase() {
    var s;
    return qt((s = this.config) == null ? void 0 : s.url);
  }
  _imageUrl(s, e = 256) {
    return Mt(s, this._httpBase, e);
  }
  _artistLine(s) {
    var t;
    const e = (t = s == null ? void 0 : s.media_item) == null ? void 0 : t.artists;
    return e != null && e.length ? e.map((i) => i.name).filter(Boolean).join(", ") : "";
  }
  _formatTime(s) {
    const e = Math.floor(s), t = Math.floor(e / 60), i = Math.floor(t / 60), r = String(e % 60).padStart(2, "0"), n = String(t % 60).padStart(2, "0");
    return i > 0 ? `${i}:${n}:${r}` : `${t}:${r}`;
  }
};
_._NAV_TYPES = /* @__PURE__ */ new Set([
  "folder",
  "album",
  "artist",
  "playlist",
  "podcast",
  "audiobook"
]);
_.styles = ct;
f([
  X({ attribute: !1 })
], _.prototype, "hass", 2);
f([
  X({ attribute: !1 })
], _.prototype, "config", 2);
f([
  m()
], _.prototype, "_connected", 2);
f([
  m()
], _.prototype, "_error", 2);
f([
  m()
], _.prototype, "_players", 2);
f([
  m()
], _.prototype, "_queues", 2);
f([
  m()
], _.prototype, "_queueItems", 2);
f([
  m()
], _.prototype, "_selectedPlayerId", 2);
f([
  m()
], _.prototype, "_elapsed", 2);
f([
  m()
], _.prototype, "_tab", 2);
f([
  m()
], _.prototype, "_playerMenuOpen", 2);
f([
  m()
], _.prototype, "_browseItems", 2);
f([
  m()
], _.prototype, "_browseLoading", 2);
f([
  m()
], _.prototype, "_browseStack", 2);
f([
  m()
], _.prototype, "_browseError", 2);
f([
  m()
], _.prototype, "_searchOpen", 2);
f([
  m()
], _.prototype, "_searchPath", 2);
f([
  m()
], _.prototype, "_searchValue", 2);
f([
  m()
], _.prototype, "_toast", 2);
f([
  m()
], _.prototype, "_groupDialogOpen", 2);
f([
  m()
], _.prototype, "_groupSelection", 2);
f([
  m()
], _.prototype, "_dragIndex", 2);
f([
  m()
], _.prototype, "_dragOverIndex", 2);
f([
  m()
], _.prototype, "_browseViewOverride", 2);
f([
  m()
], _.prototype, "_manifests", 2);
f([
  m()
], _.prototype, "_everConnected", 2);
_ = f([
  Ce("ha-mass-card")
], _);
window.customCards = window.customCards ?? [];
window.customCards.push({
  type: "ha-mass-card",
  name: "Music Assistant Card",
  description: "Player, Queue & Browse direkt vom Music-Assistant-Server (Now Playing, Gruppieren, Warteschlange).",
  preview: !1,
  documentationURL: "https://github.com/x-ingo/ha-mass-card"
});
console.info(
  `%c ha-mass-card %c v${Ut} `,
  "color:#fff;background:#03a9f4;border-radius:3px 0 0 3px;padding:2px 4px",
  "color:#fff;background:#555;border-radius:0 3px 3px 0;padding:2px 4px"
);
export {
  _ as HaMassCard
};
