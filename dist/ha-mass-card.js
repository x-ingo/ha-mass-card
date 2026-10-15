/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const G = globalThis, ce = G.ShadowRoot && (G.ShadyCSS === void 0 || G.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, he = Symbol(), pe = /* @__PURE__ */ new WeakMap();
let Se = class {
  constructor(e, t, s) {
    if (this._$cssResult$ = !0, s !== he) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = t;
  }
  get styleSheet() {
    let e = this.o;
    const t = this.t;
    if (ce && e === void 0) {
      const s = t !== void 0 && t.length === 1;
      s && (e = pe.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), s && pe.set(t, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const Re = (i) => new Se(typeof i == "string" ? i : i + "", void 0, he), Le = (i, ...e) => {
  const t = i.length === 1 ? i[0] : e.reduce((s, r, n) => s + ((a) => {
    if (a._$cssResult$ === !0) return a.cssText;
    if (typeof a == "number") return a;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + a + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(r) + i[n + 1], i[0]);
  return new Se(t, i, he);
}, Ne = (i, e) => {
  if (ce) i.adoptedStyleSheets = e.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
  else for (const t of e) {
    const s = document.createElement("style"), r = G.litNonce;
    r !== void 0 && s.setAttribute("nonce", r), s.textContent = t.cssText, i.appendChild(s);
  }
}, _e = ce ? (i) => i : (i) => i instanceof CSSStyleSheet ? ((e) => {
  let t = "";
  for (const s of e.cssRules) t += s.cssText;
  return Re(t);
})(i) : i;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: De, defineProperty: Be, getOwnPropertyDescriptor: He, getOwnPropertyNames: je, getOwnPropertySymbols: Ve, getPrototypeOf: We } = Object, k = globalThis, me = k.trustedTypes, Ge = me ? me.emptyScript : "", ee = k.reactiveElementPolyfillSupport, L = (i, e) => i, F = { toAttribute(i, e) {
  switch (e) {
    case Boolean:
      i = i ? Ge : null;
      break;
    case Object:
    case Array:
      i = i == null ? i : JSON.stringify(i);
  }
  return i;
}, fromAttribute(i, e) {
  let t = i;
  switch (e) {
    case Boolean:
      t = i !== null;
      break;
    case Number:
      t = i === null ? null : Number(i);
      break;
    case Object:
    case Array:
      try {
        t = JSON.parse(i);
      } catch {
        t = null;
      }
  }
  return t;
} }, ue = (i, e) => !De(i, e), fe = { attribute: !0, type: String, converter: F, reflect: !1, useDefault: !1, hasChanged: ue };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), k.litPropertyMetadata ?? (k.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let M = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ?? (this.l = [])).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, t = fe) {
    if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
      const s = Symbol(), r = this.getPropertyDescriptor(e, s, t);
      r !== void 0 && Be(this.prototype, e, r);
    }
  }
  static getPropertyDescriptor(e, t, s) {
    const { get: r, set: n } = He(this.prototype, e) ?? { get() {
      return this[t];
    }, set(a) {
      this[t] = a;
    } };
    return { get: r, set(a) {
      const l = r == null ? void 0 : r.call(this);
      n == null || n.call(this, a), this.requestUpdate(e, l, s);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? fe;
  }
  static _$Ei() {
    if (this.hasOwnProperty(L("elementProperties"))) return;
    const e = We(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(L("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(L("properties"))) {
      const t = this.properties, s = [...je(t), ...Ve(t)];
      for (const r of s) this.createProperty(r, t[r]);
    }
    const e = this[Symbol.metadata];
    if (e !== null) {
      const t = litPropertyMetadata.get(e);
      if (t !== void 0) for (const [s, r] of t) this.elementProperties.set(s, r);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t, s] of this.elementProperties) {
      const r = this._$Eu(t, s);
      r !== void 0 && this._$Eh.set(r, t);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(e) {
    const t = [];
    if (Array.isArray(e)) {
      const s = new Set(e.flat(1 / 0).reverse());
      for (const r of s) t.unshift(_e(r));
    } else e !== void 0 && t.push(_e(e));
    return t;
  }
  static _$Eu(e, t) {
    const s = t.attribute;
    return s === !1 ? void 0 : typeof s == "string" ? s : typeof e == "string" ? e.toLowerCase() : void 0;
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
    for (const s of t.keys()) this.hasOwnProperty(s) && (e.set(s, this[s]), delete this[s]);
    e.size > 0 && (this._$Ep = e);
  }
  createRenderRoot() {
    const e = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return Ne(e, this.constructor.elementStyles), e;
  }
  connectedCallback() {
    var e;
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(!0), (e = this._$EO) == null || e.forEach((t) => {
      var s;
      return (s = t.hostConnected) == null ? void 0 : s.call(t);
    });
  }
  enableUpdating(e) {
  }
  disconnectedCallback() {
    var e;
    (e = this._$EO) == null || e.forEach((t) => {
      var s;
      return (s = t.hostDisconnected) == null ? void 0 : s.call(t);
    });
  }
  attributeChangedCallback(e, t, s) {
    this._$AK(e, s);
  }
  _$ET(e, t) {
    var n;
    const s = this.constructor.elementProperties.get(e), r = this.constructor._$Eu(e, s);
    if (r !== void 0 && s.reflect === !0) {
      const a = (((n = s.converter) == null ? void 0 : n.toAttribute) !== void 0 ? s.converter : F).toAttribute(t, s.type);
      this._$Em = e, a == null ? this.removeAttribute(r) : this.setAttribute(r, a), this._$Em = null;
    }
  }
  _$AK(e, t) {
    var n, a;
    const s = this.constructor, r = s._$Eh.get(e);
    if (r !== void 0 && this._$Em !== r) {
      const l = s.getPropertyOptions(r), o = typeof l.converter == "function" ? { fromAttribute: l.converter } : ((n = l.converter) == null ? void 0 : n.fromAttribute) !== void 0 ? l.converter : F;
      this._$Em = r;
      const h = o.fromAttribute(t, l.type);
      this[r] = h ?? ((a = this._$Ej) == null ? void 0 : a.get(r)) ?? h, this._$Em = null;
    }
  }
  requestUpdate(e, t, s, r = !1, n) {
    var a;
    if (e !== void 0) {
      const l = this.constructor;
      if (r === !1 && (n = this[e]), s ?? (s = l.getPropertyOptions(e)), !((s.hasChanged ?? ue)(n, t) || s.useDefault && s.reflect && n === ((a = this._$Ej) == null ? void 0 : a.get(e)) && !this.hasAttribute(l._$Eu(e, s)))) return;
      this.C(e, t, s);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, t, { useDefault: s, reflect: r, wrapped: n }, a) {
    s && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(e) && (this._$Ej.set(e, a ?? t ?? this[e]), n !== !0 || a !== void 0) || (this._$AL.has(e) || (this.hasUpdated || s || (t = void 0), this._$AL.set(e, t)), r === !0 && this._$Em !== e && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(e));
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
    var s;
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
      e = this.shouldUpdate(t), e ? (this.willUpdate(t), (s = this._$EO) == null || s.forEach((r) => {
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
    (t = this._$EO) == null || t.forEach((s) => {
      var r;
      return (r = s.hostUpdated) == null ? void 0 : r.call(s);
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
M.elementStyles = [], M.shadowRootOptions = { mode: "open" }, M[L("elementProperties")] = /* @__PURE__ */ new Map(), M[L("finalized")] = /* @__PURE__ */ new Map(), ee == null || ee({ ReactiveElement: M }), (k.reactiveElementVersions ?? (k.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const N = globalThis, ge = (i) => i, K = N.trustedTypes, ye = K ? K.createPolicy("lit-html", { createHTML: (i) => i }) : void 0, Ae = "$lit$", $ = `lit$${Math.random().toFixed(9).slice(2)}$`, Ie = "?" + $, Fe = `<${Ie}>`, E = document, D = () => E.createComment(""), B = (i) => i === null || typeof i != "object" && typeof i != "function", de = Array.isArray, Ke = (i) => de(i) || typeof (i == null ? void 0 : i[Symbol.iterator]) == "function", te = `[ 	
\f\r]`, Q = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, be = /-->/g, ve = />/g, P = RegExp(`>|${te}(?:([^\\s"'>=/]+)(${te}*=${te}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), we = /'/g, xe = /"/g, Ee = /^(?:script|style|textarea|title)$/i, Ze = (i) => (e, ...t) => ({ _$litType$: i, strings: e, values: t }), c = Ze(1), T = Symbol.for("lit-noChange"), u = Symbol.for("lit-nothing"), $e = /* @__PURE__ */ new WeakMap(), S = E.createTreeWalker(E, 129);
function Te(i, e) {
  if (!de(i) || !i.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return ye !== void 0 ? ye.createHTML(e) : e;
}
const Je = (i, e) => {
  const t = i.length - 1, s = [];
  let r, n = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", a = Q;
  for (let l = 0; l < t; l++) {
    const o = i[l];
    let h, d, p = -1, y = 0;
    for (; y < o.length && (a.lastIndex = y, d = a.exec(o), d !== null); ) y = a.lastIndex, a === Q ? d[1] === "!--" ? a = be : d[1] !== void 0 ? a = ve : d[2] !== void 0 ? (Ee.test(d[2]) && (r = RegExp("</" + d[2], "g")), a = P) : d[3] !== void 0 && (a = P) : a === P ? d[0] === ">" ? (a = r ?? Q, p = -1) : d[1] === void 0 ? p = -2 : (p = a.lastIndex - d[2].length, h = d[1], a = d[3] === void 0 ? P : d[3] === '"' ? xe : we) : a === xe || a === we ? a = P : a === be || a === ve ? a = Q : (a = P, r = void 0);
    const m = a === P && i[l + 1].startsWith("/>") ? " " : "";
    n += a === Q ? o + Fe : p >= 0 ? (s.push(h), o.slice(0, p) + Ae + o.slice(p) + $ + m) : o + $ + (p === -2 ? l : m);
  }
  return [Te(i, n + (i[t] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), s];
};
class H {
  constructor({ strings: e, _$litType$: t }, s) {
    let r;
    this.parts = [];
    let n = 0, a = 0;
    const l = e.length - 1, o = this.parts, [h, d] = Je(e, t);
    if (this.el = H.createElement(h, s), S.currentNode = this.el.content, t === 2 || t === 3) {
      const p = this.el.content.firstChild;
      p.replaceWith(...p.childNodes);
    }
    for (; (r = S.nextNode()) !== null && o.length < l; ) {
      if (r.nodeType === 1) {
        if (r.hasAttributes()) for (const p of r.getAttributeNames()) if (p.endsWith(Ae)) {
          const y = d[a++], m = r.getAttribute(p).split($), b = /([.?@])?(.*)/.exec(y);
          o.push({ type: 1, index: n, name: b[2], strings: m, ctor: b[1] === "." ? Ye : b[1] === "?" ? et : b[1] === "@" ? tt : X }), r.removeAttribute(p);
        } else p.startsWith($) && (o.push({ type: 6, index: n }), r.removeAttribute(p));
        if (Ee.test(r.tagName)) {
          const p = r.textContent.split($), y = p.length - 1;
          if (y > 0) {
            r.textContent = K ? K.emptyScript : "";
            for (let m = 0; m < y; m++) r.append(p[m], D()), S.nextNode(), o.push({ type: 2, index: ++n });
            r.append(p[y], D());
          }
        }
      } else if (r.nodeType === 8) if (r.data === Ie) o.push({ type: 2, index: n });
      else {
        let p = -1;
        for (; (p = r.data.indexOf($, p + 1)) !== -1; ) o.push({ type: 7, index: n }), p += $.length - 1;
      }
      n++;
    }
  }
  static createElement(e, t) {
    const s = E.createElement("template");
    return s.innerHTML = e, s;
  }
}
function q(i, e, t = i, s) {
  var a, l;
  if (e === T) return e;
  let r = s !== void 0 ? (a = t._$Co) == null ? void 0 : a[s] : t._$Cl;
  const n = B(e) ? void 0 : e._$litDirective$;
  return (r == null ? void 0 : r.constructor) !== n && ((l = r == null ? void 0 : r._$AO) == null || l.call(r, !1), n === void 0 ? r = void 0 : (r = new n(i), r._$AT(i, t, s)), s !== void 0 ? (t._$Co ?? (t._$Co = []))[s] = r : t._$Cl = r), r !== void 0 && (e = q(i, r._$AS(i, e.values), r, s)), e;
}
class Xe {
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
    const { el: { content: t }, parts: s } = this._$AD, r = ((e == null ? void 0 : e.creationScope) ?? E).importNode(t, !0);
    S.currentNode = r;
    let n = S.nextNode(), a = 0, l = 0, o = s[0];
    for (; o !== void 0; ) {
      if (a === o.index) {
        let h;
        o.type === 2 ? h = new j(n, n.nextSibling, this, e) : o.type === 1 ? h = new o.ctor(n, o.name, o.strings, this, e) : o.type === 6 && (h = new it(n, this, e)), this._$AV.push(h), o = s[++l];
      }
      a !== (o == null ? void 0 : o.index) && (n = S.nextNode(), a++);
    }
    return S.currentNode = E, r;
  }
  p(e) {
    let t = 0;
    for (const s of this._$AV) s !== void 0 && (s.strings !== void 0 ? (s._$AI(e, s, t), t += s.strings.length - 2) : s._$AI(e[t])), t++;
  }
}
class j {
  get _$AU() {
    var e;
    return ((e = this._$AM) == null ? void 0 : e._$AU) ?? this._$Cv;
  }
  constructor(e, t, s, r) {
    this.type = 2, this._$AH = u, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = s, this.options = r, this._$Cv = (r == null ? void 0 : r.isConnected) ?? !0;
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
    e = q(this, e, t), B(e) ? e === u || e == null || e === "" ? (this._$AH !== u && this._$AR(), this._$AH = u) : e !== this._$AH && e !== T && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : Ke(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== u && B(this._$AH) ? this._$AA.nextSibling.data = e : this.T(E.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    var n;
    const { values: t, _$litType$: s } = e, r = typeof s == "number" ? this._$AC(e) : (s.el === void 0 && (s.el = H.createElement(Te(s.h, s.h[0]), this.options)), s);
    if (((n = this._$AH) == null ? void 0 : n._$AD) === r) this._$AH.p(t);
    else {
      const a = new Xe(r, this), l = a.u(this.options);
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
    let s, r = 0;
    for (const n of e) r === t.length ? t.push(s = new j(this.O(D()), this.O(D()), this, this.options)) : s = t[r], s._$AI(n), r++;
    r < t.length && (this._$AR(s && s._$AB.nextSibling, r), t.length = r);
  }
  _$AR(e = this._$AA.nextSibling, t) {
    var s;
    for ((s = this._$AP) == null ? void 0 : s.call(this, !1, !0, t); e !== this._$AB; ) {
      const r = ge(e).nextSibling;
      ge(e).remove(), e = r;
    }
  }
  setConnected(e) {
    var t;
    this._$AM === void 0 && (this._$Cv = e, (t = this._$AP) == null || t.call(this, e));
  }
}
class X {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, t, s, r, n) {
    this.type = 1, this._$AH = u, this._$AN = void 0, this.element = e, this.name = t, this._$AM = r, this.options = n, s.length > 2 || s[0] !== "" || s[1] !== "" ? (this._$AH = Array(s.length - 1).fill(new String()), this.strings = s) : this._$AH = u;
  }
  _$AI(e, t = this, s, r) {
    const n = this.strings;
    let a = !1;
    if (n === void 0) e = q(this, e, t, 0), a = !B(e) || e !== this._$AH && e !== T, a && (this._$AH = e);
    else {
      const l = e;
      let o, h;
      for (e = n[0], o = 0; o < n.length - 1; o++) h = q(this, l[s + o], t, o), h === T && (h = this._$AH[o]), a || (a = !B(h) || h !== this._$AH[o]), h === u ? e = u : e !== u && (e += (h ?? "") + n[o + 1]), this._$AH[o] = h;
    }
    a && !r && this.j(e);
  }
  j(e) {
    e === u ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class Ye extends X {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === u ? void 0 : e;
  }
}
class et extends X {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== u);
  }
}
class tt extends X {
  constructor(e, t, s, r, n) {
    super(e, t, s, r, n), this.type = 5;
  }
  _$AI(e, t = this) {
    if ((e = q(this, e, t, 0) ?? u) === T) return;
    const s = this._$AH, r = e === u && s !== u || e.capture !== s.capture || e.once !== s.once || e.passive !== s.passive, n = e !== u && (s === u || r);
    r && this.element.removeEventListener(this.name, this, s), n && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    var t;
    typeof this._$AH == "function" ? this._$AH.call(((t = this.options) == null ? void 0 : t.host) ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class it {
  constructor(e, t, s) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = s;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    q(this, e);
  }
}
const ie = N.litHtmlPolyfillSupport;
ie == null || ie(H, j), (N.litHtmlVersions ?? (N.litHtmlVersions = [])).push("3.3.3");
const st = (i, e, t) => {
  const s = (t == null ? void 0 : t.renderBefore) ?? e;
  let r = s._$litPart$;
  if (r === void 0) {
    const n = (t == null ? void 0 : t.renderBefore) ?? null;
    s._$litPart$ = r = new j(e.insertBefore(D(), n), n, void 0, t ?? {});
  }
  return r._$AI(i), r;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const A = globalThis;
let C = class extends M {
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
    return T;
  }
};
var Pe;
C._$litElement$ = !0, C.finalized = !0, (Pe = A.litElementHydrateSupport) == null || Pe.call(A, { LitElement: C });
const se = A.litElementPolyfillSupport;
se == null || se({ LitElement: C });
(A.litElementVersions ?? (A.litElementVersions = [])).push("4.2.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Me = (i) => (e, t) => {
  t !== void 0 ? t.addInitializer(() => {
    customElements.define(i, e);
  }) : customElements.define(i, e);
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const rt = { attribute: !0, type: String, converter: F, reflect: !1, hasChanged: ue }, nt = (i = rt, e, t) => {
  const { kind: s, metadata: r } = t;
  let n = globalThis.litPropertyMetadata.get(r);
  if (n === void 0 && globalThis.litPropertyMetadata.set(r, n = /* @__PURE__ */ new Map()), s === "setter" && ((i = Object.create(i)).wrapped = !0), n.set(t.name, i), s === "accessor") {
    const { name: a } = t;
    return { set(l) {
      const o = e.get.call(this);
      e.set.call(this, l), this.requestUpdate(a, o, i, !0, l);
    }, init(l) {
      return l !== void 0 && this.C(a, void 0, i, l), l;
    } };
  }
  if (s === "setter") {
    const { name: a } = t;
    return function(l) {
      const o = this[a];
      e.call(this, l), this.requestUpdate(a, o, i, !0, l);
    };
  }
  throw Error("Unsupported decorator location: " + s);
};
function Y(i) {
  return (e, t) => typeof t == "object" ? nt(i, e, t) : ((s, r, n) => {
    const a = r.hasOwnProperty(n);
    return r.constructor.createProperty(n, s), a ? Object.getOwnPropertyDescriptor(r, n) : void 0;
  })(i, e, t);
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function f(i) {
  return Y({ ...i, state: !0, attribute: !1 });
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const at = { CHILD: 2 }, ot = (i) => (...e) => ({ _$litDirective$: i, values: e });
class lt {
  constructor(e) {
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AT(e, t, s) {
    this._$Ct = e, this._$AM = t, this._$Ci = s;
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
class oe extends lt {
  constructor(e) {
    if (super(e), this.it = u, e.type !== at.CHILD) throw Error(this.constructor.directiveName + "() can only be used in child bindings");
  }
  render(e) {
    if (e === u || e == null) return this._t = void 0, this.it = e;
    if (e === T) return e;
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
const ct = ot(le), ht = Le`
  :host {
    display: block;
    --accent: var(--primary-color, #03a9f4);
    --text: var(--primary-text-color, #212121);
    --text-sec: var(--secondary-text-color, #727272);
    --bg: var(--card-background-color, #fff);
    --divider: var(--divider-color, rgba(0, 0, 0, 0.12));
    --hover: var(--secondary-background-color, rgba(0, 0, 0, 0.04));
    --on-accent: var(--text-primary-color, #fff);
    --line: color-mix(in srgb, var(--text) 10%, transparent);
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

  /* ── Header (Lyrion-Material-Toolbar, 48 px, Akzentfarbe) ── */
  .header {
    display: flex;
    align-items: center;
    padding: 0 8px 0 6px;
    gap: 4px;
    height: 48px;
    flex-shrink: 0;
    position: relative;
    z-index: 5;
    background: var(--accent);
    color: var(--on-accent);
  }
  ha-card.tab-playing .header {
    background: transparent;
    color: var(--text);
  }

  .player-area {
    flex: 1;
    min-width: 0;
    position: relative;
  }
  .player-btn {
    background: none;
    border: none;
    color: inherit;
    padding: 0 8px 0 4px;
    height: 44px;
    border-radius: 6px;
    cursor: default;
    display: flex;
    align-items: center;
    gap: 10px;
    max-width: 100%;
  }
  .player-btn.clickable {
    cursor: pointer;
  }
  .menu-icon {
    --mdc-icon-size: 24px;
    flex-shrink: 0;
    margin: 0 4px;
  }
  .player-name {
    font-size: 17px;
    font-weight: 500;
    color: inherit;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .player-menu {
    position: absolute;
    top: calc(100% + 2px);
    left: 0;
    background: var(--bg);
    color: var(--text);
    border: 1px solid var(--divider);
    border-radius: 8px;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.18);
    z-index: 100;
    min-width: 220px;
    overflow: hidden;
  }
  .player-menu-item {
    padding: 10px 16px;
    font-size: 14px;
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
    position: relative;
    flex-shrink: 0;
  }
  .hdr-btn {
    background: none;
    border: none;
    color: inherit;
    cursor: pointer;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    padding: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
  }
  .hdr-btn ha-icon {
    --mdc-icon-size: 24px;
  }
  .vol-btn {
    gap: 0;
  }
  .vol-pct {
    font-size: 9px;
    line-height: 9px;
    opacity: 0.8;
  }
  .hdr-play {
    background: var(--on-accent);
    color: var(--accent);
    width: 30px;
    height: 30px;
    margin-left: 4px;
  }
  .hdr-play ha-icon {
    --mdc-icon-size: 20px;
  }
  .vol-pop {
    position: absolute;
    top: calc(100% + 4px);
    right: -4px;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 14px;
    width: 220px;
    box-sizing: border-box;
    background: var(--bg);
    color: var(--text);
    border: 1px solid var(--divider);
    border-radius: 8px;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.18);
    z-index: 100;
  }
  .vol-pop ha-icon {
    --mdc-icon-size: 22px;
  }
  .vol-step {
    flex-shrink: 0;
    padding: 6px;
    color: var(--text);
  }
  .vol-pop input[type="range"] {
    flex: 1;
    min-width: 0;
    accent-color: var(--accent);
    cursor: pointer;
  }

  /* ── Tab content ── */
  .tab-content {
    flex: 1;
    min-height: 0;
    overflow: hidden;
    position: relative;
  }

  /* ── Playing view (Lyrion Material np-page) ── */
  .np-bgnd {
    position: absolute;
    inset: 0;
    overflow: hidden;
    pointer-events: none;
    z-index: 0;
  }
  .np-bgnd-cover {
    position: absolute;
    inset: -40px;
    background-size: cover;
    background-position: center;
    filter: blur(28px) saturate(1.2);
    opacity: 0.5;
  }
  ha-card.tab-playing .tab-content,
  ha-card.tab-playing .tab-bar {
    position: relative;
    z-index: 1;
  }
  /* Header mit Popovers (Player-Menü, Lautstärke) muss über dem Inhalt liegen. */
  ha-card.tab-playing .header {
    z-index: 10;
  }
  .playing-view {
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 4px 16px 0;
    gap: 6px;
    box-sizing: border-box;
  }
  .cover-area {
    flex: 1 1 0;
    min-height: 0;
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .cover {
    max-width: 100%;
    max-height: 100%;
    aspect-ratio: 1 / 1;
    height: 100%;
    width: auto;
    border-radius: 14px;
    object-fit: cover;
    box-shadow:
      0 0 0 3px color-mix(in srgb, var(--bg) 85%, transparent),
      0 4px 18px rgba(0, 0, 0, 0.25);
    display: block;
  }
  .cover-placeholder {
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
    text-align: center;
    flex-shrink: 0;
    min-width: 0;
  }
  .track-title {
    font-size: 22px;
    font-weight: 500;
    line-height: 28px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: var(--text);
  }
  .track-sub {
    font-size: 15px;
    line-height: 22px;
    color: color-mix(in srgb, var(--text) 75%, transparent);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .track-sub .pre {
    font-size: 12px;
    opacity: 0.8;
  }

  .np-pos {
    font-size: 12px;
    line-height: 14px;
    min-height: 14px;
    color: var(--text);
    flex-shrink: 0;
  }
  .progress-wrap {
    display: flex;
    align-items: center;
    gap: 8px;
    width: calc(100% + 16px);
    flex-shrink: 0;
  }
  .time {
    font-size: 13px;
    color: var(--text);
    flex-shrink: 0;
    min-width: 28px;
  }
  .time-r {
    text-align: right;
  }
  .progress-bar {
    flex: 1;
    height: 3px;
    border-radius: 2px;
    background: color-mix(in srgb, var(--accent) 25%, transparent);
    cursor: pointer;
    position: relative;
  }
  .progress-bar::before {
    /* größere Trefferfläche für Touch */
    content: "";
    position: absolute;
    inset: -12px 0;
  }
  .progress-fill {
    height: 100%;
    background: var(--accent);
    border-radius: 2px;
    transition: width 0.5s linear;
  }

  /* Transport — flache Icon-Buttons, großer runder Play/Pause (np-std-button) */
  .transport {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    padding: 0 8px 6px;
    box-sizing: border-box;
    flex-shrink: 0;
  }
  .icon-btn {
    background: none;
    border: none;
    cursor: pointer;
    padding: 6px;
    border-radius: 50%;
    color: inherit;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: background 0.15s;
  }
  .icon-btn:hover {
    background: var(--hover);
  }
  .skip-btn ha-icon {
    --mdc-icon-size: 32px;
  }
  .side-btn ha-icon {
    --mdc-icon-size: 24px;
  }
  .play-btn {
    background: var(--text);
    color: var(--bg);
    width: 44px;
    height: 44px;
    padding: 0;
  }
  .play-btn:hover {
    background: color-mix(in srgb, var(--text) 85%, transparent);
  }
  .play-btn ha-icon {
    --mdc-icon-size: 30px;
  }
  .side-btn.dimmed {
    opacity: 0.4;
  }

  /* ── Queue view (Lyrion Material: 70-px-Zeilen mit Cover) ── */
  .queue-view {
    height: 100%;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  .sub-toolbar {
    display: flex;
    align-items: center;
    gap: 2px;
    min-height: 48px;
    padding: 0 8px 0 10px;
    border-bottom: 1px solid var(--line);
    flex-shrink: 0;
    font-size: 14px;
    color: var(--text);
  }
  .sub-info {
    line-height: 18px;
  }
  .sub-info-2 {
    font-size: 13px;
    opacity: 0.75;
  }
  .sub-toolbar .icon-btn.off {
    opacity: 0.45;
  }
  .queue-list {
    flex: 1;
    overflow-y: auto;
  }
  .q-item {
    display: flex;
    align-items: center;
    gap: 6px;
    height: 70px;
    box-sizing: border-box;
    padding: 0 6px 0 10px;
    cursor: pointer;
    color: var(--text);
    border-bottom: 1px solid var(--line);
    position: relative;
  }
  .q-item:hover {
    background: var(--hover);
  }
  .q-item.current {
    background: color-mix(in srgb, var(--accent) 18%, transparent);
  }
  .q-item.current .q-name {
    font-weight: 700;
  }
  .q-item[draggable="true"] {
    cursor: grab;
  }
  .q-item.drag-over {
    box-shadow: inset 0 2px 0 var(--accent);
  }
  .q-art {
    position: relative;
    width: 56px;
    height: 56px;
    flex-shrink: 0;
    border-radius: 4px;
    background: var(--hover);
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .q-art img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    border-radius: 4px;
  }
  .q-art > ha-icon:not(.q-play-icn) {
    --mdc-icon-size: 28px;
    color: var(--text-sec);
  }
  .q-play-icn {
    --mdc-icon-size: 20px;
    position: absolute;
    top: 2px;
    right: 2px;
    color: var(--accent);
    background: var(--bg);
    border-radius: 50%;
  }
  .q-info {
    flex: 1;
    min-width: 0;
    line-height: 19px;
  }
  .q-name {
    font-size: 15px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .q-sub {
    font-size: 13px;
    opacity: 0.7;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .q-dur {
    font-size: 13px;
    flex-shrink: 0;
  }
  .q-remove,
  .q-remove-ph {
    width: 28px;
    height: 28px;
    flex-shrink: 0;
  }
  .q-remove {
    background: none;
    border: none;
    cursor: pointer;
    padding: 0;
    border-radius: 50%;
    color: var(--text-sec);
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .q-remove:hover {
    color: var(--error-color, #f44336);
    background: var(--hover);
  }
  .q-remove ha-icon {
    --mdc-icon-size: 18px;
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
    gap: 2px;
    padding: 0 8px 0 10px;
    border-bottom: 1px solid var(--line);
    min-height: 48px;
    flex-shrink: 0;
  }
  .back-btn ha-icon {
    --mdc-icon-size: 24px;
  }
  .browse-title {
    font-size: 22px;
    font-weight: 700;
    color: var(--text);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    padding: 0 4px;
  }
  .browse-list {
    flex: 1;
    overflow-y: auto;
  }
  .browse-item {
    display: flex;
    align-items: center;
    gap: 6px;
    height: 70px;
    box-sizing: border-box;
    padding: 0 6px 0 10px;
    cursor: pointer;
    font-size: 15px;
    color: var(--text);
    border-bottom: 1px solid var(--line);
  }
  .browse-item:hover {
    background: var(--hover);
  }
  .browse-item-art {
    width: 56px;
    height: 56px;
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
    --mdc-icon-size: 28px;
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
    font-size: 13px;
    opacity: 0.7;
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
  .item-more {
    color: var(--text-sec);
    flex-shrink: 0;
  }
  .item-more ha-icon {
    --mdc-icon-size: 22px;
  }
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
    bottom: 70px;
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

  /* ── Mini-Player (Fortschrittslinie + Titel • Künstler) ── */
  .mini-player {
    flex-shrink: 0;
    cursor: pointer;
    background: color-mix(in srgb, var(--text) 6%, var(--bg));
    color: var(--text);
  }
  .mini-progress {
    height: 3px;
    background: color-mix(in srgb, var(--accent) 25%, transparent);
  }
  .mini-fill {
    height: 100%;
    background: var(--accent);
    transition: width 0.5s linear;
  }
  .mini-text {
    font-size: 13px;
    line-height: 20px;
    text-align: center;
    padding: 0 12px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    opacity: 0.8;
  }

  /* ── Bottom-Navigation (52 px, Akzentfarbe, aktiver Tab als Pille) ── */
  .tab-bar {
    display: flex;
    height: 52px;
    background: var(--accent);
    color: var(--on-accent);
    flex-shrink: 0;
  }
  ha-card.tab-playing .tab-bar {
    background: transparent;
    color: var(--text);
  }
  .tab-btn {
    flex: 1;
    background: none;
    border: none;
    color: inherit;
    cursor: pointer;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 0 4px;
    gap: 1px;
    min-width: 0;
  }
  .tab-btn.inactive-nav {
    opacity: 0.6;
  }
  .tab-btn.inactive-nav:hover {
    opacity: 0.85;
  }
  .pill {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 56px;
    height: 24px;
    border-radius: 12px;
    transition: background 0.15s;
  }
  .pill ha-icon {
    --mdc-icon-size: 20px;
  }
  .tab-btn.active-nav .pill {
    background: color-mix(in srgb, currentColor 22%, transparent);
  }
  .tab-label {
    font-size: 12px;
    line-height: 16px;
    font-weight: 500;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .tab-btn.active-nav .tab-label {
    font-weight: 700;
  }

  /* ── Header: dimmed name + sync icon ── */
  .player-name.dimmed {
    opacity: 0.45;
  }
  .link-icon {
    --mdc-icon-size: 16px;
    color: inherit;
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
    color: inherit;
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
    grid-template-columns: repeat(auto-fill, minmax(104px, 1fr));
    gap: 6px 8px;
    padding: 6px 8px;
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
    border-radius: 4px;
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
    margin-top: 4px;
    font-size: 14px;
    color: var(--text);
    text-align: center;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .grid-sub {
    font-size: 12px;
    opacity: 0.7;
    text-align: center;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .grid-more {
    position: absolute;
    right: 4px;
    bottom: 4px;
    width: 28px;
    height: 28px;
    padding: 0;
    border: none;
    border-radius: 50%;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #fff;
    background: rgba(0, 0, 0, 0.5);
  }
  .grid-more ha-icon {
    --mdc-icon-size: 20px;
  }
`, re = 1e4, ut = 1e3, dt = 3e4;
class Ce {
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
    const s = String(++this.msgCounter), r = { message_id: s, command: e, args: t };
    return new Promise((n, a) => {
      if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
        a(new Error("Nicht mit Music Assistant verbunden"));
        return;
      }
      const l = setTimeout(() => {
        this.pending.delete(s) && a(new Error(`Timeout: '${e}' ohne Antwort (${re / 1e3}s)`));
      }, re);
      this.pending.set(s, { resolve: n, reject: a, timer: l });
      try {
        this.ws.send(JSON.stringify(r));
      } catch (o) {
        clearTimeout(l), this.pending.delete(s), a(o);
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
  getQueueItems(e, t = 500, s = 0) {
    return this.sendCommand("player_queues/items", { queue_id: e, limit: t, offset: s });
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
  playMedia(e, t, s = "play") {
    return this.sendCommand("player_queues/play_media", { queue_id: e, media: t, option: s });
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
  setMembers(e, t, s) {
    return this.sendCommand("players/cmd/set_members", {
      target_player: e,
      player_ids_to_add: t,
      player_ids_to_remove: s
    });
  }
  ungroup(e) {
    return this.sendCommand("players/cmd/ungroup", { player_id: e });
  }
  // --- Queue editing ---
  /** pos_shift: >0 = nach unten, <0 = nach oben, 0 = an den Anfang (als Nächstes). */
  moveQueueItem(e, t, s) {
    return this.sendCommand("player_queues/move_item", { queue_id: e, queue_item_id: t, pos_shift: s });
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
      const s = JSON.parse(t.data);
      this._handleMessage(s);
    }, e.onerror = () => {
      var t;
      this.lastError || (this.lastError = "WebSocket-Fehler"), (t = this.connectReject) == null || t.call(this, new Error("WebSocket error"));
    }, e.onclose = () => {
      var t;
      this.connected = !1, this._rejectAllPending("Verbindung unterbrochen"), (t = this.onStateChange) == null || t.call(this), this._scheduleReconnect();
    };
  }
  async _handleMessage(e) {
    var s, r;
    const t = e;
    if ("server_version" in t) {
      this.serverInfo = t, this.token ? await this._authenticate(this.token) : (this.reconnectAttempts = 0, this.lastError = null, this.connected = !0, (s = this.onStateChange) == null || s.call(this), (r = this.connectResolve) == null || r.call(this, this.serverInfo), this.connectResolve = null);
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
    const t = String(++this.msgCounter), s = {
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
      }), this.ws.send(JSON.stringify(s));
    });
  }
  _scheduleReconnect() {
    if (this.reconnectTimer || this.authFailed) return;
    const e = Math.min(dt, ut * 2 ** this.reconnectAttempts) + Math.random() * 500;
    this.reconnectAttempts++, this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null, this.connectPromise = null, this.connect();
    }, e);
  }
}
class pt {
  constructor(e, t) {
    this.handlers = [], this.client = new Ce(e, t), this.client.onStateChange = () => {
      var s;
      return (s = this.onStateChange) == null ? void 0 : s.call(this);
    }, this.unsubInner = this.client.onEvent((s) => this._translate(s));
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
  playMedia(e, t, s) {
    return this.client.playMedia(e, t, s);
  }
  // --- Queue-Editing ---
  moveQueueItem(e, t, s) {
    return this.client.moveQueueItem(e, t, s);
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
  setMembers(e, t, s) {
    return this.client.setMembers(e, t, s);
  }
  ungroup(e) {
    return this.client.ungroup(e);
  }
}
const z = "lms-ha:", I = (i) => `${z}${i}`, x = (i) => i.startsWith(z) ? i.slice(z.length) : i, Z = "lmsmedia:", ke = 5e3, _t = 200, mt = "tags:acdgKlNuxJ";
function R(i, e) {
  return Z + JSON.stringify([i, e]);
}
function ne(i) {
  if (!i || !i.startsWith(Z)) return null;
  try {
    const [e, t] = JSON.parse(i.slice(Z.length));
    return { contentType: String(e), contentId: String(t) };
  } catch {
    return null;
  }
}
const ae = (i) => !!i && i.startsWith(Z);
function ft(i) {
  switch (i) {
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
function gt(i) {
  return i === "channel" || i === "url" ? "radio" : "track";
}
function yt(i, e) {
  const t = !!i.can_expand, s = !!i.can_play;
  if (!t && !s) return null;
  const r = R(i.media_content_type, i.media_content_id), n = Oe(i.thumbnail, e), a = n ? { type: "thumb", path: n, provider: "", remotely_accessible: !0 } : void 0;
  let l;
  t && s ? l = ft(i.media_class) : t ? l = "folder" : l = gt(i.media_class);
  const o = { media_type: l, item_id: i.media_content_id, name: i.title, image: a };
  return l === "folder" ? o.path = r : o.uri = r, o;
}
function qe(i) {
  if (!i) return null;
  const e = /^\/imageproxy\/([^/]+)/.exec(i);
  if (e)
    try {
      const t = decodeURIComponent(e[1]);
      if (t.startsWith("http")) return t;
    } catch {
    }
  return i.startsWith("http") ? i : null;
}
function bt(i, e) {
  const t = String(i.id ?? ""), s = i.name ?? i.text ?? "", r = "app-" + e, n = qe(i.image ?? i.icon), a = n ? { type: "thumb", path: n, provider: "", remotely_accessible: !0 } : void 0, l = typeof i.url == "string" ? i.url : void 0;
  if (i.type === "search")
    return { media_type: "search", item_id: t, name: s, image: a, path: R(r, t) };
  if (i.isaudio && l)
    return { media_type: "track", item_id: t, name: s, image: a, uri: R("music", l) };
  if (i.hasitems) {
    const o = { media_type: "folder", item_id: t, name: s, image: a, path: R(r, t) };
    return l && (o.uri = R("music", l)), o;
  }
  return null;
}
const U = {
  TURN_ON: 128,
  TURN_OFF: 256,
  VOLUME_SET: 4,
  VOLUME_MUTE: 8,
  GROUPING: 524288
};
function vt(i) {
  const e = [];
  return i & U.TURN_ON && i & U.TURN_OFF && e.push("power"), i & U.VOLUME_SET && e.push("volume_set"), i & U.VOLUME_MUTE && e.push("volume_mute"), i & U.GROUPING && e.push("set_members"), e;
}
function ze(i) {
  switch (i) {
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
function wt(i) {
  return i === "one" || i === "all" ? i : "off";
}
function Oe(i, e) {
  return typeof i != "string" || !i ? null : i.startsWith("http") ? i : `${e}${i}`;
}
const J = (i) => typeof i == "number" && !Number.isNaN(i) ? i : null;
function xt(i, e = [], t = !1) {
  const s = i.attributes, r = vt(J(s.supported_features) ?? 0);
  t && r.push("queue");
  const n = r.includes("power"), a = J(s.volume_level), o = (Array.isArray(s.group_members) ? s.group_members : []).filter((d) => d !== i.entity_id).map(I), h = e.filter((d) => d !== i.entity_id).map(I);
  return {
    player_id: I(i.entity_id),
    name: s.friendly_name ?? i.entity_id,
    display_name: s.friendly_name ?? i.entity_id,
    icon: typeof s.icon == "string" ? s.icon : void 0,
    type: "player",
    provider: "squeezebox",
    available: i.state !== "unavailable",
    powered: n ? i.state !== "off" : null,
    volume_level: a === null ? null : Math.round(a * 100),
    volume_muted: typeof s.is_volume_muted == "boolean" ? s.is_volume_muted : null,
    playback_state: ze(i.state),
    active_source: null,
    supported_features: r,
    group_members: o,
    can_group_with: h,
    synced_to: null
  };
}
function $t(i, e) {
  const t = i.attributes, s = ze(i.state), r = Oe(t.entity_picture, e), n = r ? { type: "thumb", path: r, provider: "", remotely_accessible: !0 } : void 0, a = t.media_title, l = t.media_artist, o = t.media_album_name, h = J(t.media_duration), d = a ? {
    queue_id: I(i.entity_id),
    queue_item_id: "current",
    name: a,
    duration: h,
    media_item: {
      name: a,
      artists: l ? [{ item_id: "", provider: "squeezebox", name: l, media_type: "artist" }] : void 0,
      album: o ? { item_id: "", provider: "squeezebox", name: o, media_type: "album" } : void 0,
      image: n,
      media_type: "track"
    },
    image: n
  } : null, p = J(t.media_position) ?? 0, y = Date.parse(String(t.media_position_updated_at ?? "")) || Date.now(), m = s === "playing" ? p + (Date.now() - y) / 1e3 : p, b = t.query_result, v = Array.isArray(b == null ? void 0 : b.playlist_loop) ? b.playlist_loop : null, w = b == null ? void 0 : b.playlist_cur_index, Ue = v && w != null && w !== "" ? Number(w) : null;
  return {
    queue_id: I(i.entity_id),
    active: !0,
    display_name: t.friendly_name ?? i.entity_id,
    available: i.state !== "unavailable",
    items: (v == null ? void 0 : v.length) ?? 0,
    shuffle_enabled: t.shuffle === !0,
    repeat_mode: wt(t.repeat),
    current_index: Ue,
    elapsed_time: m,
    elapsed_time_last_updated: Date.now() / 1e3,
    playback_speed: 1,
    state: s,
    current_item: d,
    next_item: null
  };
}
function kt(i, e) {
  const t = i, s = Array.isArray(t == null ? void 0 : t.playlist_loop) ? t.playlist_loop : null;
  if (!s) return { items: [], currentIndex: null };
  const r = I(e), n = s.map((o, h) => {
    const d = o.title || o.url || "—", p = o.artist, y = o.album, m = o.duration, b = qe(o.artwork_url), v = b ? { type: "thumb", path: b, provider: "", remotely_accessible: !0 } : void 0, w = typeof m == "number" ? m : typeof m == "string" && parseFloat(m) || null;
    return {
      queue_id: r,
      queue_item_id: String(h),
      name: d,
      duration: w,
      media_item: {
        name: d,
        artists: p ? [{ item_id: "", provider: "squeezebox", name: p, media_type: "artist" }] : void 0,
        album: y ? { item_id: "", provider: "squeezebox", name: y, media_type: "album" } : void 0,
        image: v,
        media_type: "track"
      },
      image: v
    };
  }), a = t == null ? void 0 : t.playlist_cur_index, l = a != null && a !== "" ? Number(a) : null;
  return { items: n, currentIndex: l };
}
function Pt(i) {
  if (!i) return "∅";
  const e = i.attributes;
  return [
    i.state,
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
    Qe(e.query_result)
  ].join("|");
}
function Qe(i) {
  const e = i;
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
    let s = null;
    if (this._rawQueryPending) {
      const o = this._rawQueryPending, h = (a = e.states[o.entityId]) == null ? void 0 : a.attributes.query_result;
      h && Array.isArray(h.loop_loop) && this._qrSig(h) !== o.sig && (this._rawQueryPending = null, clearTimeout(o.timer), s = o.entityId, o.resolve(h));
    }
    let r = !1;
    const n = [];
    for (const o of this.entityIds) {
      const h = Pt(e.states[o]);
      this._signatures.get(o) !== h && (this._signatures.set(o, h), r = !0);
      const d = Qe((l = e.states[o]) == null ? void 0 : l.attributes.query_result);
      this._queueSignatures.get(o) !== d && (this._queueSignatures.set(o, d), o !== s && n.push(o));
    }
    if (!t) {
      r && (this._emit({ kind: "players" }), this._emit({ kind: "queues" }));
      for (const o of n)
        this._emit({ kind: "queue-items", playerId: I(o) });
    }
  }
  /**
   * Merkt sich die LMS-Entity des gewählten Players (für Browse) und steuert den Queue-Poll:
   * Wechsel auf einen LMS-Player → sofort frische Queue anstoßen + 5-s-Poll starten; Wechsel
   * weg (MA/null) → Poll stoppen. MA-IDs ergeben `null`. Bei gleicher Entity passiert nichts.
   */
  setActivePlayer(e) {
    const t = e != null && e.startsWith(z) ? x(e) : null;
    t !== this._activeEntityId && (this._activeEntityId = t, this._stopQueuePoll(), t && this._queueCapable(t) && (this._requestQueue(t), this._queuePollTimer = setInterval(() => this._requestQueue(t), ke)));
  }
  _stopQueuePoll() {
    this._queuePollTimer && (clearInterval(this._queuePollTimer), this._queuePollTimer = void 0);
  }
  /** Frische volle Queue anstoßen — Ergebnis landet asynchron im Attribut `query_result`. */
  _requestQueue(e) {
    this._sqz(e, "call_query", "status", ["0", "999", mt]);
  }
  /** Billiger Fingerabdruck eines query_result (Suchergebnis), um „neu" von „alt" zu trennen. */
  _qrSig(e) {
    var s;
    if (!e) return "∅";
    const t = Array.isArray(e.loop_loop) ? e.loop_loop : null;
    return `${e.count}|${e.title ?? ""}|${t ? t.length : -1}|${((s = t == null ? void 0 : t[0]) == null ? void 0 : s.id) ?? ""}`;
  }
  /**
   * Rohe `call_query`-Abfrage, deren Ergebnis im geteilten `query_result`-Attribut landet.
   * Da der Queue-Poll dasselbe Attribut nutzt, wird er für die Dauer ausgesetzt; das Ergebnis
   * wird über die nächste `updateHass`-Änderung (anderer Fingerabdruck) aufgelöst.
   */
  _rawQuery(e, t, s) {
    var l, o, h;
    this._rawQueryPending && (clearTimeout(this._rawQueryPending.timer), this._rawQueryPending.reject(new Error("Abfrage abgebrochen")), this._rawQueryPending = null);
    const r = !!this._queuePollTimer;
    this._stopQueuePoll();
    const n = this._qrSig(
      (h = (o = (l = this._hass) == null ? void 0 : l.states) == null ? void 0 : o[e]) == null ? void 0 : h.attributes.query_result
    ), a = () => {
      const d = this._activeEntityId;
      r && d && this._queueCapable(d) && !this._queuePollTimer && (this._requestQueue(d), this._queuePollTimer = setInterval(() => this._requestQueue(d), ke));
    };
    return new Promise((d, p) => {
      const y = setTimeout(() => {
        var m;
        ((m = this._rawQueryPending) == null ? void 0 : m.timer) === y && (this._rawQueryPending = null), a(), p(new Error("Zeitüberschreitung bei der Abfrage."));
      }, 8e3);
      this._rawQueryPending = {
        entityId: e,
        sig: n,
        resolve: (m) => {
          a(), d(m);
        },
        reject: (m) => {
          a(), p(m);
        },
        timer: y
      }, this._sqz(e, "call_query", t, s).catch((m) => {
        var b;
        ((b = this._rawQueryPending) == null ? void 0 : b.timer) === y && (this._rawQueryPending = null), clearTimeout(y), a(), p(m);
      });
    });
  }
  // --- Daten ---
  _states() {
    var t;
    const e = (t = this._hass) == null ? void 0 : t.states;
    return e ? this.entityIds.map((s) => e[s]).filter((s) => !!s && s.state !== "unavailable") : [];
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
    var s, r, n, a, l, o;
    const t = (n = (r = (s = this._hass) == null ? void 0 : s.entities) == null ? void 0 : r[e]) == null ? void 0 : n.platform;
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
    const t = x(e), s = (a = (n = (r = this._hass) == null ? void 0 : r.states) == null ? void 0 : n[t]) == null ? void 0 : a.attributes.query_result;
    return kt(s, t).items;
  }
  // MA-spezifisch (Provider-Logos) — für LMS irrelevant.
  async getProviderManifests() {
    return [];
  }
  /** Entity für Browse: gewählter LMS-Player, sonst erste verfügbare (Library ist serverweit). */
  _browseEntityId() {
    var t, s;
    const e = (t = this._hass) == null ? void 0 : t.states;
    return e ? this._activeEntityId && e[this._activeEntityId] ? this._activeEntityId : ((s = this._states()[0]) == null ? void 0 : s.entity_id) ?? null : null;
  }
  // Browse über die HA-WS (media_player/browse_media). Wurzel = ohne content_id/-type →
  // Favorites/Apps/Radios + Library; Apps enthalten u.a. die LMS-Spotify-App "Spotty".
  // (Paging > browse_limit/1000 wird hier noch nicht behandelt — Residuum aus Phase 0 §R3.)
  async browse(e) {
    const t = this._browseEntityId();
    if (!t) return [];
    const s = ne(e);
    if (s && s.contentType.startsWith("app-"))
      return this._rawBrowse(t, s.contentType.slice(4), s.contentId);
    const r = { type: "media_player/browse_media", entity_id: t };
    s && (r.media_content_id = s.contentId, r.media_content_type = s.contentType);
    const n = await this._ws(r);
    return ((n == null ? void 0 : n.children) ?? []).map((a) => yt(a, this._origin)).filter((a) => a !== null);
  }
  /** Suche im App-Kontext: Roh-Browse des Such-Knotens mit `search:<term>`. */
  async search(e, t) {
    const s = this._browseEntityId(), r = ne(e);
    return !s || !r || !r.contentType.startsWith("app-") ? [] : this._rawBrowse(s, r.contentType.slice(4), r.contentId, t.trim());
  }
  /** Rohes App-Menü über `<appCmd> items 0 N [item_id:…] [search:…] want_url:1`. */
  async _rawBrowse(e, t, s, r) {
    const n = ["items", "0", String(_t), "want_url:1"];
    s && n.push("item_id:" + s), r && n.push("search:" + r);
    const a = await this._rawQuery(e, t, n);
    return (Array.isArray(a == null ? void 0 : a.loop_loop) ? a.loop_loop : []).map((o) => bt(o, t)).filter((o) => o !== null);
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
    const s = this._hass;
    return s != null && s.callService ? s.callService("media_player", e, t).then(() => {
    }) : Promise.resolve();
  }
  _ws(e) {
    const t = this._hass;
    return t != null && t.callWS ? t.callWS(e) : Promise.reject(new Error("hass.callWS nicht verfügbar"));
  }
  /** squeezebox.call_query (lesend, Ergebnis → query_result) bzw. call_method (schreibend). */
  _sqz(e, t, s, r) {
    const n = this._hass;
    return n != null && n.callService ? n.callService("squeezebox", t, { entity_id: e, command: s, parameters: r }).then(() => {
    }) : Promise.resolve();
  }
  _entityData(e, t = {}) {
    return { entity_id: x(e), ...t };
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
    const s = x(e);
    await this._sqz(s, "call_method", "playlist", ["index", String(t)]), this._requestQueue(s);
  }
  // media_player.play_media mit media_content_id/-type aus dem (kodierten) Browse-uri.
  // enqueue ∈ play|replace|next|add → 1:1 auf HAs MediaPlayerEnqueue.
  async playMedia(e, t, s) {
    const r = ne(t);
    if (!r) throw new Error("Ungültige LMS-Medien-ID.");
    const n = x(e);
    await this._call("play_media", {
      entity_id: n,
      media_content_id: r.contentId,
      media_content_type: r.contentType,
      enqueue: s
    }), this._requestQueue(n), setTimeout(() => this._requestQueue(n), 1200);
  }
  // --- Queue-Editing (squeezebox.call_method playlist …) ---
  // queue_item_id = Quell-Index (siehe parseQueueLoop); Ziel = Quelle + posShift.
  async moveQueueItem(e, t, s) {
    const r = x(e), n = Number(t), a = n + s;
    await this._sqz(r, "call_method", "playlist", ["move", String(n), String(a)]), this._requestQueue(r);
  }
  async deleteQueueItem(e, t) {
    const s = x(e);
    await this._sqz(s, "call_method", "playlist", ["delete", String(Number(t))]), this._requestQueue(s);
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
  async setMembers(e, t, s) {
    const r = [];
    for (const n of s) r.push(this._call("unjoin", { entity_id: x(n) }));
    t.length && r.push(
      this._call("join", {
        entity_id: x(e),
        group_members: t.map(x)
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
    return e.startsWith(z) ? this.lms : this.ma;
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
    for (const s of this._all) (t = s.updateHass) == null || t.call(s, e);
  }
  setActivePlayer(e) {
    var t;
    this._activePlayerId = e;
    for (const s of this._all) (t = s.setActivePlayer) == null || t.call(s, e);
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
    const t = await Promise.allSettled(this._all.map(e)), s = [];
    for (const r of t) r.status === "fulfilled" && s.push(...r.value);
    return s;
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
    const s = !!((n = this._activePlayerId) != null && n.startsWith(z)) ? this.lms ?? this.ma : this.ma ?? this.lms;
    return (s == null ? void 0 : s.browse(e)) ?? Promise.resolve([]);
  }
  // F4: Play-URI eines Ordner-Containers — an die Quelle des Items (per Pfad-Präfix) routen.
  folderPlayUri(e) {
    var s;
    const t = ae(e.path) ? this.lms : this.ma;
    return (s = t == null ? void 0 : t.folderPlayUri) == null ? void 0 : s.call(t, e);
  }
  // App-Suche — an die Quelle des Such-Knotens (per Pfad-Präfix) routen.
  search(e, t) {
    var r;
    const s = ae(e) ? this.lms : this.ma;
    return ((r = s == null ? void 0 : s.search) == null ? void 0 : r.call(s, e, t)) ?? Promise.resolve([]);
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
    var s;
    return ((s = this._route(e)) == null ? void 0 : s.seek(e, t)) ?? Promise.resolve();
  }
  setShuffle(e, t) {
    var s;
    return ((s = this._route(e)) == null ? void 0 : s.setShuffle(e, t)) ?? Promise.resolve();
  }
  setRepeat(e, t) {
    var s;
    return ((s = this._route(e)) == null ? void 0 : s.setRepeat(e, t)) ?? Promise.resolve();
  }
  playIndex(e, t) {
    var s;
    return ((s = this._route(e)) == null ? void 0 : s.playIndex(e, t)) ?? Promise.resolve();
  }
  playMedia(e, t, s) {
    var r;
    return ((r = this._route(e)) == null ? void 0 : r.playMedia(e, t, s)) ?? Promise.resolve();
  }
  // --- Queue-Editing ---
  moveQueueItem(e, t, s) {
    var r;
    return ((r = this._route(e)) == null ? void 0 : r.moveQueueItem(e, t, s)) ?? Promise.resolve();
  }
  deleteQueueItem(e, t) {
    var s;
    return ((s = this._route(e)) == null ? void 0 : s.deleteQueueItem(e, t)) ?? Promise.resolve();
  }
  // --- Player ---
  setVolume(e, t) {
    var s;
    return ((s = this._route(e)) == null ? void 0 : s.setVolume(e, t)) ?? Promise.resolve();
  }
  setMuted(e, t) {
    var s;
    return ((s = this._route(e)) == null ? void 0 : s.setMuted(e, t)) ?? Promise.resolve();
  }
  setPower(e, t) {
    var s;
    return ((s = this._route(e)) == null ? void 0 : s.setPower(e, t)) ?? Promise.resolve();
  }
  setMembers(e, t, s) {
    var r;
    return ((r = this._route(e)) == null ? void 0 : r.setMembers(e, t, s)) ?? Promise.resolve();
  }
  ungroup(e) {
    var t;
    return ((t = this._route(e)) == null ? void 0 : t.ungroup(e)) ?? Promise.resolve();
  }
}
const W = {
  POWER: "power",
  SET_MEMBERS: "set_members",
  /** Synthetisch (nicht von MA): Player bietet eine vollständige, editierbare Warteschlange.
   *  MA immer; LMS nur bei squeezebox-Entities. Steuert die Sichtbarkeit des Queue-Tabs. */
  QUEUE: "queue"
};
var It = Object.defineProperty, Et = Object.getOwnPropertyDescriptor, V = (i, e, t, s) => {
  for (var r = s > 1 ? void 0 : s ? Et(e, t) : e, n = i.length - 1, a; n >= 0; n--)
    (a = i[n]) && (r = (s ? a(e, t, r) : a(r)) || r);
  return s && r && It(e, t, r), r;
};
let O = class extends C {
  constructor() {
    super(...arguments), this._players = [], this._loadError = null, this._loadedKey = null, this._computeLabel = (i) => ({
      url: "Music-Assistant-URL (WebSocket, optional)",
      token: "API-Token",
      player_id: "Standard-Player (optional)",
      ha_players: "LMS-/HA-Player (optional)",
      height: "Höhe"
    })[i.name] ?? i.name, this._computeHelper = (i) => {
      var e;
      return {
        url: "z. B. ws://192.168.2.102:8095/ws — leer lassen für reinen LMS-/HA-Betrieb",
        token: "Aus MA: Einstellungen → Authentifizierung → Token erstellen",
        player_id: this._players.length || !((e = this._config) != null && e.url) ? "Player, der beim Laden vorausgewählt wird" : this._loadError ? `Player-Liste nicht ladbar (${this._loadError}) — ID manuell eingeben` : "Verbinde…",
        ha_players: "media_player-Entities (z. B. LMS/squeezebox), die zusätzlich zu MA gesteuert werden"
      }[i.name];
    };
  }
  setConfig(i) {
    this._config = i, this._scheduleLoadPlayers();
  }
  disconnectedCallback() {
    super.disconnectedCallback(), clearTimeout(this._loadTimer);
  }
  // --- Schema (dynamisch, wegen Player-Optionen) ---
  _schema() {
    const i = this._players.length ? {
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
      i,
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
    const i = (r = this._config) == null ? void 0 : r.url, e = (n = this._config) == null ? void 0 : n.token;
    if (!i) {
      this._players = [], this._loadedKey = null;
      return;
    }
    const t = `${i}|${e ?? ""}`;
    if (t === this._loadedKey) return;
    this._loadedKey = t, this._loadError = null;
    const s = new Ce(i, e);
    try {
      await s.connect(), this._players = await s.getPlayers();
    } catch (a) {
      this._players = [], this._loadError = String(a instanceof Error ? a.message : a);
    } finally {
      s.disconnect();
    }
    this.requestUpdate();
  }
  // --- Änderungen zurückmelden ---
  _valueChanged(i) {
    i.stopPropagation();
    const e = i.detail.value, t = {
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
    return this._config ? c`
      <ha-form
        .hass=${this.hass}
        .data=${this._config}
        .schema=${this._schema()}
        .computeLabel=${this._computeLabel}
        .computeHelper=${this._computeHelper}
        @value-changed=${this._valueChanged}
      ></ha-form>
    ` : u;
  }
};
V([
  Y({ attribute: !1 })
], O.prototype, "hass", 2);
V([
  f()
], O.prototype, "_config", 2);
V([
  f()
], O.prototype, "_players", 2);
V([
  f()
], O.prototype, "_loadError", 2);
O = V([
  Me("ha-mass-card-editor")
], O);
function Tt(i) {
  return i ? i.startsWith("mdi:") ? i : i.startsWith("mdi-") ? `mdi:${i.slice(4)}` : `mdi:${i}` : null;
}
function Mt(i) {
  var t;
  const e = (t = i.metadata) == null ? void 0 : t.images;
  return e != null && e.length ? e.find((s) => s.type === "thumb") ?? e[0] : i.image ?? null;
}
function Ct(i, e, t = 256) {
  var r;
  if (!i) return null;
  if (i.proxy_id) return `${e}/imageproxy/${i.proxy_id}?size=${t}`;
  if ((r = i.path) != null && r.startsWith("http")) return i.path;
  if (!i.path) return null;
  const s = new URLSearchParams({
    path: i.path,
    provider: i.provider || "url",
    size: String(t)
  });
  return `${e}/imageproxy?${s.toString()}`;
}
function qt(i) {
  return (i == null ? void 0 : i.replace(/^ws/, "http").replace(/\/ws$/, "")) ?? "";
}
function zt(i) {
  const { candidateIds: e, preferred: t, playingId: s, prev: r, prevPlaying: n, userSelected: a } = i, l = new Set(e), o = s && l.has(s) ? s : null, h = !!r && l.has(r);
  return a && h ? r : t && l.has(t) ? t : h ? !n && o ? o : r : o ?? e[0] ?? null;
}
function Ot(i) {
  if (!i.length) return "list";
  const e = /* @__PURE__ */ new Set(["track", "radio"]);
  let t = 0, s = 0;
  for (const r of i)
    e.has(r.media_type) ? t++ : s++;
  return t > s ? "list" : "grid";
}
var Qt = Object.defineProperty, Ut = Object.getOwnPropertyDescriptor, g = (i, e, t, s) => {
  for (var r = s > 1 ? void 0 : s ? Ut(e, t) : e, n = i.length - 1, a; n >= 0; n--)
    (a = i[n]) && (r = (s ? a(e, t, r) : a(r)) || r);
  return s && r && Qt(e, t, r), r;
};
const Rt = "0.13.0";
let _ = class extends C {
  constructor() {
    super(...arguments), this._connected = !1, this._error = null, this._players = [], this._queues = [], this._queueItems = [], this._selectedPlayerId = null, this._elapsed = 0, this._tab = "playing", this._playerMenuOpen = !1, this._volOpen = !1, this._ctxItem = null, this._brokenImgs = /* @__PURE__ */ new Set(), this._browseItems = [], this._browseLoading = !1, this._browseStack = [], this._browseError = null, this._searchOpen = !1, this._searchPath = null, this._searchValue = "", this._toast = null, this._groupDialogOpen = !1, this._groupSelection = /* @__PURE__ */ new Set(), this._dragIndex = null, this._dragOverIndex = null, this._browseViewOverride = null, this._manifests = /* @__PURE__ */ new Map(), this._everConnected = !1, this._backend = null, this._backendKey = null, this._lastElapsedUpdated = 0, this._playbackSpeed = 1, this._pendingRefresh = { players: !1, queues: !1, items: !1 }, this._optimisticPower = /* @__PURE__ */ new Map(), this._browseCache = /* @__PURE__ */ new Map(), this._browseGeneration = 0, this._queueScrolled = !1, this._userSelected = !1, this._onKeyDown = (i) => {
      if (i.key === "Escape") {
        if (this._groupDialogOpen) this._groupDialogOpen = !1;
        else if (this._ctxItem) this._ctxItem = null;
        else if (this._volOpen) this._volOpen = !1;
        else if (this._playerMenuOpen) this._playerMenuOpen = !1;
        else return;
        i.stopPropagation();
      }
    }, this._closePopovers = () => {
      this._volOpen && (this._volOpen = !1), this._playerMenuOpen && (this._playerMenuOpen = !1);
    };
  }
  // --- HA Lovelace Card API ---
  setConfig(i) {
    const e = !!i && typeof i.url == "string" && !!i.url.trim(), t = !!i && Array.isArray(i.ha_players) && i.ha_players.length > 0;
    if (!e && !t)
      throw new Error(
        "ha-mass-card: 'url' (Music-Assistant-WebSocket) oder 'ha_players' (LMS/HA-media_player-Entities) ist erforderlich."
      );
    if (e && !/^wss?:\/\//.test(i.url))
      throw new Error("ha-mass-card: 'url' muss mit ws:// oder wss:// beginnen.");
    this.config = i;
  }
  static getStubConfig() {
    return { url: "ws://192.168.2.102:8095/ws" };
  }
  static getConfigElement() {
    return document.createElement("ha-mass-card-editor");
  }
  /** Konfigurierte Card-Höhe in px (A2). */
  get _height() {
    var i;
    return ((i = this.config) == null ? void 0 : i.height) ?? 500;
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
  updated(i) {
    var e, t;
    i.has("config") && (this._initClient(), this.style.setProperty("--mass-card-height", `${this._height}px`)), i.has("hass") && ((t = (e = this._backend) == null ? void 0 : e.updateHass) == null || t.call(e, this.hass)), this._scrollQueueToCurrent();
  }
  /** Queue-Tab: beim Öffnen einmal zum laufenden Titel scrollen (wie Lyrion Material). */
  _scrollQueueToCurrent() {
    if (this._effectiveTab !== "queue") {
      this._queueScrolled = !1;
      return;
    }
    if (this._queueScrolled) return;
    const i = this.renderRoot.querySelector(".queue-list"), e = i == null ? void 0 : i.querySelector(".q-item.current");
    !i || !e || (this._queueScrolled = !0, i.scrollTop = Math.max(0, e.offsetTop - i.offsetTop - i.clientHeight / 2 + e.offsetHeight / 2));
  }
  // --- Client init ---
  async _initClient() {
    var r, n, a, l;
    const i = (r = this.config) == null ? void 0 : r.url, e = ((n = this.config) == null ? void 0 : n.ha_players) ?? [];
    if (!i && e.length === 0) return;
    if (i && typeof location < "u" && location.protocol === "https:" && i.startsWith("ws://")) {
      this._error = "HTTPS-Dashboard kann sich nicht zu ws:// verbinden (vom Browser blockiert). Music Assistant per wss:// (TLS) anbinden.", this.requestUpdate();
      return;
    }
    const t = `${i ?? ""}|${((a = this.config) == null ? void 0 : a.token) ?? ""}|${e.join(",")}`;
    if (this._backend && this._backendKey === t) return;
    this._cleanup(), this._backendKey = t, this._error = null;
    const s = new At();
    i && s.setMass(new pt(i, (l = this.config) == null ? void 0 : l.token)), e.length && s.setLms(new St(e)), this._backend = s, s.onStateChange = () => {
      this._backend === s && (this._connected = s.connected, s.connected ? (this._everConnected = !0, this._error = null, this._loadData(s)) : s.authFailed && (this._error = s.lastError ?? "Authentifizierung fehlgeschlagen"), this.requestUpdate());
    }, this._unsubEvents = s.onEvent((o) => {
      if (this._backend === s)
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
    }), s.updateHass(this.hass);
    try {
      await s.connect();
    } catch (o) {
      this._backend === s && (this._error = String(o));
    }
  }
  async _loadData(i) {
    this._backend === i && (this._refreshManifests(), await this._refreshPlayers(), await this._refreshQueues(), this._ensureSelection(), this._selectedPlayerId && await this._refreshQueueItems(this._selectedPlayerId), this._startProgressTimer());
  }
  _cleanup() {
    var e;
    (e = this._unsubEvents) == null || e.call(this), this._unsubEvents = void 0;
    const i = this._backend;
    this._backend = null, this._backendKey = null, i == null || i.disconnect(), clearInterval(this._progressTimer), this._progressTimer = void 0, clearTimeout(this._toastTimer), clearTimeout(this._refreshTimer), this._refreshTimer = void 0;
  }
  async _refreshPlayers() {
    this._backend && (this._players = await this._backend.getPlayers(), this._optimisticPower.clear());
  }
  /** Provider-Manifeste (Logos) einmalig laden — ändern sich praktisch nie. */
  async _refreshManifests() {
    if (this._backend)
      try {
        const i = await this._backend.getProviderManifests(), e = /* @__PURE__ */ new Map();
        for (const t of i) e.set(t.domain, t);
        this._manifests = e;
      } catch {
      }
  }
  async _refreshQueues() {
    if (!this._backend) return;
    this._queues = await this._backend.getQueues();
    const i = this._currentQueue;
    i && (this._elapsed = i.elapsed_time, this._lastElapsedUpdated = Date.now(), this._playbackSpeed = i.playback_speed ?? 1);
  }
  async _refreshQueueItems(i) {
    this._backend && (this._queueItems = await this._backend.getQueueItems(i));
  }
  /**
   * Bündelt Refreshes über ein kurzes Zeitfenster. Ein Event-Sturm (z.B. beim
   * Gruppieren/Auflösen) führt so zu höchstens einem Satz Round-Trips statt Dutzenden.
   */
  _scheduleRefresh(i) {
    i.players && (this._pendingRefresh.players = !0), i.queues && (this._pendingRefresh.queues = !0), i.items && (this._pendingRefresh.items = !0), !this._refreshTimer && (this._refreshTimer = setTimeout(async () => {
      this._refreshTimer = void 0;
      const e = this._pendingRefresh;
      this._pendingRefresh = { players: !1, queues: !1, items: !1 }, e.players && await this._refreshPlayers(), e.queues && await this._refreshQueues(), (e.players || e.queues) && this._ensureSelection(), e.items && this._selectedPlayerId && this._refreshQueueItems(this._selectedPlayerId);
    }, 250));
  }
  _startProgressTimer() {
    clearInterval(this._progressTimer), this._progressTimer = setInterval(() => {
      const i = this._currentQueue;
      if ((i == null ? void 0 : i.state) === "playing") {
        const e = (Date.now() - this._lastElapsedUpdated) / 1e3;
        this._elapsed = (i.elapsed_time ?? 0) + e * this._playbackSpeed;
      }
    }, 500);
  }
  get _currentQueue() {
    return this._queues.find((i) => i.queue_id === this._selectedPlayerId) ?? null;
  }
  get _currentPlayer() {
    return this._players.find((i) => i.player_id === this._selectedPlayerId) ?? null;
  }
  /**
   * Hat der gewählte Player eine volle, editierbare Warteschlange? (MA immer; LMS nur bei
   * squeezebox.) Steuert die Sichtbarkeit des Queue-Tabs (Degradations-UX). Default `true`,
   * solange (noch) kein Player-Objekt vorliegt — verhindert Flackern beim Player-Flapping.
   */
  get _queueAvailable() {
    const i = this._currentPlayer;
    return i ? this._supports(i, W.QUEUE) : !0;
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
    const i = /* @__PURE__ */ new Map();
    for (const e of this._queues)
      e.available !== !1 && i.set(e.queue_id, { id: e.queue_id, name: e.display_name, player: null, isGroup: !1 });
    for (const e of this._players) {
      if (e.available === !1) continue;
      const t = i.get(e.player_id), s = this._playerName(e), r = e.type === "group";
      t ? (t.player = e, t.name = s, t.isGroup = r) : i.set(e.player_id, { id: e.player_id, name: s, player: e, isGroup: r });
    }
    return [...i.values()];
  }
  /**
   * Stellt sicher, dass ein sinnvolles Gerät gewählt ist — robust gegen den Connect-Race
   * (s. chooseSelection). Wird bei jedem Refresh aufgerufen, daher idempotent.
   */
  _ensureSelection() {
    var n;
    const i = this._selectable(), e = this._queues.find((a) => a.active && a.state !== "idle"), t = this._selectedPlayerId, s = this._queues.find((a) => a.queue_id === t), r = zt({
      candidateIds: i.map((a) => a.id),
      preferred: (n = this.config) == null ? void 0 : n.player_id,
      playingId: (e == null ? void 0 : e.queue_id) ?? null,
      prev: t,
      prevPlaying: !!s && s.active && s.state !== "idle",
      userSelected: this._userSelected
    });
    this._setSelectedPlayer(r);
  }
  /**
   * Setzt den gewählten Player und hält Browse-Routing konsistent: erst die Quelle beim
   * Backend aktualisieren, dann (bei MA↔LMS-Wechsel) den Browse-Tab zurücksetzen/neu laden —
   * sonst lädt der Reset noch über die alte Quelle.
   */
  _setSelectedPlayer(i) {
    var t, s;
    const e = i !== this._selectedPlayerId && this._sourceOf(i) !== this._sourceOf(this._selectedPlayerId);
    this._selectedPlayerId = i, (s = (t = this._backend) == null ? void 0 : t.setActivePlayer) == null || s.call(t, i), e && this._resetBrowse();
  }
  // --- Actions ---
  _cmd(i) {
    i().then(() => this._refreshQueues());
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
    const i = this._currentQueue;
    this._backend && i && this._backend.setShuffle(i.queue_id, !i.shuffle_enabled).then(() => this._refreshQueues());
  }
  _onRepeat() {
    const i = this._currentQueue;
    if (!this._backend || !i) return;
    const e = { off: "one", one: "all", all: "off" };
    this._backend.setRepeat(i.queue_id, e[i.repeat_mode]).then(() => this._refreshQueues());
  }
  _onVolumeChange(i) {
    const e = Number(i.target.value), t = this._currentPlayer;
    this._backend && t && this._backend.setVolume(t.player_id, e);
  }
  /** Lautstärke relativ ändern (Symbole neben dem Regler: ±5, praktisch auf dem Handy). */
  _stepVolume(i) {
    const e = this._currentPlayer;
    if (!this._backend || !e) return;
    const t = e.volume_level ?? 0, s = Math.max(0, Math.min(100, Math.round(t / 5) * 5 + i));
    this._backend.setVolume(e.player_id, s);
  }
  async _onSelectPlayer(i) {
    this._userSelected = !0, this._playerMenuOpen = !1, this._setSelectedPlayer(i), await this._refreshQueues(), await this._refreshQueueItems(i);
  }
  /** Quelle eines (namespaced) Player-IDs — zum Erkennen von MA↔LMS-Wechseln. */
  _sourceOf(i) {
    return i != null && i.startsWith("lms-ha:") ? "lms" : "ma";
  }
  /** Browse-Tab vollständig zurücksetzen (Cache, Verlauf, Inhalte) und ggf. Wurzel neu laden. */
  _resetBrowse() {
    this._browseCache.clear(), this._browseStack = [], this._browseItems = [], this._browseError = null, this._browseLoading = !1, this._browseViewOverride = null, this._browseGeneration++, this._tab === "browse" && this._loadBrowse(void 0);
  }
  _onQueueItemClick(i) {
    this._backend && this._selectedPlayerId && this._backend.playIndex(this._selectedPlayerId, i).then(() => this._refreshQueues());
  }
  _onProgressClick(i, e) {
    if (!e || !this._selectedPlayerId || !this._backend) return;
    const t = i.currentTarget, s = Math.round(i.offsetX / t.clientWidth * e);
    this._backend.seek(this._selectedPlayerId, s);
  }
  // --- Player helpers (Identität, Features, Power) ---
  _playerName(i) {
    return i.display_name || i.name || i.player_id;
  }
  _supports(i, e) {
    return !!i && Array.isArray(i.supported_features) && i.supported_features.includes(e);
  }
  /** Power-fähige Player: an = powered===true. Player ohne POWER-Feature gelten als „immer an". */
  _isPlayerOn(i) {
    const e = this._optimisticPower.get(i.player_id);
    return e !== void 0 ? e : this._supports(i, W.POWER) ? i.powered === !0 : !0;
  }
  _isGrouped(i) {
    var e;
    return !!i && ((((e = i.group_members) == null ? void 0 : e.length) ?? 0) > 0 || !!i.synced_to);
  }
  _onTogglePower(i, e) {
    if (i.stopPropagation(), !this._backend) return;
    const t = !this._isPlayerOn(e);
    this._optimisticPower.set(e.player_id, t), this.requestUpdate(), this._backend.setPower(e.player_id, t).then(() => this._scheduleRefresh({ players: !0 })).catch((s) => {
      this._optimisticPower.delete(e.player_id), this._showToast(`Schalten fehlgeschlagen: ${s}`), this.requestUpdate();
    });
  }
  // --- Gruppieren (set_members) ---
  _openGroupDialog() {
    const i = this._currentPlayer;
    i && (this._groupSelection = new Set(i.group_members ?? []), this._groupDialogOpen = !0, this._playerMenuOpen = !1);
  }
  _closeGroupDialog() {
    this._groupDialogOpen = !1;
  }
  _onGroupToggle(i) {
    const e = new Set(this._groupSelection);
    e.has(i) ? e.delete(i) : e.add(i), this._groupSelection = e;
  }
  async _applyGroup() {
    const i = this._currentPlayer;
    if (!i || !this._backend) return;
    const e = new Set(i.group_members ?? []), t = this._groupSelection, s = [...t].filter((n) => !e.has(n)), r = [...e].filter((n) => !t.has(n));
    this._groupDialogOpen = !1, !(s.length === 0 && r.length === 0) && (t.size === 0 ? await this._backend.ungroup(i.player_id) : await this._backend.setMembers(i.player_id, s, r), this._scheduleRefresh({ players: !0, queues: !0 }));
  }
  // --- Queue: Drag-Reorder & Entfernen ---
  _onQueueDragStart(i, e) {
    var t;
    this._dragIndex = e, (t = i.dataTransfer) == null || t.setData("text/plain", String(e)), i.dataTransfer && (i.dataTransfer.effectAllowed = "move");
  }
  _onQueueDragOver(i, e) {
    i.preventDefault(), this._dragOverIndex !== e && (this._dragOverIndex = e);
  }
  _onQueueDrop(i, e) {
    i.preventDefault();
    const t = this._dragIndex;
    if (this._dragIndex = null, this._dragOverIndex = null, t === null || t === e || !this._backend || !this._selectedPlayerId) return;
    const s = this._queueItems[t];
    if (!s) return;
    const r = e - t;
    this._backend.moveQueueItem(this._selectedPlayerId, s.queue_item_id, r).then(() => this._refreshQueueItems(this._selectedPlayerId));
  }
  _onQueueDragEnd() {
    this._dragIndex = null, this._dragOverIndex = null;
  }
  _onRemoveQueueItem(i, e) {
    i.stopPropagation(), !(!this._backend || !this._selectedPlayerId) && this._backend.deleteQueueItem(this._selectedPlayerId, e.queue_item_id).then(() => this._refreshQueueItems(this._selectedPlayerId));
  }
  // --- Render ---
  render() {
    var t, s, r, n, a, l, o, h;
    if (!((t = this.config) != null && t.url) && !((r = (s = this.config) == null ? void 0 : s.ha_players) != null && r.length))
      return c`<ha-card><div class="msg error">Keine Quelle konfiguriert.</div></ha-card>`;
    if (this._error)
      return c`<ha-card
        ><div class="msg error">Verbindungsfehler: ${this._error}</div></ha-card
      >`;
    if (!this._connected && !this._everConnected)
      return c`<ha-card><div class="msg">Verbinde…</div></ha-card>`;
    const i = this._effectiveTab, e = i === "playing" ? this._imageUrl(
      ((a = (n = this._currentQueue) == null ? void 0 : n.current_item) == null ? void 0 : a.image) ?? ((h = (o = (l = this._currentQueue) == null ? void 0 : l.current_item) == null ? void 0 : o.media_item) == null ? void 0 : h.image),
      512
    ) : null;
    return c`
      <ha-card class="${this._connected ? "" : "reconnecting"} tab-${i}">
        ${i === "playing" ? c`<div class="np-bgnd">
              ${e ? c`<div class="np-bgnd-cover" style="background-image:url('${e}')"></div>` : u}
            </div>` : u}
        ${this._connected ? u : c`<div class="reconnect-bar">
              <ha-icon icon="mdi:lan-disconnect"></ha-icon> Verbindung verloren – neu verbinden…
            </div>`}
        ${this._renderHeader()}
        <div class="tab-content" @click=${this._closePopovers}>
          ${i === "playing" ? this._renderPlaying() : u}
          ${i === "queue" ? this._renderQueue() : u}
          ${i === "browse" ? this._renderBrowse() : u}
        </div>
        ${i !== "playing" ? this._renderMiniPlayer() : u} ${this._renderTabBar()}
        ${this._toast ? c`<div class="toast">${this._toast}</div>` : u}
        ${this._groupDialogOpen ? this._renderGroupDialog() : u}
        ${this._ctxItem ? this._renderContextMenu(this._ctxItem) : u}
      </ha-card>
    `;
  }
  // --- Header ---
  _renderHeader() {
    const i = this._currentQueue, e = this._currentPlayer, t = e ? this._playerName(e) : (i == null ? void 0 : i.display_name) ?? "—", s = (e == null ? void 0 : e.volume_level) ?? null, r = this._selectable().length > 1, n = !!e && !this._isPlayerOn(e), a = this._isGrouped(e), l = (i == null ? void 0 : i.state) === "playing", o = this._effectiveTab !== "playing" && !!i;
    return c`
      <div class="header">
        <div class="player-area">
          <button
            class="player-btn ${r ? "clickable" : ""}"
            ?disabled=${!r}
            @click=${() => {
      this._volOpen = !1, r && (this._playerMenuOpen = !this._playerMenuOpen);
    }}
          >
            ${r ? c`<ha-icon class="menu-icon" icon="mdi:menu"></ha-icon>` : e ? this._renderVisual(this._playerVisual(e), "hdr-type") : u}
            <span class="player-name ${n ? "dimmed" : ""}">${t}</span>
            ${a ? c`<ha-icon
                  class="link-icon"
                  icon="mdi:link-variant"
                  title="Gruppiert — Gruppierung bearbeiten"
                  @click=${(d) => {
      d.stopPropagation(), this._openGroupDialog();
    }}
                ></ha-icon>` : u}
          </button>
          ${this._playerMenuOpen ? this._renderPlayerMenu() : u}
        </div>
        ${s !== null ? c`<div class="vol-area">
              <button
                class="hdr-btn vol-btn"
                title="Lautstärke"
                @click=${() => {
      this._playerMenuOpen = !1, this._volOpen = !this._volOpen;
    }}
              >
                <ha-icon
                  icon=${s === 0 ? "mdi:volume-off" : s < 40 ? "mdi:volume-medium" : "mdi:volume-high"}
                ></ha-icon>
                <span class="vol-pct">${Math.round(s)}%</span>
              </button>
              ${this._volOpen ? c`<div class="vol-pop">
                    <button class="icon-btn vol-step" title="Leiser (−5)" @click=${() => this._stepVolume(-5)}>
                      <ha-icon icon="mdi:volume-low"></ha-icon>
                    </button>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      .value=${String(s)}
                      @change=${this._onVolumeChange}
                    />
                    <button class="icon-btn vol-step" title="Lauter (+5)" @click=${() => this._stepVolume(5)}>
                      <ha-icon icon="mdi:volume-high"></ha-icon>
                    </button>
                  </div>` : u}
            </div>` : u}
        ${o ? c`<button
              class="hdr-btn hdr-play"
              title=${l ? "Pause" : "Play"}
              @click=${this._onPlayPause}
            >
              <ha-icon icon=${l ? "mdi:pause" : "mdi:play"}></ha-icon>
            </button>` : u}
      </div>
    `;
  }
  /** Kleine Leiste über der Navigation: Fortschrittslinie + „Titel • Künstler" (Lyrion Material). */
  _renderMiniPlayer() {
    var n, a;
    const i = ((n = this._currentQueue) == null ? void 0 : n.current_item) ?? null;
    if (!i) return u;
    const e = i.duration ?? 0, t = e > 0 ? Math.min(this._elapsed / e * 100, 100) : 0, s = this._artistLine(i), r = ((a = i.media_item) == null ? void 0 : a.name) ?? i.name ?? "";
    return c`
      <div class="mini-player" @click=${() => this._onTabClick("playing")}>
        <div class="mini-progress"><div class="mini-fill" style="width:${t}%"></div></div>
        <div class="mini-text">${r}${s ? c` • ${s}` : u}</div>
      </div>
    `;
  }
  /** ⋮-Kontextmenü eines Browse-Eintrags: Jetzt spielen / Als Nächstes / Zur Warteschlange. */
  _renderContextMenu(i) {
    const e = (t) => () => {
      this._ctxItem = null, this._quickPlay(i, t);
    };
    return c`
      <div class="dialog-backdrop" @click=${() => this._ctxItem = null}>
        <div class="dialog ctx-menu" role="menu" @click=${(t) => t.stopPropagation()}>
          <div class="dialog-title">${i.name}</div>
          <div class="dialog-body">
            <div class="grp-item" role="menuitem" @click=${e("play")}>
              <ha-icon class="grp-check" icon="mdi:play"></ha-icon>
              <span class="grp-name">Jetzt spielen</span>
            </div>
            <div class="grp-item" role="menuitem" @click=${e("next")}>
              <ha-icon class="grp-check" icon="mdi:playlist-play"></ha-icon>
              <span class="grp-name">Als Nächstes spielen</span>
            </div>
            <div class="grp-item" role="menuitem" @click=${e("add")}>
              <ha-icon class="grp-check" icon="mdi:playlist-plus"></ha-icon>
              <span class="grp-name">Zur Warteschlange hinzufügen</span>
            </div>
          </div>
        </div>
      </div>
    `;
  }
  _renderPlayerMenu() {
    const i = this._selectable(), e = i.filter((l) => !l.isGroup), t = i.filter((l) => l.isGroup), s = t.length > 0, r = this._currentPlayer, n = this._supports(r, W.SET_MEMBERS), a = (l) => {
      var b;
      const o = l.id === this._selectedPlayerId, h = l.player, d = h ? h.playback_state === "playing" : ((b = this._queues.find((v) => v.queue_id === l.id)) == null ? void 0 : b.state) === "playing", p = !!h && this._supports(h, W.POWER), y = h ? this._isPlayerOn(h) : !0, m = h ? this._playerVisual(h) : { kind: "mdi", icon: "mdi:speaker" };
      return c`
        <div
          class="player-menu-item ${o ? "active" : ""}"
          @click=${() => this._onSelectPlayer(l.id)}
        >
          ${this._renderVisual(m, "pm-type")}
          <span class="pm-badge">
            ${d ? c`<ha-icon icon="mdi:play"></ha-icon>` : u}
          </span>
          <span class="pm-name ${p && !y ? "dimmed" : ""}">${l.name}</span>
          ${p && h ? c`<button
                class="pm-power ${y ? "on" : "off"}"
                title=${y ? `${l.name} ausschalten` : `${l.name} einschalten`}
                @click=${(v) => this._onTogglePower(v, h)}
              >
                <ha-icon icon="mdi:power"></ha-icon>
              </button>` : u}
        </div>
      `;
    };
    return c`
      <div class="player-menu">
        ${s && e.length ? c`<div class="pm-subheader">Standard-Player</div>` : u}
        ${e.map(a)} ${s ? c`<div class="pm-subheader">Gruppen</div>` : u}
        ${t.map(a)}
        ${n ? c` <div class="pm-divider"></div>
              <div class="player-menu-item pm-action" @click=${() => this._openGroupDialog()}>
                <ha-icon class="pm-action-icon" icon="mdi:link-variant"></ha-icon>
                <span class="pm-name">Gruppieren …</span>
              </div>` : u}
      </div>
    `;
  }
  // --- Gruppieren-Dialog ---
  _renderGroupDialog() {
    const i = this._currentPlayer;
    if (!i) return u;
    const t = (i.can_group_with ?? []).map((r) => this._players.find((n) => n.player_id === r)).filter((r) => !!r), s = this._groupSelection.size;
    return c`
      <div class="dialog-backdrop" @click=${() => this._closeGroupDialog()}>
        <div
          class="dialog"
          role="dialog"
          aria-modal="true"
          aria-label="Player gruppieren"
          @click=${(r) => r.stopPropagation()}
        >
          <div class="dialog-title">Player gruppieren mit „${this._playerName(i)}"</div>
          <div class="dialog-body">
            ${t.length === 0 ? c`<div class="msg">Keine gruppierbaren Player verfügbar.</div>` : t.map((r) => {
      const n = this._groupSelection.has(r.player_id);
      return c`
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
            <span class="grp-count">${s} ${"Player"}</span>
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
    var p, y, m, b;
    const i = this._currentQueue, e = (i == null ? void 0 : i.current_item) ?? null, t = (i == null ? void 0 : i.state) === "playing", s = (e == null ? void 0 : e.duration) ?? 0, r = s > 0 ? Math.min(this._elapsed / s * 100, 100) : 0, n = this._imageUrl((e == null ? void 0 : e.image) ?? ((p = e == null ? void 0 : e.media_item) == null ? void 0 : p.image), 512), a = (i == null ? void 0 : i.shuffle_enabled) ?? !1, l = (i == null ? void 0 : i.repeat_mode) ?? "off", o = this._artistLine(e), h = (m = (y = e == null ? void 0 : e.media_item) == null ? void 0 : y.album) == null ? void 0 : m.name, d = i && i.current_index !== null && i.items > 0 ? `${i.current_index + 1} von ${i.items}` : "";
    return c`
      <div class="playing-view">
        <!-- Cover -->
        <div class="cover-area">
          ${n ? c`<img class="cover" src=${n} alt="" />` : c`<div class="cover cover-placeholder"><ha-icon icon="mdi:music-note"></ha-icon></div>`}
        </div>

        <!-- Titel / von Künstler / aus Album -->
        <div class="track-info">
          <div class="track-title">${((b = e == null ? void 0 : e.media_item) == null ? void 0 : b.name) ?? (e == null ? void 0 : e.name) ?? "—"}</div>
          ${o ? c`<div class="track-sub"><span class="pre">von</span> ${o}</div>` : u}
          ${h ? c`<div class="track-sub"><span class="pre">aus</span> ${h}</div>` : u}
        </div>

        <!-- Fortschritt -->
        <div class="np-pos">${d}</div>
        <div class="progress-wrap">
          <span class="time">${this._formatTime(this._elapsed)}</span>
          <div class="progress-bar" @click=${(v) => this._onProgressClick(v, s)}>
            <div class="progress-fill" style="width:${r}%"></div>
          </div>
          <span class="time time-r">${s ? this._formatTime(s) : ""}</span>
        </div>

        <!-- Transport -->
        <div class="transport">
          <button
            class="icon-btn side-btn ${a ? "active" : "dimmed"}"
            @click=${this._onShuffle}
            title="Zufall"
          >
            <ha-icon icon=${a ? "mdi:shuffle-variant" : "mdi:shuffle-disabled"}></ha-icon>
          </button>
          <button class="icon-btn skip-btn" @click=${this._onPrevious} title="Zurück">
            <ha-icon icon="mdi:skip-previous"></ha-icon>
          </button>
          <button
            class="icon-btn play-btn"
            @click=${this._onPlayPause}
            title=${t ? "Pause" : "Play"}
          >
            <ha-icon icon=${t ? "mdi:pause" : "mdi:play"}></ha-icon>
          </button>
          <button class="icon-btn skip-btn" @click=${this._onNext} title="Weiter">
            <ha-icon icon="mdi:skip-next"></ha-icon>
          </button>
          <button
            class="icon-btn side-btn ${l !== "off" ? "active" : "dimmed"}"
            @click=${this._onRepeat}
            title="Wiederholen"
          >
            <ha-icon
              icon=${l === "one" ? "mdi:repeat-once" : l === "all" ? "mdi:repeat" : "mdi:repeat-off"}
            ></ha-icon>
          </button>
        </div>
      </div>
    `;
  }
  // --- Tab: Queue ---
  _renderQueue() {
    const i = this._currentQueue, e = (i == null ? void 0 : i.current_index) ?? null;
    if (!this._queueItems.length) return c`<div class="msg">Warteschlange ist leer.</div>`;
    const t = this._queueItems.reduce((n, a) => n + (a.duration ?? 0), 0), s = (i == null ? void 0 : i.shuffle_enabled) ?? !1, r = (i == null ? void 0 : i.repeat_mode) ?? "off";
    return c`
      <div class="queue-view">
        <div class="sub-toolbar">
          <div class="sub-info">
            <div>${this._queueItems.length} Titel</div>
            <div class="sub-info-2">${t ? this._formatTime(t) : ""}</div>
          </div>
          <span class="browse-spacer"></span>
          <button
            class="icon-btn ${s ? "" : "off"}"
            title="Zufall"
            @click=${this._onShuffle}
          >
            <ha-icon icon=${s ? "mdi:shuffle-variant" : "mdi:shuffle-disabled"}></ha-icon>
          </button>
          <button
            class="icon-btn ${r === "off" ? "off" : ""}"
            title="Wiederholen"
            @click=${this._onRepeat}
          >
            <ha-icon
              icon=${r === "one" ? "mdi:repeat-once" : r === "all" ? "mdi:repeat" : "mdi:repeat-off"}
            ></ha-icon>
          </button>
        </div>
        <div class="queue-list">
          ${this._queueItems.map((n, a) => {
      var m, b, v;
      const l = e !== null && a === e, o = e !== null && a > e, h = this._dragOverIndex === a && this._dragIndex !== null, d = this._imageUrl(n.image ?? ((m = n.media_item) == null ? void 0 : m.image)), p = this._artistLine(n), y = (v = (b = n.media_item) == null ? void 0 : b.album) == null ? void 0 : v.name;
      return c`
              <div
                class="q-item ${l ? "current" : ""} ${h ? "drag-over" : ""}"
                draggable=${o ? "true" : "false"}
                @click=${() => this._onQueueItemClick(a)}
                @dragstart=${(w) => this._onQueueDragStart(w, a)}
                @dragover=${(w) => this._onQueueDragOver(w, a)}
                @drop=${(w) => this._onQueueDrop(w, a)}
                @dragend=${() => this._onQueueDragEnd()}
              >
                <div class="q-art">
                  ${d && !this._brokenImgs.has(d) ? c`<img
                        src=${d}
                        alt=""
                        loading="lazy"
                        @error=${() => this._markBroken(d)}
                      />` : c`<ha-icon icon="mdi:music-note"></ha-icon>`}
                  ${l ? c`<ha-icon class="q-play-icn" icon="mdi:play-circle"></ha-icon>` : u}
                </div>
                <div class="q-info">
                  <div class="q-name">${n.name}</div>
                  ${p ? c`<div class="q-sub">${p}</div>` : u}
                  ${y ? c`<div class="q-sub">${y}</div>` : u}
                </div>
                <span class="q-dur">${n.duration ? this._formatTime(n.duration) : ""}</span>
                ${o ? c`<button
                      class="q-remove"
                      title="Aus Warteschlange entfernen"
                      @click=${(w) => this._onRemoveQueueItem(w, n)}
                    >
                      <ha-icon icon="mdi:close"></ha-icon>
                    </button>` : c`<span class="q-remove-ph"></span>`}
              </div>
            `;
    })}
        </div>
      </div>
    `;
  }
  // --- Tab: Browse ---
  async _loadBrowse(i) {
    const e = i ?? "", t = this._browseCache.get(e);
    if (t) {
      this._browseItems = t, this._browseLoading = !1, this._browseError = null;
      return;
    }
    if (!this._backend) return;
    const s = ++this._browseGeneration;
    this._browseLoading = !0, this._browseError = null;
    try {
      const r = await this._backend.browse(i);
      if (this._browseGeneration !== s) return;
      const n = r.filter((a) => {
        var l;
        return a.name !== ".." && ((l = a.name) == null ? void 0 : l.trim()) !== "..";
      });
      this._browseCache.set(e, n), this._browseItems = n;
    } catch (r) {
      if (this._browseGeneration !== s) return;
      this._browseError = String(r);
    } finally {
      this._browseGeneration === s && (this._browseLoading = !1);
    }
  }
  async _onBrowseItem(i) {
    var s, r;
    const e = i, t = i.name || e.sort_name || i.item_id || "—";
    if (i.media_type === "search") {
      this._openSearch(i.path ?? null);
      return;
    }
    if (i.media_type === "folder") {
      this._browseStack = [
        ...this._browseStack,
        {
          path: i.path,
          name: t,
          image: this._itemImage(i) ?? void 0,
          uri: (r = (s = this._backend) == null ? void 0 : s.folderPlayUri) == null ? void 0 : r.call(s, i),
          mediaType: i.media_type
        }
      ], await this._loadBrowse(i.path);
      return;
    }
    if (_._NAV_TYPES.has(i.media_type) && i.uri) {
      this._browseStack = [
        ...this._browseStack,
        {
          path: i.uri,
          name: t,
          image: this._itemImage(i) ?? void 0,
          uri: i.uri,
          mediaType: i.media_type
        }
      ], await this._loadBrowse(i.uri);
      return;
    }
    i.uri && this._quickPlay(i, "play");
  }
  _quickPlay(i, e) {
    i.uri && this._playUri(i.uri, e);
  }
  /**
   * Spielt/reiht eine beliebige URI ein — Einzel-Item (F2) wie ganzer Container (F4)
   * nutzen dieselbe Pipeline: Tab-Wechsel, Toast-Texte, Refresh, Fehler-Toast.
   */
  _playUri(i, e) {
    if (!this._selectedPlayerId || !this._backend) return;
    const t = e === "play" ? "replace" : e;
    this._backend.playMedia(this._selectedPlayerId, i, t).then(() => this._refreshQueues()).catch((s) => this._showToast(String(s instanceof Error ? s.message : s))), e === "play" ? this._tab = "playing" : this._showToast(
      e === "next" ? "Als Nächstes hinzugefügt" : "Zur Warteschlange hinzugefügt"
    );
  }
  _showToast(i) {
    this._toast = i, clearTimeout(this._toastTimer), this._toastTimer = setTimeout(() => {
      this._toast = null;
    }, 2500);
  }
  async _onBrowseBack() {
    const i = [...this._browseStack];
    i.pop(), this._browseStack = i;
    const e = i[i.length - 1];
    e != null && e.search ? await this._loadSearch(e.search) : await this._loadBrowse(e == null ? void 0 : e.path);
  }
  // --- Suche (App-Kontext, z. B. Spotty) ---
  _openSearch(i) {
    i && (this._searchPath = i, this._searchValue = "", this._searchOpen = !0, this.updateComplete.then(() => {
      const e = this.renderRoot.querySelector(".search-input");
      e == null || e.focus();
    }));
  }
  _cancelSearch() {
    this._searchOpen = !1, this._searchValue = "", this._searchPath = null;
  }
  async _submitSearch() {
    const i = this._searchValue.trim(), e = this._searchPath;
    !i || !e || (this._searchOpen = !1, this._browseStack = [...this._browseStack, { path: void 0, name: `Suche: ${i}`, search: { path: e, term: i } }], await this._loadSearch({ path: e, term: i }));
  }
  async _loadSearch(i) {
    var t;
    if (!((t = this._backend) != null && t.search)) return;
    const e = ++this._browseGeneration;
    this._browseLoading = !0, this._browseError = null;
    try {
      const s = await this._backend.search(i.path, i.term);
      if (this._browseGeneration !== e) return;
      this._browseItems = s;
    } catch (s) {
      if (this._browseGeneration !== e) return;
      this._browseError = String(s instanceof Error ? s.message : s);
    } finally {
      this._browseGeneration === e && (this._browseLoading = !1);
    }
  }
  _renderBrowse() {
    var a;
    const i = this._browseStack.length === 0, e = ((a = this._browseStack[this._browseStack.length - 1]) == null ? void 0 : a.name) ?? "Browse", t = this._browseLayout, s = this._browseStack[this._browseStack.length - 1], r = !!(s != null && s.uri) && !this._browseLoading && !this._browseError && this._browseItems.length > 0 && // Nur wenn die geladene Liste aus abspielbaren Einträgen besteht (Tracks/Alben mit uri).
    // Schließt reine Navigations-Ordner aus (z. B. Spotty „Suchen"/„Genres", App-Wurzel),
    // deren Kinder selbst wieder uri-lose Ordner sind.
    this._browseItems.every((l) => !!l.uri), n = !this._selectedPlayerId;
    return c`
      <div class="browse-view">
        <!-- Breadcrumb / Back / Container-Aktionen / Layout-Toggle -->
        <div class="browse-header">
          ${this._searchOpen ? this._renderSearchBar() : c`
                ${i ? u : c` <button class="icon-btn back-btn" @click=${this._onBrowseBack}>
                      <ha-icon icon="mdi:arrow-left"></ha-icon>
                    </button>`}
                <span class="browse-title">${e}</span>
                <span class="browse-spacer"></span>
                ${r ? this._renderContainerActions(s.uri, n) : u}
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
        ${this._browseLoading ? c`<div class="msg">Lade…</div>` : this._browseError ? c`<div class="msg error">Fehler: ${this._browseError}</div>` : this._browseItems.length === 0 ? c`<div class="msg">Keine Einträge.</div>` : t === "grid" ? this._renderBrowseGrid(i) : c`<div class="browse-list">
                    ${this._browseItems.map((l) => this._renderBrowseItem(l, i))}
                  </div>`}
      </div>
    `;
  }
  /** Such-Eingabezeile im Browse-Header (App-Kontext, z. B. Spotty). */
  _renderSearchBar() {
    return c`
      <ha-icon class="search-icon" icon="mdi:magnify"></ha-icon>
      <input
        class="search-input"
        type="search"
        .value=${this._searchValue}
        placeholder="Suchbegriff…"
        @input=${(i) => this._searchValue = i.target.value}
        @keydown=${(i) => {
      i.key === "Enter" ? this._submitSearch() : i.key === "Escape" && this._cancelSearch();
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
  _renderContainerActions(i, e) {
    const t = (r) => () => {
      e || this._playUri(i, r);
    }, s = (r) => e ? "Kein Player gewählt" : r;
    return c`
      <button
        class="bact"
        aria-label="Jetzt spielen"
        title=${s("Jetzt spielen")}
        ?disabled=${e}
        @click=${t("play")}
      >
        <ha-icon icon="mdi:play"></ha-icon>
      </button>
      <button
        class="bact"
        aria-label="Als Nächstes"
        title=${s("Als Nächstes")}
        ?disabled=${e}
        @click=${t("next")}
      >
        <ha-icon icon="mdi:playlist-play"></ha-icon>
      </button>
      <button
        class="bact"
        aria-label="Zur Warteschlange"
        title=${s("Zur Warteschlange")}
        ?disabled=${e}
        @click=${t("add")}
      >
        <ha-icon icon="mdi:playlist-plus"></ha-icon>
      </button>
      <span class="browse-header-divider"></span>
    `;
  }
  _toggleBrowseLayout(i) {
    this._browseViewOverride = i === "grid" ? "list" : "grid";
  }
  _renderBrowseGrid(i) {
    return c`
      <div class="browse-grid">
        ${this._browseItems.map((e) => {
      const t = this._browseVisual(e, i), s = e, r = e.name || s.sort_name || s.title || e.item_id || "—", n = s.artists, a = n != null && n.length ? n.map((o) => o.name).join(", ") : null, l = (o) => o.stopPropagation();
      return c`
            <div class="grid-tile" @click=${() => this._onBrowseItem(e)}>
              <div class="grid-art">
                ${this._renderVisual(t, "grid-art-vis", this._mediaTypeIcon(e.media_type))}
                ${e.uri ? c`<button
                      class="grid-more"
                      title="Aktionen"
                      @click=${(o) => {
        l(o), this._ctxItem = e;
      }}
                    >
                      <ha-icon icon="mdi:dots-vertical"></ha-icon>
                    </button>` : u}
              </div>
              <div class="grid-name">${r}</div>
              ${a ? c`<div class="grid-sub">${a}</div>` : u}
            </div>
          `;
    })}
      </div>
    `;
  }
  _renderBrowseItem(i, e = !1) {
    const t = this._browseVisual(i, e), s = i.media_type === "folder", r = _._NAV_TYPES.has(i.media_type), n = i, a = i.name || n.sort_name || n.title || i.item_id || "—", l = n.artists, o = l != null && l.length ? l.map((d) => d.name).join(", ") : null, h = (d) => d.stopPropagation();
    return c`
      <div class="browse-item" @click=${() => this._onBrowseItem(i)}>
        <div class="browse-item-art">${this._renderVisual(t, "browse-art-vis", this._mediaTypeIcon(i.media_type))}</div>
        <div class="browse-item-info">
          <span class="browse-item-name">${a}</span>
          ${o ? c`<span class="browse-item-sub">${o}</span>` : u}
        </div>

        <!-- ⋮-Menü (wie LMS-Material): Jetzt spielen / Als Nächstes / Zur Warteschlange -->
        ${i.uri ? c`<button
              class="icon-btn item-more"
              title="Aktionen"
              @click=${(d) => {
      h(d), this._ctxItem = i;
    }}
            >
              <ha-icon icon="mdi:dots-vertical"></ha-icon>
            </button>` : u}
        ${s || r && !i.uri ? c`<ha-icon class="browse-chevron" icon="mdi:chevron-right"></ha-icon>` : u}
      </div>
    `;
  }
  // --- Icon-/Bild-Auflösung (Provider-Logos, Player-Typ) ---
  _normalizeMdi(i) {
    return Tt(i);
  }
  /** Provider-Domain → Logo-Visual, falls Manifest vorhanden. */
  _domainVisual(i) {
    if (!i) return null;
    const e = this._manifests.get(i);
    if (e != null && e.icon_svg_monochrome) return { kind: "svg", svg: e.icon_svg_monochrome };
    const t = this._normalizeMdi(e == null ? void 0 : e.icon);
    return t ? { kind: "mdi", icon: t } : null;
  }
  /** Führendes Player-Typ-Icon (#1): Squeezebox-/Provider-Logo vs. Geräte-Icon. */
  _playerVisual(i) {
    var t;
    if (i.provider === "universal_player") {
      const s = (o) => !!o && o !== "sendspin", r = i.output_protocols ?? [], n = (t = r.find(
        (o) => o.output_protocol_id === i.active_output_protocol
      )) == null ? void 0 : t.protocol_domain, a = s(n) ? n : r.map((o) => o.protocol_domain).find(s), l = this._domainVisual(a);
      if (l) return l;
    } else {
      const s = this._domainVisual(i.provider);
      if (s) return s;
    }
    if (/airplay/i.test(this._playerName(i)))
      return this._domainVisual("airplay") ?? { kind: "mdi", icon: "mdi:apple-airplay" };
    const e = this._normalizeMdi(i.icon);
    return e ? { kind: "mdi", icon: e } : { kind: "mdi", icon: "mdi:speaker" };
  }
  _itemImage(i) {
    return Mt(i);
  }
  /** Bild eines Browse-Items für Liste & Grid. isRoot → Provider-Logo erlaubt. */
  _browseVisual(i, e) {
    var r;
    if (e && i.media_type === "folder" && i.provider) {
      const n = this._domainVisual(i.provider);
      if (n) return n;
    }
    const t = this._imageUrl(this._itemImage(i));
    if (t) return { kind: "img", url: t };
    const s = i.media_type !== "folder" ? this._imageUrl((r = this._browseStack[this._browseStack.length - 1]) == null ? void 0 : r.image) : null;
    return s ? { kind: "img", url: s } : { kind: "mdi", icon: this._mediaTypeIcon(i.media_type) };
  }
  _renderVisual(i, e, t = "mdi:music") {
    if (i.kind === "svg") return c`<span class="${e} vis-svg">${ct(i.svg)}</span>`;
    if (i.kind === "img") {
      const s = _._brandIcon(i.url);
      return s || this._brokenImgs.has(i.url) ? c`<ha-icon class="${e}" icon=${s ?? t}></ha-icon>` : c`<img
        class="${e}"
        src=${i.url}
        alt=""
        loading="lazy"
        @error=${() => this._markBroken(i.url)}
      />`;
    }
    return c`<ha-icon class="${e}" icon=${i.icon}></ha-icon>`;
  }
  _markBroken(i) {
    this._brokenImgs.has(i) || (this._brokenImgs = new Set(this._brokenImgs).add(i));
  }
  /**
   * `/api/brands/integration/<domain>/…` (HA-Medienquellen wie Camera, TTS) ist ohne HA-Auth-Token
   * nicht ladbar (403) → direkt ein passendes mdi-Icon verwenden statt ein kaputtes Bild zu zeigen.
   */
  static _brandIcon(i) {
    const e = /\/api\/brands\/integration\/([^/]+)\//.exec(i);
    return e ? {
      camera: "mdi:video",
      image: "mdi:image",
      image_upload: "mdi:image-plus",
      media_source: "mdi:folder-multiple-image",
      tts: "mdi:speaker-message",
      ai_task: "mdi:creation",
      spotify: "mdi:spotify",
      radio_browser: "mdi:radio",
      dlna_dms: "mdi:server-network"
    }[e[1]] ?? "mdi:puzzle" : null;
  }
  _smartLayout() {
    return Ot(this._browseItems);
  }
  get _browseLayout() {
    return this._browseViewOverride ?? this._smartLayout();
  }
  _mediaTypeIcon(i) {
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
    }[i] ?? "mdi:music";
  }
  // --- Tab Bar (LMS-Material-style) ---
  // Immer das gefüllte Icon — aktiv/inaktiv nur per CSS-Opacity.
  // *-outline Varianten sind in HA's MDI-Set nicht zuverlässig vorhanden.
  _renderTabBar() {
    const i = [
      { id: "browse", label: "Durchsuchen", icon: "mdi:music-box-multiple" },
      { id: "playing", label: "Wiedergabe", icon: "mdi:music-note" },
      // Queue-Tab nur, wenn der gewählte Player eine volle Warteschlange hat (Degradations-UX).
      ...this._queueAvailable ? [{ id: "queue", label: "Warteschlange", icon: "mdi:playlist-music" }] : []
    ];
    return c`
      <div class="tab-bar">
        ${i.map((e) => {
      const t = this._effectiveTab === e.id;
      return c`
            <button
              class="tab-btn ${t ? "active-nav" : "inactive-nav"}"
              @click=${() => this._onTabClick(e.id)}
            >
              <span class="pill"><ha-icon icon=${e.icon}></ha-icon></span>
              <span class="tab-label">${e.label}</span>
            </button>
          `;
    })}
      </div>
    `;
  }
  _onTabClick(i) {
    this._tab = i, i === "browse" && !this._browseItems.length && !this._browseLoading && this._loadBrowse(void 0);
  }
  // --- Helpers ---
  get _httpBase() {
    var i;
    return qt((i = this.config) == null ? void 0 : i.url);
  }
  _imageUrl(i, e = 256) {
    return Ct(i, this._httpBase, e);
  }
  _artistLine(i) {
    var t;
    const e = (t = i == null ? void 0 : i.media_item) == null ? void 0 : t.artists;
    return e != null && e.length ? e.map((s) => s.name).filter(Boolean).join(", ") : "";
  }
  _formatTime(i) {
    const e = Math.floor(i), t = Math.floor(e / 60), s = Math.floor(t / 60), r = String(e % 60).padStart(2, "0"), n = String(t % 60).padStart(2, "0");
    return s > 0 ? `${s}:${n}:${r}` : `${t}:${r}`;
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
_.styles = ht;
g([
  Y({ attribute: !1 })
], _.prototype, "hass", 2);
g([
  Y({ attribute: !1 })
], _.prototype, "config", 2);
g([
  f()
], _.prototype, "_connected", 2);
g([
  f()
], _.prototype, "_error", 2);
g([
  f()
], _.prototype, "_players", 2);
g([
  f()
], _.prototype, "_queues", 2);
g([
  f()
], _.prototype, "_queueItems", 2);
g([
  f()
], _.prototype, "_selectedPlayerId", 2);
g([
  f()
], _.prototype, "_elapsed", 2);
g([
  f()
], _.prototype, "_tab", 2);
g([
  f()
], _.prototype, "_playerMenuOpen", 2);
g([
  f()
], _.prototype, "_volOpen", 2);
g([
  f()
], _.prototype, "_ctxItem", 2);
g([
  f()
], _.prototype, "_brokenImgs", 2);
g([
  f()
], _.prototype, "_browseItems", 2);
g([
  f()
], _.prototype, "_browseLoading", 2);
g([
  f()
], _.prototype, "_browseStack", 2);
g([
  f()
], _.prototype, "_browseError", 2);
g([
  f()
], _.prototype, "_searchOpen", 2);
g([
  f()
], _.prototype, "_searchPath", 2);
g([
  f()
], _.prototype, "_searchValue", 2);
g([
  f()
], _.prototype, "_toast", 2);
g([
  f()
], _.prototype, "_groupDialogOpen", 2);
g([
  f()
], _.prototype, "_groupSelection", 2);
g([
  f()
], _.prototype, "_dragIndex", 2);
g([
  f()
], _.prototype, "_dragOverIndex", 2);
g([
  f()
], _.prototype, "_browseViewOverride", 2);
g([
  f()
], _.prototype, "_manifests", 2);
g([
  f()
], _.prototype, "_everConnected", 2);
_ = g([
  Me("ha-mass-card")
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
  `%c ha-mass-card %c v${Rt} `,
  "color:#fff;background:#03a9f4;border-radius:3px 0 0 3px;padding:2px 4px",
  "color:#fff;background:#555;border-radius:0 3px 3px 0;padding:2px 4px"
);
export {
  _ as HaMassCard
};
