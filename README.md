# reanimated-worklet-capture-guard

Fails your tests when a Reanimated worklet captures a React element (which crashes on a device).

## Install

```sh
npm i -D reanimated-worklet-capture-guard
```

`babel.config.js`

```js
overrides: [
  {
    test: file => !file.includes("/node_modules/"),
    plugins: [require.resolve("reanimated-worklet-capture-guard/babel")],
  },
]
```

`jest.config.js`

```js
setupFiles: ["reanimated-worklet-capture-guard/jest-setup"]
```
