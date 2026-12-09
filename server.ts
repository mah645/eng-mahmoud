import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const firebaseConfigPath = path.resolve(__dirname, 'firebase-applet-config.json');
const firebaseConfig = JSON.parse(fs.readFileSync(firebaseConfigPath, 'utf8')) as {
  apiKey: string;
  projectId: string;
  firestoreDatabaseId: string;
};

const TEACHER_ADMIN_EMAIL = 'mahred99@gmail.com';
const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'text/plain',
  'text/markdown',
  'text/csv',
  'application/json',
  'image/png',
  'image/jpeg',
  'image/webp',
]);

async function verifyTeacherBearer(authHeader: string | undefined): Promise<{ uid: string; email: string } | null> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const idToken = authHeader.slice('Bearer '.length).trim();
  if (!idToken) return null;

  const lookupRes = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseConfig.apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
    }
  );
  if (!lookupRes.ok) return null;

  const lookupJson = (await lookupRes.json()) as {
    users?: Array<{ localId?: string; email?: string; emailVerified?: boolean }>;
  };
  const user = lookupJson.users?.[0];
  if (!user?.localId || !user.emailVerified) return null;

  const email = (user.email || '').toLowerCase();
  if (email === TEACHER_ADMIN_EMAIL) {
    return { uid: user.localId, email };
  }

  // Fallback check against Firestore /admins/{uid}
  const adminUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    firebaseConfig.projectId
  )}/databases/${encodeURIComponent(firebaseConfig.firestoreDatabaseId)}/documents/admins/${encodeURIComponent(
    user.localId
  )}`;
  const adminRes = await fetch(adminUrl, {
    headers: { Authorization: `Bearer ${idToken}` },
  });
  if (!adminRes.ok) return null;

  return { uid: user.localId, email };
}

interface BuildLessonBody {
  title?: string;
  track?: 'arabic' | 'languages';
  contentText?: string;
  fileBase64?: string;
  mimeType?: string;
}

function sanitizeJsonText(raw: string | undefined): string {
  const txt = (raw ?? '{}').trim();
  if (txt.startsWith('```')) {
    return txt.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
  }
  return txt;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '14mb' }));

  app.post('/api/materials/build-lesson', async (req: Request, res: Response) => {
    try {
      const teacher = await verifyTeacherBearer(req.headers.authorization);
      if (!teacher) {
        res.status(403).json({ error: 'Teacher Google authentication is required.' });
        return;
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        res.status(500).json({ error: 'GEMINI_API_KEY is missing in Settings > Secrets.' });
        return;
      }

      const body = (req.body || {}) as BuildLessonBody;
      const track = body.track === 'languages' ? 'languages' : body.track === 'arabic' ? 'arabic' : null;
      const title = typeof body.title === 'string' ? body.title.trim().slice(0, 200) : '';
      const contentText = typeof body.contentText === 'string' ? body.contentText.trim().slice(0, 120000) : '';
      const fileBase64 = typeof body.fileBase64 === 'string' ? body.fileBase64.trim() : '';
      const mimeType = typeof body.mimeType === 'string' ? body.mimeType.trim() : '';

      if (!track || !title) {
        res.status(400).json({ error: 'Title and valid track (arabic or languages) are required.' });
        return;
      }

      if (!contentText && (!fileBase64 || !ALLOWED_MIME_TYPES.has(mimeType))) {
        res.status(400).json({ error: 'Provide material text or a valid PDF/Image/Text file.' });
        return;
      }

      if (fileBase64.length > 12_000_000) {
        res.status(400).json({ error: 'Uploaded file is too large (max ~8 MB).' });
        return;
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];
      if (fileBase64 && mimeType) {
        parts.push({
          inlineData: {
            mimeType,
            data: fileBase64,
          },
        });
      }
      if (contentText) {
        parts.push({
          text: `Material Title: ${title}\n\nUploaded Lesson Text:\n${contentText}`,
        });
      } else {
        parts.push({
          text: `Material Title: ${title}\n\nExtract all educational content from the attached file.`,
        });
      }

      const langDirective =
        track === 'arabic'
          ? 'All output text (questions, options, answers, explanations, summaries) MUST be in clear academic Arabic (عربي), preserving programming keywords/syntax accurately.'
          : 'All output text (questions, options, answers, explanations, summaries) MUST be in clear academic English (Languages track).';

      const sharedInstruction = [
        'You are an expert Programming & Artificial Intelligence curriculum designer for ENG Mahmoud Reda Academy.',
        langDirective,
        'CRITICAL RULE: Every Q&A, question, option, term, and explanation MUST come strictly from the provided uploaded material — never invent external syllabus topics not supported by the material.',
        'All assessment questions must be medium to difficult level.',
      ].join(' ');

      const part1Prompt =
        'From the uploaded material, generate: (1) extractedSummary: thorough structured study notes summarizing the material cleanly in plain text; (2) studyQAs: 10 interactive Q&A study cards covering every part of the material; (3) chooseQuestions: 30 medium-to-hard multiple-choice (4-option) questions strictly from the material; (4) situationQuestions: 5 medium-to-hard compound practical scenario questions strictly from the material.';

      const part2Prompt =
        'From the uploaded material, generate: (1) essayQuestions: 10 medium-to-hard analytical essay questions with 3-5 grading keywords and a concise model answer + explanation strictly from the material; (2) termQuestions: 30 medium-to-hard scientific term definition prompts where the student must name the exact technical term, with acceptedTerms variations, modelAnswer, and explanation strictly from the material.';

      const [part1Res, part2Res] = await Promise.all([
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: { parts: [...parts, { text: part1Prompt }] },
          config: {
            systemInstruction: sharedInstruction,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                extractedSummary: { type: Type.STRING },
                studyQAs: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      partLabel: { type: Type.STRING },
                      question: { type: Type.STRING },
                      answer: { type: Type.STRING },
                      keyTakeaway: { type: Type.STRING },
                    },
                    required: ['partLabel', 'question', 'answer', 'keyTakeaway'],
                  },
                },
                chooseQuestions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      prompt: { type: Type.STRING },
                      options: { type: Type.ARRAY, items: { type: Type.STRING } },
                      correctIndex: { type: Type.INTEGER },
                      explanation: { type: Type.STRING },
                      difficulty: { type: Type.STRING },
                    },
                    required: ['prompt', 'options', 'correctIndex', 'explanation', 'difficulty'],
                  },
                },
                situationQuestions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      scenario: { type: Type.STRING },
                      prompt: { type: Type.STRING },
                      options: { type: Type.ARRAY, items: { type: Type.STRING } },
                      correctIndex: { type: Type.INTEGER },
                      explanation: { type: Type.STRING },
                    },
                    required: ['scenario', 'prompt', 'options', 'correctIndex', 'explanation'],
                  },
                },
              },
              required: ['extractedSummary', 'studyQAs', 'chooseQuestions', 'situationQuestions'],
            },
          },
        }),
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: { parts: [...parts, { text: part2Prompt }] },
          config: {
            systemInstruction: sharedInstruction,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                essayQuestions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      prompt: { type: Type.STRING },
                      keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
                      modelAnswer: { type: Type.STRING },
                      explanation: { type: Type.STRING },
                      difficulty: { type: Type.STRING },
                    },
                    required: ['prompt', 'keywords', 'modelAnswer', 'explanation', 'difficulty'],
                  },
                },
                termQuestions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      prompt: { type: Type.STRING },
                      acceptedTerms: { type: Type.ARRAY, items: { type: Type.STRING } },
                      modelAnswer: { type: Type.STRING },
                      explanation: { type: Type.STRING },
                    },
                    required: ['prompt', 'acceptedTerms', 'modelAnswer', 'explanation'],
                  },
                },
              },
              required: ['essayQuestions', 'termQuestions'],
            },
          },
        }),
      ]);

      const parsed1 = JSON.parse(sanitizeJsonText(part1Res.text)) as {
        extractedSummary?: string;
        studyQAs?: Array<{ partLabel: string; question: string; answer: string; keyTakeaway: string }>;
        chooseQuestions?: Array<{
          prompt: string;
          options: string[];
          correctIndex: number;
          explanation: string;
          difficulty?: string;
        }>;
        situationQuestions?: Array<{
          scenario: string;
          prompt: string;
          options: string[];
          correctIndex: number;
          explanation: string;
        }>;
      };

      const parsed2 = JSON.parse(sanitizeJsonText(part2Res.text)) as {
        essayQuestions?: Array<{
          prompt: string;
          keywords: string[];
          modelAnswer: string;
          explanation: string;
          difficulty?: string;
        }>;
        termQuestions?: Array<{
          prompt: string;
          acceptedTerms: string[];
          modelAnswer: string;
          explanation: string;
        }>;
      };

      res.json({
        extractedSummary: String(parsed1.extractedSummary || '').slice(0, 95000),
        studyQAs: Array.isArray(parsed1.studyQAs) ? parsed1.studyQAs : [],
        chooseQuestions: Array.isArray(parsed1.chooseQuestions) ? parsed1.chooseQuestions : [],
        situationQuestions: Array.isArray(parsed1.situationQuestions) ? parsed1.situationQuestions : [],
        essayQuestions: Array.isArray(parsed2.essayQuestions) ? parsed2.essayQuestions : [],
        termQuestions: Array.isArray(parsed2.termQuestions) ? parsed2.termQuestions : [],
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to extract lesson from uploaded material.';
      console.error('Material build-lesson error:', message);
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`ENG Mahmoud Reda Academy server running on http://0.0.0.0:${port}`);
  });
}

startServer();
