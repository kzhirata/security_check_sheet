        import { Router } from 'express';
        import multer from 'multer';
        import fs from 'fs';
        import OpenAI from 'openai';
        import { fileHandler } from './fileHandler';

        const router = Router();
        const upload = multer({ dest: 'uploads/' });

        // keep uploaded document texts in memory (development sample)
        let documentTexts: string[] = [];

        const client = new OpenAI({
          apiKey: process.env.OPENAI_API_KEY,
        });

        // upload endpoint: process and store texts
        router.post('/upload', upload.array('files'), async (req, res) => {
          try {
            const files = req.files as Express.Multer.File[] | undefined;
            if (!files || files.length === 0) {
              return res.status(400).json({ error: 'No files uploaded' });
            }

            const texts: string[] = [];
            for (const f of files) {
              const t = await fileHandler(f.path, f.mimetype);
              texts.push(t);
              try { fs.unlinkSync(f.path); } catch (e) {}
            }

            // For simplicity we replace stored documents with latest upload
            documentTexts = texts;
            res.json({ message: 'Files processed', count: texts.length });
          } catch (err: any) {
            console.error('upload error:', err);
            res.status(500).json({ error: err.message || 'Upload failed' });
          }
        });

        // chat endpoint: use stored documents + prompt
        router.post('/chat', async (req, res) => {
          try {
            const prompt = req.body?.prompt;
            if (!prompt || typeof prompt !== 'string' || prompt.trim() === '') {
              return res.status(400).json({ error: 'Prompt is required' });
            }

            const contextText = documentTexts.join('\n\n');
            const messages = [
              { role: 'system', content: 'あなたはアップロードされた資料を参照して質問に答えるアシスタントです。' },
              { role: 'user', content: `資料:
${contextText}

質問:
${prompt}` }
            ];

            const response = await client.chat.completions.create({
              model: 'gpt-4o-mini',
              messages,
            });

            const reply = response.choices?.[0]?.message?.content || '回答が生成できませんでした。';
            res.json({ reply });
          } catch (err: any) {
            console.error('chat error:', err);
            res.status(500).json({ error: err.message || 'Chat failed' });
          }
        });

        export default router;
