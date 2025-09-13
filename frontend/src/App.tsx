import React from 'react';
import { Chat } from './components/Chat';

export default function App() {
  return (
    <div style={{ maxWidth: 900, margin: '24px auto', padding: 12 }}>
      <h1 style={{ textAlign: 'center' }}>ChatGPT — ファイル参照チャット (dev)</h1>
      <Chat />
    </div>
  );
}
