const test = require("node:test")
const assert = require("node:assert")
const babel = require("@babel/core")

require("./jest-setup")

const aReactElement = { $$typeof: Symbol.for("react.element") }

test("throws when a worklet closure captures a React element", () => {
  assert.throws(() =>
    globalThis.__assertNoReactElementInWorkletClosure({
      __closure: { children: aReactElement },
      __initData: { location: "Component.tsx" },
    }),
  )
})

test("passes when a worklet closure captures only serializable values", () => {
  assert.doesNotThrow(() =>
    globalThis.__assertNoReactElementInWorkletClosure({
      __closure: { count: 5, onDone: () => {} },
    }),
  )
})

test("throws when a nested worklet captures a React element", () => {
  const nestedWorklet = Object.assign(() => {}, {
    __closure: { children: aReactElement },
  })
  assert.throws(() =>
    globalThis.__assertNoReactElementInWorkletClosure({
      __closure: { nestedWorklet },
    }),
  )
})

test("babel plugin injects the check before a worklet is returned", () => {
  const transformedWorklet = [
    "var f = (function factory() {",
    "  var w = function () {};",
    "  w.__closure = {};",
    "  w.__workletHash = 123;",
    "  return w;",
    "})();",
  ].join("\n")
  const { code } = babel.transformSync(transformedWorklet, {
    plugins: [require("./babel")],
    configFile: false,
    babelrc: false,
  })
  assert.match(code, /__assertNoReactElementInWorkletClosure\(w\)/)
})
