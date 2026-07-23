const isReactElement = value =>
  typeof value === "object" &&
  value !== null &&
  typeof value.$$typeof === "symbol" &&
  String(value.$$typeof).startsWith("Symbol(react.")

const isPlainObject = value => {
  const prototype = Object.getPrototypeOf(value)
  return prototype === Object.prototype || prototype === null
}

const dataPropertyValues = value =>
  Object.keys(value)
    .map(key => Object.getOwnPropertyDescriptor(value, key))
    .filter(descriptor => descriptor !== undefined && "value" in descriptor)
    .map(descriptor => descriptor.value)

const closureReachesAReactElement = closure => {
  const alreadyVisited = new WeakSet()
  const reachesAnElement = value => {
    if (isReactElement(value)) return true
    if (typeof value === "function") {
      const nestedClosure = value.__closure
      return nestedClosure ? reachesAnElement(nestedClosure) : false
    }
    if (value === null || typeof value !== "object") return false
    if (alreadyVisited.has(value)) return false
    alreadyVisited.add(value)
    if (Array.isArray(value)) return value.some(reachesAnElement)
    if (!isPlainObject(value)) return false
    return dataPropertyValues(value).some(reachesAnElement)
  }
  return reachesAnElement(closure)
}

globalThis.__assertNoReactElementInWorkletClosure = worklet => {
  const closure = worklet.__closure
  if (closureReachesAReactElement(closure ?? {})) {
    const location = worklet.__initData?.location ?? "a worklet"
    throw new Error(
      `A worklet at ${location} captured a React element (or props containing one). ` +
        "Worklets are serialized to the UI thread, which cannot hold React elements — on a " +
        "device this throws [Worklets] Cannot copy value of type `FiberNode`. Capture the " +
        "specific serializable values you need (shared values, numbers, callbacks) rather than " +
        "props or elements.",
    )
  }
}
