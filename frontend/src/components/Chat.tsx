import React, { useState, useRef, useEffect, ChangeEvent, FormEvent } from 'react';

type Msg = { role: 'user' | 'assistant'; text: string };

export const Chat: React.FC = () => {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [prompt, setPrompt] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    setFiles(Array.from(e.target.files));
  };

  const uploadFiles = async () => {
    if (files.length === 0) return;
    const fd = new FormData();
    files.forEach(f => fd.append('files', f));
    await fetch('/api/upload', { method: 'POST', body: fd });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    setMessages(prev => [...prev, { role: 'user', text: prompt }]);
    setLoading(true);

    try {
      await uploadFiles();

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: res.statusText }));
        throw new Error(err.error || 'Server error');
      }

      const data = await res.json();
      setMessages(prev => [...prev, { role: 'assistant', text: data.reply }]);
    } catch (err: any) {
      setMessages(prev => [...prev, { role: 'assistant', text: err.message || 'Error' }]);
    } finally {
      setLoading(false);
      setPrompt('');
      // keep files for subsequent questions unless user clears
    }
  };

  const clearFiles = () => setFiles([]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ border: '1px solid #e5e7eb', borderRadius: 8, padding: 12, minHeight: 320, maxHeight: 520, overflowY: 'auto', background: '#fff' }}>
        {messages.map((m, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start', marginBottom: 8 }}>
            <div style={{
              background: m.role === 'user' ? '#2563eb' : '#f3f4f6',
              color: m.role === 'user' ? 'white' : 'black',
              padding: '8px 12px',
              borderRadius: 12,
              maxWidth: '80%',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word'
            }}>
              <div dangerouslySetInnerHTML={{ __html: m.text.replace(/\n/g, '<br/>') }} />
            </div>
          </div>
        ))}
        <div ref={endRef} />
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} rows={4} placeholder="質問を入力（複数行可）" style={{ padding: 8, borderRadius: 6 }} />
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <input type="file" multiple onChange={handleFileChange} />
          <button type="submit" disabled={loading} style={{ padding: '8px 12px', borderRadius: 6, background: '#10b981', color: 'white', border: 'none' }}>
            {loading ? '送信中…' : '送信'}
          </button>
          <button type="button" onClick={clearFiles} style={{ padding: '8px 10px', borderRadius: 6, background: '#ef4444', color: 'white', border: 'none' }}>
            ファイルをクリア
          </button>
        </div>

        {files.length > 0 && (
          <div>
            <strong>選択中のファイル:</strong>
            <ul>
              {files.map((f, i) => <li key={i}>{f.name}</li>)}
            </ul>
          </div>
        )}
      </form>
    </div>
  );
};
