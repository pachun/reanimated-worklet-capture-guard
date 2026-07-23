# @pachun/reanimated-worklet-capture-guard

[![npm](https://img.shields.io/npm/v/@pachun/reanimated-worklet-capture-guard)](https://www.npmjs.com/package/@pachun/reanimated-worklet-capture-guard)

Fails your tests when a Reanimated worklet captures a React element (which crashes on a device).

## Install

```sh
npm i -D @pachun/reanimated-worklet-capture-guard
```

```js
// babel.config.js
overrides: [
  {
    test: (file) => !file.includes("/node_modules/"),
    plugins: [
      require.resolve("@pachun/reanimated-worklet-capture-guard/babel"),
    ],
  },
];

// jest.config.js
setupFiles: ["@pachun/reanimated-worklet-capture-guard/jest-setup"];
```
