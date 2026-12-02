const https = require('https');
const payload = JSON.stringify({
  manifest: { name: 'Default SDK Test' },
  code: { 'App.js': { type: 'CODE', contents: "import React from 'react'; import { Text } from 'react-native'; export default () => <Text>Hi</Text>;" } },
  dependencies: {},
});
const req = https.request('https://exp.host/--/api/v2/snack/save', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) },
}, (res) => {
  let b = '';
  res.on('data', c => b += c);
  res.on('end', () => {
    console.log(res.statusCode, b);
    const id = JSON.parse(b).id;
    https.get('https://snack.expo.dev/' + id, (r2) => {
      let d = '';
      r2.on('data', c => d += c);
      r2.on('end', () => {
        const m = d.match(/"sdkVersion":"[^"]+"/g);
        console.log('Default sdkVersion:', m);
      });
    });
  });
});
req.write(payload);
req.end();
