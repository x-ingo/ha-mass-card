/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const R = globalThis, V = R.ShadowRoot && (R.ShadyCSS === void 0 || R.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, W = Symbol(), Y = /* @__PURE__ */ new WeakMap();
let ce = class {
  constructor(e, t, i) {
    if (this._$cssResult$ = !0, i !== W) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = t;
  }
  get styleSheet() {
    let e = this.o;
    const t = this.t;
    if (V && e === void 0) {
      const i = t !== void 0 && t.length === 1;
      i && (e = Y.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), i && Y.set(t, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const pe = (s) => new ce(typeof s == "string" ? s : s + "", void 0, W), _e = (s, ...e) => {
  const t = s.length === 1 ? s[0] : e.reduce((i, r, n) => i + ((o) => {
    if (o._$cssResult$ === !0) return o.cssText;
    if (typeof o == "number") return o;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + o + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(r) + s[n + 1], s[0]);
  return new ce(t, s, W);
}, fe = (s, e) => {
  if (V) s.adoptedStyleSheets = e.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
  else for (const t of e) {
    const i = document.createElement("style"), r = R.litNonce;
    r !== void 0 && i.setAttribute("nonce", r), i.textContent = t.cssText, s.appendChild(i);
  }
}, K = V ? (s) => s : (s) => s instanceof CSSStyleSheet ? ((e) => {
  let t = "";
  for (const i of e.cssRules) t += i.cssText;
  return pe(t);
})(s) : s;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: me, defineProperty: ve, getOwnPropertyDescriptor: ge, getOwnPropertyNames: be, getOwnPropertySymbols: ye, getPrototypeOf: $e } = Object, y = globalThis, X = y.trustedTypes, we = X ? X.emptyScript : "", j = y.reactiveElementPolyfillSupport, C = (s, e) => s, z = { toAttribute(s, e) {
  switch (e) {
    case Boolean:
      s = s ? we : null;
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
} }, J = (s, e) => !me(s, e), F = { attribute: !0, type: String, converter: z, reflect: !1, useDefault: !1, hasChanged: J };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), y.litPropertyMetadata ?? (y.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let k = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ?? (this.l = [])).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, t = F) {
    if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
      const i = Symbol(), r = this.getPropertyDescriptor(e, i, t);
      r !== void 0 && ve(this.prototype, e, r);
    }
  }
  static getPropertyDescriptor(e, t, i) {
    const { get: r, set: n } = ge(this.prototype, e) ?? { get() {
      return this[t];
    }, set(o) {
      this[t] = o;
    } };
    return { get: r, set(o) {
      const c = r == null ? void 0 : r.call(this);
      n == null || n.call(this, o), this.requestUpdate(e, c, i);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? F;
  }
  static _$Ei() {
    if (this.hasOwnProperty(C("elementProperties"))) return;
    const e = $e(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(C("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(C("properties"))) {
      const t = this.properties, i = [...be(t), ...ye(t)];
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
      for (const r of i) t.unshift(K(r));
    } else e !== void 0 && t.push(K(e));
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
    return fe(e, this.constructor.elementStyles), e;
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
      const o = (((n = i.converter) == null ? void 0 : n.toAttribute) !== void 0 ? i.converter : z).toAttribute(t, i.type);
      this._$Em = e, o == null ? this.removeAttribute(r) : this.setAttribute(r, o), this._$Em = null;
    }
  }
  _$AK(e, t) {
    var n, o;
    const i = this.constructor, r = i._$Eh.get(e);
    if (r !== void 0 && this._$Em !== r) {
      const c = i.getPropertyOptions(r), a = typeof c.converter == "function" ? { fromAttribute: c.converter } : ((n = c.converter) == null ? void 0 : n.fromAttribute) !== void 0 ? c.converter : z;
      this._$Em = r;
      const u = a.fromAttribute(t, c.type);
      this[r] = u ?? ((o = this._$Ej) == null ? void 0 : o.get(r)) ?? u, this._$Em = null;
    }
  }
  requestUpdate(e, t, i, r = !1, n) {
    var o;
    if (e !== void 0) {
      const c = this.constructor;
      if (r === !1 && (n = this[e]), i ?? (i = c.getPropertyOptions(e)), !((i.hasChanged ?? J)(n, t) || i.useDefault && i.reflect && n === ((o = this._$Ej) == null ? void 0 : o.get(e)) && !this.hasAttribute(c._$Eu(e, i)))) return;
      this.C(e, t, i);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, t, { useDefault: i, reflect: r, wrapped: n }, o) {
    i && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(e) && (this._$Ej.set(e, o ?? t ?? this[e]), n !== !0 || o !== void 0) || (this._$AL.has(e) || (this.hasUpdated || i || (t = void 0), this._$AL.set(e, t)), r === !0 && this._$Em !== e && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(e));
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
        for (const [n, o] of this._$Ep) this[n] = o;
        this._$Ep = void 0;
      }
      const r = this.constructor.elementProperties;
      if (r.size > 0) for (const [n, o] of r) {
        const { wrapped: c } = o, a = this[n];
        c !== !0 || this._$AL.has(n) || a === void 0 || this.C(n, void 0, o, a);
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
k.elementStyles = [], k.shadowRootOptions = { mode: "open" }, k[C("elementProperties")] = /* @__PURE__ */ new Map(), k[C("finalized")] = /* @__PURE__ */ new Map(), j == null || j({ ReactiveElement: k }), (y.reactiveElementVersions ?? (y.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const T = globalThis, ee = (s) => s, H = T.trustedTypes, te = H ? H.createPolicy("lit-html", { createHTML: (s) => s }) : void 0, le = "$lit$", b = `lit$${Math.random().toFixed(9).slice(2)}$`, he = "?" + b, xe = `<${he}>`, A = document, M = () => A.createComment(""), q = (s) => s === null || typeof s != "object" && typeof s != "function", Z = Array.isArray, Ae = (s) => Z(s) || typeof (s == null ? void 0 : s[Symbol.iterator]) == "function", B = `[ 	
\f\r]`, E = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, se = /-->/g, ie = />/g, $ = RegExp(`>|${B}(?:([^\\s"'>=/]+)(${B}*=${B}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), re = /'/g, ne = /"/g, de = /^(?:script|style|textarea|title)$/i, ke = (s) => (e, ...t) => ({ _$litType$: s, strings: e, values: t }), l = ke(1), S = Symbol.for("lit-noChange"), h = Symbol.for("lit-nothing"), oe = /* @__PURE__ */ new WeakMap(), w = A.createTreeWalker(A, 129);
function ue(s, e) {
  if (!Z(s) || !s.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return te !== void 0 ? te.createHTML(e) : e;
}
const Se = (s, e) => {
  const t = s.length - 1, i = [];
  let r, n = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", o = E;
  for (let c = 0; c < t; c++) {
    const a = s[c];
    let u, d, p = -1, v = 0;
    for (; v < a.length && (o.lastIndex = v, d = o.exec(a), d !== null); ) v = o.lastIndex, o === E ? d[1] === "!--" ? o = se : d[1] !== void 0 ? o = ie : d[2] !== void 0 ? (de.test(d[2]) && (r = RegExp("</" + d[2], "g")), o = $) : d[3] !== void 0 && (o = $) : o === $ ? d[0] === ">" ? (o = r ?? E, p = -1) : d[1] === void 0 ? p = -2 : (p = o.lastIndex - d[2].length, u = d[1], o = d[3] === void 0 ? $ : d[3] === '"' ? ne : re) : o === ne || o === re ? o = $ : o === se || o === ie ? o = E : (o = $, r = void 0);
    const g = o === $ && s[c + 1].startsWith("/>") ? " " : "";
    n += o === E ? a + xe : p >= 0 ? (i.push(u), a.slice(0, p) + le + a.slice(p) + b + g) : a + b + (p === -2 ? c : g);
  }
  return [ue(s, n + (s[t] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), i];
};
class U {
  constructor({ strings: e, _$litType$: t }, i) {
    let r;
    this.parts = [];
    let n = 0, o = 0;
    const c = e.length - 1, a = this.parts, [u, d] = Se(e, t);
    if (this.el = U.createElement(u, i), w.currentNode = this.el.content, t === 2 || t === 3) {
      const p = this.el.content.firstChild;
      p.replaceWith(...p.childNodes);
    }
    for (; (r = w.nextNode()) !== null && a.length < c; ) {
      if (r.nodeType === 1) {
        if (r.hasAttributes()) for (const p of r.getAttributeNames()) if (p.endsWith(le)) {
          const v = d[o++], g = r.getAttribute(p).split(b), Q = /([.?@])?(.*)/.exec(v);
          a.push({ type: 1, index: n, name: Q[2], strings: g, ctor: Q[1] === "." ? Ee : Q[1] === "?" ? Ce : Q[1] === "@" ? Te : N }), r.removeAttribute(p);
        } else p.startsWith(b) && (a.push({ type: 6, index: n }), r.removeAttribute(p));
        if (de.test(r.tagName)) {
          const p = r.textContent.split(b), v = p.length - 1;
          if (v > 0) {
            r.textContent = H ? H.emptyScript : "";
            for (let g = 0; g < v; g++) r.append(p[g], M()), w.nextNode(), a.push({ type: 2, index: ++n });
            r.append(p[v], M());
          }
        }
      } else if (r.nodeType === 8) if (r.data === he) a.push({ type: 2, index: n });
      else {
        let p = -1;
        for (; (p = r.data.indexOf(b, p + 1)) !== -1; ) a.push({ type: 7, index: n }), p += b.length - 1;
      }
      n++;
    }
  }
  static createElement(e, t) {
    const i = A.createElement("template");
    return i.innerHTML = e, i;
  }
}
function P(s, e, t = s, i) {
  var o, c;
  if (e === S) return e;
  let r = i !== void 0 ? (o = t._$Co) == null ? void 0 : o[i] : t._$Cl;
  const n = q(e) ? void 0 : e._$litDirective$;
  return (r == null ? void 0 : r.constructor) !== n && ((c = r == null ? void 0 : r._$AO) == null || c.call(r, !1), n === void 0 ? r = void 0 : (r = new n(s), r._$AT(s, t, i)), i !== void 0 ? (t._$Co ?? (t._$Co = []))[i] = r : t._$Cl = r), r !== void 0 && (e = P(s, r._$AS(s, e.values), r, i)), e;
}
class Pe {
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
    const { el: { content: t }, parts: i } = this._$AD, r = ((e == null ? void 0 : e.creationScope) ?? A).importNode(t, !0);
    w.currentNode = r;
    let n = w.nextNode(), o = 0, c = 0, a = i[0];
    for (; a !== void 0; ) {
      if (o === a.index) {
        let u;
        a.type === 2 ? u = new O(n, n.nextSibling, this, e) : a.type === 1 ? u = new a.ctor(n, a.name, a.strings, this, e) : a.type === 6 && (u = new Ie(n, this, e)), this._$AV.push(u), a = i[++c];
      }
      o !== (a == null ? void 0 : a.index) && (n = w.nextNode(), o++);
    }
    return w.currentNode = A, r;
  }
  p(e) {
    let t = 0;
    for (const i of this._$AV) i !== void 0 && (i.strings !== void 0 ? (i._$AI(e, i, t), t += i.strings.length - 2) : i._$AI(e[t])), t++;
  }
}
class O {
  get _$AU() {
    var e;
    return ((e = this._$AM) == null ? void 0 : e._$AU) ?? this._$Cv;
  }
  constructor(e, t, i, r) {
    this.type = 2, this._$AH = h, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = i, this.options = r, this._$Cv = (r == null ? void 0 : r.isConnected) ?? !0;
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
    e = P(this, e, t), q(e) ? e === h || e == null || e === "" ? (this._$AH !== h && this._$AR(), this._$AH = h) : e !== this._$AH && e !== S && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : Ae(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== h && q(this._$AH) ? this._$AA.nextSibling.data = e : this.T(A.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    var n;
    const { values: t, _$litType$: i } = e, r = typeof i == "number" ? this._$AC(e) : (i.el === void 0 && (i.el = U.createElement(ue(i.h, i.h[0]), this.options)), i);
    if (((n = this._$AH) == null ? void 0 : n._$AD) === r) this._$AH.p(t);
    else {
      const o = new Pe(r, this), c = o.u(this.options);
      o.p(t), this.T(c), this._$AH = o;
    }
  }
  _$AC(e) {
    let t = oe.get(e.strings);
    return t === void 0 && oe.set(e.strings, t = new U(e)), t;
  }
  k(e) {
    Z(this._$AH) || (this._$AH = [], this._$AR());
    const t = this._$AH;
    let i, r = 0;
    for (const n of e) r === t.length ? t.push(i = new O(this.O(M()), this.O(M()), this, this.options)) : i = t[r], i._$AI(n), r++;
    r < t.length && (this._$AR(i && i._$AB.nextSibling, r), t.length = r);
  }
  _$AR(e = this._$AA.nextSibling, t) {
    var i;
    for ((i = this._$AP) == null ? void 0 : i.call(this, !1, !0, t); e !== this._$AB; ) {
      const r = ee(e).nextSibling;
      ee(e).remove(), e = r;
    }
  }
  setConnected(e) {
    var t;
    this._$AM === void 0 && (this._$Cv = e, (t = this._$AP) == null || t.call(this, e));
  }
}
class N {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, t, i, r, n) {
    this.type = 1, this._$AH = h, this._$AN = void 0, this.element = e, this.name = t, this._$AM = r, this.options = n, i.length > 2 || i[0] !== "" || i[1] !== "" ? (this._$AH = Array(i.length - 1).fill(new String()), this.strings = i) : this._$AH = h;
  }
  _$AI(e, t = this, i, r) {
    const n = this.strings;
    let o = !1;
    if (n === void 0) e = P(this, e, t, 0), o = !q(e) || e !== this._$AH && e !== S, o && (this._$AH = e);
    else {
      const c = e;
      let a, u;
      for (e = n[0], a = 0; a < n.length - 1; a++) u = P(this, c[i + a], t, a), u === S && (u = this._$AH[a]), o || (o = !q(u) || u !== this._$AH[a]), u === h ? e = h : e !== h && (e += (u ?? "") + n[a + 1]), this._$AH[a] = u;
    }
    o && !r && this.j(e);
  }
  j(e) {
    e === h ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class Ee extends N {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === h ? void 0 : e;
  }
}
class Ce extends N {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== h);
  }
}
class Te extends N {
  constructor(e, t, i, r, n) {
    super(e, t, i, r, n), this.type = 5;
  }
  _$AI(e, t = this) {
    if ((e = P(this, e, t, 0) ?? h) === S) return;
    const i = this._$AH, r = e === h && i !== h || e.capture !== i.capture || e.once !== i.once || e.passive !== i.passive, n = e !== h && (i === h || r);
    r && this.element.removeEventListener(this.name, this, i), n && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    var t;
    typeof this._$AH == "function" ? this._$AH.call(((t = this.options) == null ? void 0 : t.host) ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class Ie {
  constructor(e, t, i) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = i;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    P(this, e);
  }
}
const L = T.litHtmlPolyfillSupport;
L == null || L(U, O), (T.litHtmlVersions ?? (T.litHtmlVersions = [])).push("3.3.3");
const Me = (s, e, t) => {
  const i = (t == null ? void 0 : t.renderBefore) ?? e;
  let r = i._$litPart$;
  if (r === void 0) {
    const n = (t == null ? void 0 : t.renderBefore) ?? null;
    i._$litPart$ = r = new O(e.insertBefore(M(), n), n, void 0, t ?? {});
  }
  return r._$AI(s), r;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const x = globalThis;
class I extends k {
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
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = Me(t, this.renderRoot, this.renderOptions);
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
    return S;
  }
}
var ae;
I._$litElement$ = !0, I.finalized = !0, (ae = x.litElementHydrateSupport) == null || ae.call(x, { LitElement: I });
const D = x.litElementPolyfillSupport;
D == null || D({ LitElement: I });
(x.litElementVersions ?? (x.litElementVersions = [])).push("4.2.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const qe = (s) => (e, t) => {
  t !== void 0 ? t.addInitializer(() => {
    customElements.define(s, e);
  }) : customElements.define(s, e);
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Ue = { attribute: !0, type: String, converter: z, reflect: !1, hasChanged: J }, Oe = (s = Ue, e, t) => {
  const { kind: i, metadata: r } = t;
  let n = globalThis.litPropertyMetadata.get(r);
  if (n === void 0 && globalThis.litPropertyMetadata.set(r, n = /* @__PURE__ */ new Map()), i === "setter" && ((s = Object.create(s)).wrapped = !0), n.set(t.name, s), i === "accessor") {
    const { name: o } = t;
    return { set(c) {
      const a = e.get.call(this);
      e.set.call(this, c), this.requestUpdate(o, a, s, !0, c);
    }, init(c) {
      return c !== void 0 && this.C(o, void 0, s, c), c;
    } };
  }
  if (i === "setter") {
    const { name: o } = t;
    return function(c) {
      const a = this[o];
      e.call(this, c), this.requestUpdate(o, a, s, !0, c);
    };
  }
  throw Error("Unsupported decorator location: " + i);
};
function G(s) {
  return (e, t) => typeof t == "object" ? Oe(s, e, t) : ((i, r, n) => {
    const o = r.hasOwnProperty(n);
    return r.constructor.createProperty(n, i), o ? Object.getOwnPropertyDescriptor(r, n) : void 0;
  })(s, e, t);
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function m(s) {
  return G({ ...s, state: !0, attribute: !1 });
}
class Qe {
  constructor(e, t) {
    this.ws = null, this.msgCounter = 0, this.pending = /* @__PURE__ */ new Map(), this.eventHandlers = [], this.connectPromise = null, this.connectResolve = null, this.connectReject = null, this.reconnectTimer = null, this.serverInfo = null, this.connected = !1, this.url = e, this.token = t;
  }
  connect() {
    return this.connectPromise ? this.connectPromise : (this.connectPromise = new Promise((e, t) => {
      this.connectResolve = e, this.connectReject = t, this._openSocket();
    }), this.connectPromise);
  }
  disconnect() {
    var e;
    this.reconnectTimer && clearTimeout(this.reconnectTimer), (e = this.ws) == null || e.close(), this.ws = null, this.connected = !1, this.connectPromise = null;
  }
  onEvent(e) {
    return this.eventHandlers.push(e), () => {
      this.eventHandlers = this.eventHandlers.filter((t) => t !== e);
    };
  }
  async sendCommand(e, t) {
    const i = String(++this.msgCounter), r = { message_id: i, command: e, args: t };
    return new Promise((n, o) => {
      this.pending.set(i, {
        resolve: n,
        reject: o
      }), this.ws.send(JSON.stringify(r));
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
  playMedia(e, t, i = "play") {
    return this.sendCommand("player_queues/play_media", { queue_id: e, media: t, option: i });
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
      (t = this.connectReject) == null || t.call(this, new Error("WebSocket error"));
    }, e.onclose = () => {
      var t;
      this.connected = !1, (t = this.onStateChange) == null || t.call(this), this._scheduleReconnect();
    };
  }
  async _handleMessage(e) {
    var i, r;
    const t = e;
    if ("server_version" in t) {
      this.serverInfo = t, this.token ? await this._authenticate(this.token) : (this.connected = !0, (i = this.onStateChange) == null || i.call(this), (r = this.connectResolve) == null || r.call(this, this.serverInfo), this.connectResolve = null);
      return;
    }
    if ("result" in t || "error_code" in t) {
      const n = t.message_id, o = this.pending.get(n);
      if (!o) return;
      if ("error_code" in t) {
        this.pending.delete(n), o.reject(new Error(String(t.details)));
        return;
      }
      const c = t.partial === !0, a = t.result;
      if (c && Array.isArray(a)) {
        (o.accumulated ?? (o.accumulated = [])).push(...a);
        return;
      }
      this.pending.delete(n), o.resolve(
        o.accumulated && Array.isArray(a) ? [...o.accumulated, ...a] : a
      );
      return;
    }
    if ("event" in t) {
      const n = t;
      for (const o of this.eventHandlers) o(n);
    }
  }
  async _authenticate(e) {
    const t = String(++this.msgCounter), i = {
      message_id: t,
      command: "auth",
      args: { token: e }
    };
    return new Promise((r, n) => {
      this.pending.set(t, {
        resolve: () => {
          var o, c;
          this.connected = !0, (o = this.onStateChange) == null || o.call(this), (c = this.connectResolve) == null || c.call(this, this.serverInfo), this.connectResolve = null, r();
        },
        reject: (o) => {
          var c;
          (c = this.connectReject) == null || c.call(this, o), n(o);
        }
      }), this.ws.send(JSON.stringify(i));
    });
  }
  _scheduleReconnect() {
    this.reconnectTimer || (this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null, this.connectPromise = null, this.connect();
    }, 5e3));
  }
}
var Re = Object.defineProperty, ze = Object.getOwnPropertyDescriptor, f = (s, e, t, i) => {
  for (var r = i > 1 ? void 0 : i ? ze(e, t) : e, n = s.length - 1, o; n >= 0; n--)
    (o = s[n]) && (r = (i ? o(e, t, r) : o(r)) || r);
  return i && r && Re(e, t, r), r;
};
let _ = class extends I {
  constructor() {
    super(...arguments), this._connected = !1, this._error = null, this._players = [], this._queues = [], this._queueItems = [], this._selectedQueueId = null, this._elapsed = 0, this._tab = "playing", this._playerMenuOpen = !1, this._browseItems = [], this._browseLoading = !1, this._browseStack = [], this._browseError = null, this._toast = null, this._client = null, this._lastElapsedUpdated = 0, this._playbackSpeed = 1, this._browseCache = /* @__PURE__ */ new Map(), this._browseGeneration = 0;
  }
  // --- HA Lovelace Card API ---
  setConfig(s) {
    this.config = s;
  }
  static getStubConfig() {
    return { url: "ws://192.168.2.102:8095/ws" };
  }
  // --- Lifecycle ---
  connectedCallback() {
    super.connectedCallback(), this._initClient();
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._cleanup();
  }
  updated(s) {
    var e, t;
    if (s.has("config")) {
      const i = s.get("config");
      ((i == null ? void 0 : i.url) !== ((e = this.config) == null ? void 0 : e.url) || (i == null ? void 0 : i.token) !== ((t = this.config) == null ? void 0 : t.token)) && (this._cleanup(), this._initClient());
    }
  }
  // --- Client init ---
  async _initClient() {
    var t, i;
    const s = (t = this.config) == null ? void 0 : t.url;
    if (!s) return;
    this._error = null;
    const e = new Qe(s, (i = this.config) == null ? void 0 : i.token);
    this._client = e, e.onStateChange = () => {
      this._client === e && (this._connected = e.connected, this._error = null, e.connected && this._loadData(e), this.requestUpdate());
    }, this._unsubEvents = e.onEvent((r) => {
      if (this._client !== e) return;
      const n = r.event;
      if ((n === "queue_updated" || n === "queue_added") && this._refreshQueues(), n === "queue_items_updated" && r.object_id === this._selectedQueueId && this._refreshQueueItems(r.object_id), n === "queue_time_updated" && r.object_id === this._selectedQueueId) {
        const o = r.data;
        this._elapsed = o.elapsed_time, this._lastElapsedUpdated = Date.now();
      }
      (n === "player_updated" || n === "player_added") && this._refreshPlayers();
    });
    try {
      await e.connect();
    } catch (r) {
      this._client === e && (this._error = String(r));
    }
  }
  async _loadData(s) {
    var e, t;
    if (this._client === s) {
      if (await this._refreshPlayers(), await this._refreshQueues(), !this._selectedQueueId) {
        const i = (e = this.config) == null ? void 0 : e.player_id, r = this._queues.find((n) => n.active && n.state !== "idle");
        this._selectedQueueId = i ?? ((t = r ?? this._queues[0]) == null ? void 0 : t.queue_id) ?? null;
      }
      this._selectedQueueId && await this._refreshQueueItems(this._selectedQueueId), this._startProgressTimer();
    }
  }
  _cleanup() {
    var e;
    (e = this._unsubEvents) == null || e.call(this), this._unsubEvents = void 0;
    const s = this._client;
    this._client = null, s == null || s.disconnect(), clearInterval(this._progressTimer), this._progressTimer = void 0, clearTimeout(this._toastTimer);
  }
  async _refreshPlayers() {
    this._client && (this._players = await this._client.getPlayers());
  }
  async _refreshQueues() {
    if (!this._client) return;
    this._queues = await this._client.getQueues();
    const s = this._currentQueue;
    s && (this._elapsed = s.elapsed_time, this._lastElapsedUpdated = Date.now(), this._playbackSpeed = s.playback_speed ?? 1);
  }
  async _refreshQueueItems(s) {
    this._client && (this._queueItems = await this._client.getQueueItems(s));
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
    return this._queues.find((s) => s.queue_id === this._selectedQueueId) ?? null;
  }
  get _currentPlayer() {
    return this._players.find((s) => s.player_id === this._selectedQueueId) ?? null;
  }
  // --- Actions ---
  _cmd(s) {
    s().then(() => this._refreshQueues());
  }
  _onPlayPause() {
    this._client && this._selectedQueueId && this._cmd(() => this._client.playPause(this._selectedQueueId));
  }
  _onNext() {
    this._client && this._selectedQueueId && this._cmd(() => this._client.next(this._selectedQueueId));
  }
  _onPrevious() {
    this._client && this._selectedQueueId && this._cmd(() => this._client.previous(this._selectedQueueId));
  }
  _onShuffle() {
    const s = this._currentQueue;
    this._client && s && this._client.sendCommand("player_queues/shuffle", {
      queue_id: s.queue_id,
      shuffle_enabled: !s.shuffle_enabled
    }).then(() => this._refreshQueues());
  }
  _onRepeat() {
    const s = this._currentQueue;
    if (!this._client || !s) return;
    const e = { off: "one", one: "all", all: "off" }[s.repeat_mode] ?? "off";
    this._client.sendCommand("player_queues/repeat", { queue_id: s.queue_id, repeat_mode: e }).then(() => this._refreshQueues());
  }
  _onVolumeChange(s) {
    const e = Number(s.target.value), t = this._currentPlayer;
    this._client && t && this._client.setVolume(t.player_id, e);
  }
  async _onSelectPlayer(s) {
    this._selectedQueueId = s, this._playerMenuOpen = !1, await this._refreshQueues(), await this._refreshQueueItems(s);
  }
  _onQueueItemClick(s) {
    this._client && this._selectedQueueId && this._client.sendCommand("player_queues/play_index", { queue_id: this._selectedQueueId, index: s }).then(() => this._refreshQueues());
  }
  _onProgressClick(s, e) {
    if (!e || !this._selectedQueueId || !this._client) return;
    const t = s.currentTarget, i = Math.round(s.offsetX / t.clientWidth * e);
    this._client.seek(this._selectedQueueId, i);
  }
  // --- Render ---
  render() {
    var s;
    return (s = this.config) != null && s.url ? this._error ? l`<ha-card><div class="msg error">Verbindungsfehler: ${this._error}</div></ha-card>` : this._connected ? l`
      <ha-card>
        ${this._renderHeader()}
        <div class="tab-content">
          ${this._tab === "playing" ? this._renderPlaying() : h}
          ${this._tab === "queue" ? this._renderQueue() : h}
          ${this._tab === "browse" ? this._renderBrowse() : h}
        </div>
        ${this._renderTabBar()}
        ${this._toast ? l`<div class="toast">${this._toast}</div>` : h}
      </ha-card>
    ` : l`<ha-card><div class="msg">Verbinde mit Music Assistant…</div></ha-card>` : l`<ha-card><div class="msg error">Keine URL konfiguriert.</div></ha-card>`;
  }
  // --- Header ---
  _renderHeader() {
    const s = this._currentQueue, e = this._currentPlayer, t = (s == null ? void 0 : s.display_name) ?? "—", i = (e == null ? void 0 : e.volume_level) ?? null, r = this._queues.length > 1;
    return l`
      <div class="header" @click=${(n) => {
      n.target === n.currentTarget && (this._playerMenuOpen = !1);
    }}>
        <div class="player-area">
          <button
            class="player-btn ${r ? "clickable" : ""}"
            ?disabled=${!r}
            @click=${() => {
      r && (this._playerMenuOpen = !this._playerMenuOpen);
    }}
          >
            <span class="player-name">${t}</span>
            ${r ? l`<ha-icon class="chevron-icon" icon="mdi:chevron-${this._playerMenuOpen ? "up" : "down"}"></ha-icon>` : h}
          </button>
          ${this._playerMenuOpen ? this._renderPlayerMenu() : h}
        </div>
        ${i !== null ? l`
            <div class="vol-area">
              <ha-icon class="vol-icon" icon="mdi:volume-high"></ha-icon>
              <input type="range" min="0" max="100" .value=${String(i)} @change=${this._onVolumeChange} />
            </div>` : h}
      </div>
    `;
  }
  _renderPlayerMenu() {
    return l`
      <div class="player-menu">
        ${this._queues.map(
      (s) => l`
            <div
              class="player-menu-item ${s.queue_id === this._selectedQueueId ? "active" : ""}"
              @click=${() => this._onSelectPlayer(s.queue_id)}
            >${s.display_name}</div>
          `
    )}
      </div>
    `;
  }
  // --- Tab: Playing ---
  _renderPlaying() {
    const s = this._currentQueue, e = (s == null ? void 0 : s.current_item) ?? null, t = (s == null ? void 0 : s.state) === "playing", i = (e == null ? void 0 : e.duration) ?? 0, r = i > 0 ? Math.min(this._elapsed / i * 100, 100) : 0, n = e != null && e.image ? this._resolveImageUrl(e.image.path) : null, o = (s == null ? void 0 : s.shuffle_enabled) ?? !1, c = (s == null ? void 0 : s.repeat_mode) ?? "off";
    return l`
      <div class="playing-view">
        <!-- Cover -->
        <div class="cover-wrap">
          ${n ? l`<img class="cover" src=${n} alt="" />` : l`<div class="cover-placeholder"><ha-icon icon="mdi:music-note"></ha-icon></div>`}
        </div>

        <!-- Track info -->
        <div class="track-info">
          <div class="track-title">${(e == null ? void 0 : e.name) ?? "—"}</div>
        </div>

        <!-- Progress -->
        <div class="progress-wrap">
          <span class="time">${this._formatTime(this._elapsed)}</span>
          <div class="progress-bar" @click=${(a) => this._onProgressClick(a, i)}>
            <div class="progress-fill" style="width:${r}%"></div>
          </div>
          <span class="time time-r">${i ? this._formatTime(i) : ""}</span>
        </div>

        <!-- Transport -->
        <div class="transport">
          <!-- Shuffle -->
          <button class="icon-btn side-btn ${o ? "active" : "dimmed"}" @click=${this._onShuffle} title="Shuffle">
            <ha-icon icon="mdi:shuffle"></ha-icon>
          </button>

          <!-- Prev / Play-Pause / Next -->
          <button class="icon-btn skip-btn" @click=${this._onPrevious} title="Zurück">
            <ha-icon icon="mdi:skip-previous"></ha-icon>
          </button>
          <button class="icon-btn play-btn" @click=${this._onPlayPause} title=${t ? "Pause" : "Play"}>
            <ha-icon icon=${t ? "mdi:pause-circle" : "mdi:play-circle"}></ha-icon>
          </button>
          <button class="icon-btn skip-btn" @click=${this._onNext} title="Weiter">
            <ha-icon icon="mdi:skip-next"></ha-icon>
          </button>

          <!-- Repeat -->
          <button class="icon-btn side-btn ${c !== "off" ? "active" : "dimmed"}" @click=${this._onRepeat} title="Wiederholen">
            <ha-icon icon=${c === "one" ? "mdi:repeat-once" : "mdi:repeat"}></ha-icon>
          </button>
        </div>
      </div>
    `;
  }
  // --- Tab: Queue ---
  _renderQueue() {
    const s = this._currentQueue, e = (s == null ? void 0 : s.current_index) ?? null;
    return this._queueItems.length ? l`
      <div class="queue-view">
        ${this._queueItems.map((t, i) => {
      const r = e !== null && i === e, n = e !== null && i < e;
      return l`
            <div
              class="q-item ${r ? "current" : ""} ${n ? "past" : ""}"
              @click=${() => this._onQueueItemClick(i)}
            >
              ${r ? l`<ha-icon class="q-play-icn" icon="mdi:play"></ha-icon>` : l`<span class="q-num">${i + 1}</span>`}
              <span class="q-name">${t.name}</span>
              <span class="q-dur">${t.duration ? this._formatTime(t.duration) : ""}</span>
            </div>
          `;
    })}
      </div>
    ` : l`<div class="msg">Warteschlange ist leer.</div>`;
  }
  // --- Tab: Browse ---
  async _loadBrowse(s) {
    const e = s ?? "", t = this._browseCache.get(e);
    if (t) {
      this._browseItems = t, this._browseLoading = !1, this._browseError = null;
      return;
    }
    if (!this._client) return;
    const i = ++this._browseGeneration;
    this._browseLoading = !0, this._browseError = null;
    try {
      const r = await this._client.browse(s);
      if (this._browseGeneration !== i) return;
      this._browseCache.set(e, r), this._browseItems = r;
    } catch (r) {
      if (this._browseGeneration !== i) return;
      this._browseError = String(r);
    } finally {
      this._browseGeneration === i && (this._browseLoading = !1);
    }
  }
  async _onBrowseItem(s) {
    const e = s, t = s.name || e.sort_name || s.item_id || "—";
    if (s.media_type === "folder") {
      this._browseStack = [...this._browseStack, { path: s.path, name: t }], await this._loadBrowse(s.path);
      return;
    }
    if (_._NAV_TYPES.has(s.media_type) && s.uri) {
      this._browseStack = [...this._browseStack, { path: s.uri, name: t }], await this._loadBrowse(s.uri);
      return;
    }
    s.uri && this._quickPlay(s, "play");
  }
  _quickPlay(s, e) {
    !s.uri || !this._selectedQueueId || !this._client || (this._client.playMedia(this._selectedQueueId, s.uri, e).then(() => this._refreshQueues()), e === "play" ? this._tab = "playing" : this._showToast(
      e === "next" ? "Als Nächstes hinzugefügt" : "Zur Warteschlange hinzugefügt"
    ));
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
    await this._loadBrowse(e == null ? void 0 : e.path);
  }
  _renderBrowse() {
    var t;
    const s = this._browseStack.length === 0, e = ((t = this._browseStack[this._browseStack.length - 1]) == null ? void 0 : t.name) ?? "Browse";
    return l`
      <div class="browse-view">
        <!-- Breadcrumb / Back -->
        <div class="browse-header">
          ${s ? h : l`
              <button class="icon-btn back-btn" @click=${this._onBrowseBack}>
                <ha-icon icon="mdi:arrow-left"></ha-icon>
              </button>`}
          <span class="browse-title">${e}</span>
        </div>

        <!-- Body: Loading / Error / Items -->
        ${this._browseLoading ? l`<div class="msg">Lade…</div>` : this._browseError ? l`<div class="msg error">Fehler: ${this._browseError}</div>` : l`
            <div class="browse-list">
              ${this._browseItems.length === 0 ? l`<div class="msg">Keine Einträge.</div>` : this._browseItems.map((i) => this._renderBrowseItem(i))}
            </div>
          `}
      </div>
    `;
  }
  _renderBrowseItem(s) {
    const e = this._mediaTypeIcon(s.media_type), t = s.image ? this._resolveImageUrl(s.image.path) : null, i = s.media_type === "folder", r = _._NAV_TYPES.has(s.media_type), n = s, o = s.name || n.sort_name || n.title || s.item_id || "—", c = n.artists, a = c != null && c.length ? c.map((d) => d.name).join(", ") : null, u = (d) => d.stopPropagation();
    return l`
      <div class="browse-item" @click=${() => this._onBrowseItem(s)}>
        <div class="browse-item-art">
          ${t ? l`<img src=${t} alt="" />` : l`<ha-icon icon=${e}></ha-icon>`}
        </div>
        <div class="browse-item-info">
          <span class="browse-item-name">${o}</span>
          ${a ? l`<span class="browse-item-sub">${a}</span>` : h}
        </div>

        <!-- Hover-Aktionen (wie LMS-Material): play / next / add -->
        ${s.uri ? l`
          <div class="browse-item-actions">
            <button class="bact" title="Jetzt spielen"
              @click=${(d) => {
      u(d), this._quickPlay(s, "play");
    }}>
              <ha-icon icon="mdi:play"></ha-icon>
            </button>
            <button class="bact" title="Als Nächstes"
              @click=${(d) => {
      u(d), this._quickPlay(s, "next");
    }}>
              <ha-icon icon="mdi:playlist-play"></ha-icon>
            </button>
            <button class="bact" title="Zur Warteschlange"
              @click=${(d) => {
      u(d), this._quickPlay(s, "add");
    }}>
              <ha-icon icon="mdi:playlist-plus"></ha-icon>
            </button>
          </div>
        ` : h}

        ${i || r && !s.uri ? l`<ha-icon class="browse-chevron" icon="mdi:chevron-right"></ha-icon>` : h}
      </div>
    `;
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
      audiobook: "mdi:book-music"
    }[s] ?? "mdi:music";
  }
  // --- Tab Bar (LMS-Material-style) ---
  // Immer das gefüllte Icon — aktiv/inaktiv nur per CSS-Opacity.
  // *-outline Varianten sind in HA's MDI-Set nicht zuverlässig vorhanden.
  _renderTabBar() {
    return l`
      <div class="tab-bar">
        ${[
      { id: "browse", label: "Browse", icon: "mdi:music-box-multiple" },
      { id: "playing", label: "Playing", icon: "mdi:music-note" },
      { id: "queue", label: "Queue", icon: "mdi:playlist-music" }
    ].map((e) => {
      const t = this._tab === e.id;
      return l`
            <button
              class="tab-btn ${t ? "active-nav" : "inactive-nav"}"
              @click=${() => this._onTabClick(e.id)}
            >
              ${t ? l`<div class="pill"></div>` : h}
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
  _resolveImageUrl(s) {
    var t, i;
    return s.startsWith("http") ? s : `${(i = (t = this.config) == null ? void 0 : t.url) == null ? void 0 : i.replace(/^ws/, "http").replace("/ws", "")}/imageproxy?path=${encodeURIComponent(s)}&provider=url&media_type=0`;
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
_.styles = _e`
    :host {
      display: block;
      --accent: var(--primary-color, #03a9f4);
      --text: var(--primary-text-color, #212121);
      --text-sec: var(--secondary-text-color, #727272);
      --bg: var(--card-background-color, #fff);
      --divider: var(--divider-color, rgba(0,0,0,.12));
      --hover: var(--secondary-background-color, rgba(0,0,0,.04));
    }

    ha-card {
      display: flex;
      flex-direction: column;
      overflow: hidden;
      height: 500px;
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
    .msg.error { color: var(--error-color, #f44336); }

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

    .player-area { flex: 1; min-width: 0; position: relative; }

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
    .player-btn.clickable { cursor: pointer; }
    .player-btn.clickable:hover { background: var(--hover); }

    .player-name {
      font-size: 13px;
      color: var(--text-sec);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .chevron-icon { --mdc-icon-size: 16px; color: var(--text-sec); }

    .player-menu {
      position: absolute;
      top: calc(100% + 2px);
      left: 0;
      background: var(--bg);
      border: 1px solid var(--divider);
      border-radius: 8px;
      box-shadow: 0 4px 16px rgba(0,0,0,.18);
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
    .player-menu-item:hover { background: var(--hover); }
    .player-menu-item.active { color: var(--accent); font-weight: 600; }

    .vol-area { display: flex; align-items: center; gap: 4px; flex-shrink: 0; }
    .vol-icon { --mdc-icon-size: 18px; color: var(--text-sec); }
    .vol-area input[type="range"] {
      width: 80px;
      accent-color: var(--accent);
      cursor: pointer;
    }

    /* ── Tab content ── */
    .tab-content { flex: 1; overflow: hidden; }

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

    .cover-wrap { flex-shrink: 0; }
    .cover {
      width: 190px;
      height: 190px;
      border-radius: 8px;
      object-fit: cover;
      box-shadow: 0 6px 24px rgba(0,0,0,.3);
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
    .cover-placeholder ha-icon { --mdc-icon-size: 80px; color: var(--text-sec); }

    .track-info { width: 100%; max-width: 300px; text-align: center; }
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
    .time { font-size: 11px; color: var(--text-sec); flex-shrink: 0; min-width: 30px; }
    .time-r { text-align: right; }
    .progress-bar {
      flex: 1;
      height: 4px;
      border-radius: 2px;
      background: var(--divider);
      cursor: pointer;
      overflow: visible;
      position: relative;
    }
    .progress-bar:hover { height: 6px; margin-block: -1px; }
    .progress-fill {
      height: 100%;
      background: var(--accent);
      border-radius: 2px;
      transition: width .5s linear;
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
      transition: background .15s;
    }
    .icon-btn:hover { background: var(--hover); }

    .skip-btn ha-icon { --mdc-icon-size: 36px; }
    .play-btn ha-icon { --mdc-icon-size: 52px; }
    .side-btn ha-icon { --mdc-icon-size: 22px; }

    .side-btn { margin: 0 4px; }
    .side-btn.active { color: var(--accent); }
    .side-btn.dimmed { opacity: .4; }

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
    .q-item:hover { background: var(--hover); }
    .q-item.current { background: color-mix(in srgb, var(--accent) 10%, transparent); font-weight: 600; }
    .q-item.past { opacity: .38; }
    .q-num { width: 24px; text-align: right; font-size: 11px; color: var(--text-sec); flex-shrink: 0; }
    .q-play-icn { --mdc-icon-size: 14px; color: var(--accent); flex-shrink: 0; width: 24px; }
    .q-name { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .q-dur { font-size: 11px; color: var(--text-sec); flex-shrink: 0; }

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
    .back-btn ha-icon { --mdc-icon-size: 20px; }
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
    .browse-item:hover { background: var(--hover); }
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
    .browse-item-art img { width: 100%; height: 100%; object-fit: cover; }
    .browse-item-art ha-icon { --mdc-icon-size: 22px; color: var(--text-sec); }
    .browse-item-info {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 1px;
    }
    .browse-item-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .browse-item-sub {
      font-size: 11px;
      color: var(--text-sec);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .browse-chevron { --mdc-icon-size: 18px; color: var(--text-sec); flex-shrink: 0; }

    /* ── Hover-Aktions-Buttons (LMS-Material-Style) ── */
    .browse-item-actions {
      display: flex;
      align-items: center;
      gap: 0;
      flex-shrink: 0;
      opacity: 0;
      transition: opacity .12s;
    }
    .browse-item:hover .browse-item-actions { opacity: 1; }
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
    .bact:hover { color: var(--text); background: rgba(0,0,0,.06); }
    .bact ha-icon { --mdc-icon-size: 20px; }

    /* ── Toast ── */
    .toast {
      position: absolute;
      bottom: 60px;
      left: 50%;
      transform: translateX(-50%);
      background: rgba(0,0,0,.82);
      color: #fff;
      font-size: 13px;
      padding: 8px 18px;
      border-radius: 20px;
      white-space: nowrap;
      z-index: 60;
      pointer-events: none;
      animation: toast-in .15s ease;
    }
    @keyframes toast-in {
      from { opacity: 0; transform: translateX(-50%) translateY(6px); }
      to   { opacity: 1; transform: translateX(-50%) translateY(0); }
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
      transition: color .15s;
      overflow: hidden;
    }
    .tab-btn.active-nav { color: var(--accent); }
    .tab-btn.inactive-nav { opacity: .5; }
    .tab-btn.inactive-nav:hover { opacity: .8; color: var(--text); }
    .tab-btn ha-icon { --mdc-icon-size: 22px; }
    .tab-btn span {
      font-size: 10px;
      font-weight: 500;
      letter-spacing: .3px;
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
  `;
f([
  G({ attribute: !1 })
], _.prototype, "hass", 2);
f([
  G({ attribute: !1 })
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
], _.prototype, "_selectedQueueId", 2);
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
], _.prototype, "_toast", 2);
_ = f([
  qe("ha-mass-card")
], _);
export {
  _ as HaMassCard
};
