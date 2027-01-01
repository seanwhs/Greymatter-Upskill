# User Guide — Greymatter Upskill v1.0
**Doc ID:** GMU-USER-001 · **Status:** Approved (2026-12-31) · **Audience:** learners

---

## 1. Start here
Open the site → pick a course card → read the first lesson → press **Run** on a code block. That's the whole onboarding. You don't need an account to learn, and your progress saves in the browser while you're a guest.

**Where to start?**
- Curious about AI → **AI Explorer** or **Data & Machine Learning**.
- Want everything → **The Full Brain 🧠** (all 27 courses in dependency order).

## 2. Courses & lessons
- Every course has units → lessons. A lesson has objectives, a short readable body, runnable code, key points, practice challenges, and a 3-question quiz.
- **Run** sends the code to a playground, pre-filled — Python runs real Python (numpy, pandas, matplotlib, scikit-learn included); web lessons open a live page sandbox.
- **Mark lesson complete** records it (+15 XP) and highlights the next lesson.
- TensorFlow lessons show code you can read and copy, but not run in the browser (it needs hardware Python doesn't have) — each such block explains why.

## 3. Quizzes
Answer all 3 questions → **Check answers**. Each question gets a verdict + explanation. All correct = +10 XP the first time. Retake as often as you like; XP won't repeat — the learning will.

## 4. Progress: XP, levels, streaks
| Action | XP |
|---|---|
| Complete a lesson | +15 |
| Perfect quiz score (first time) | +10 |
| Correct math practice answer | +3 |
| Complete a capstone | +25 |

**Levels:** 🧠 Neuron 0 · ⚡ Synapse 100 · 🌀 Axon 250 · 🧩 Cortex 500 · 🚀 Hemisphere 900 · 🌟 Polymath 1400 · 👑 Mastermind 2000.

**Streak 🔥:** study (complete/quiz/math) on consecutive calendar days to grow it; miss a day and it resets to 1. Honesty over guilt — streaks count activity, not time spent.

## 5. Badges
| Badge | How |
|---|---|
| 👣 First Contact | complete your first lesson |
| 🚶 Getting Somewhere | 5 lessons |
| 🏃 Momentum | 15 lessons |
| 🎓 Scholar | 30 lessons |
| ❓ Quiz Rookie | first perfect quiz |
| 🧾 Quiz Adept | 5 perfect quizzes |
| ➗ Math Wrangler | 25 math answers |
| 🧪 Hello, World | run code in any playground |
| 🔥 On a Roll | 3-day streak |
| 🧩 Cortex Online | reach Cortex (500 XP) |

## 6. Playgrounds (`/playground`)
- **Python tab:** editor + Run/Reset; stdout and errors shown separately; first load takes a few seconds (it's booting a real Python runtime in your browser).
- **Web tab:** type HTML/CSS/JS, see the page instantly; your `console.log` lines appear too.
- **Neural network tab:** train a small network live and watch loss/accuracy move — the backprop is visible, not hidden.
- Everything runs on your machine. Nothing you type is sent anywhere.

## 7. Math practice (`/math`)
Pick a category (Arithmetic, Fractions, Decimals, Percent, Algebra, Statistics, Probability) and difficulty 1–3. Problems are generated from seeds — the same seed gives the same problem forever, so you can share a tricky one with a friend. Fractions are checked exactly (`2/4` counts as `1/2`). Correct answers give +3 XP.

## 8. Dashboard & certificates
- `/dashboard`: XP ring + level, streak, badges (earned and pending), per-course progress, certificates.
- When a course is 100% done (all lessons + capstone): **Claim certificate** → confirm your name → download the PNG → share the verification link (`/certificates/<code>`) — anyone can check it's real.
- Name can be edited in your profile before claiming.

## 9. Guests & accounts
- **Guest:** progress lives in your browser (`localStorage`). Clearing browser data clears it — export a backup first (Dashboard → **Export JSON**).
- **Sign up:** after your first sign-in you'll be offered a one-click **merge** of your guest progress into your account. Nothing is lost — lessons, quizzes, counters all carry over.
- **Signed-in:** progress follows your account across devices. Sign in on the laptop, the streak continues.
- You can export your progress as JSON at any time (works even for the old Streamlit version's export files — import them too).

## 10. Privacy, plainly
No analytics. No ads. No tracking scripts. Guest mode uses no cookies. Signed-in, we store your name/email copy and your progress — that's all. Delete your account and everything tied to it goes with it.

## 11. FAQ
**Q: Why doesn't my TensorFlow code run?** Browser Python has no GPU/AVX runtime; TF needs one. The lessons teach concepts with runnable scikit-learn equivalents plus readable TF code.
**Q: The Python playground is slow the first time.** It downloads a full Python+data-science stack (once per session). After that it's cached.
**Q: I cleared my browser data and lost guest progress.** Guest progress lives in the browser only — that's the trade-off for needing no account. Next time, export a JSON backup or create an account.
**Q: Can I redo a quiz for XP?** No — XP is once per achievement. Redo for learning; the explanations stay.
**Q: Keyboard-only?** Yes — the whole platform is completable without a mouse.
**Q: Is it really free?** Yes. Free tiers (Vercel/Neon/Clerk) and FOSS code end to end.


## Animated diagrams

Some lessons open with a diagram. It starts paused. Use Play, Back, Next and Reset, or focus it and press the left and right arrow keys.

## Learning paths

- **Foundations First**: Math Foundations → Introduction to Command Line → How the Web Works → Python Programming
- **Web Development**: How the Web Works → HTML & CSS: Building the Web → JavaScript: Making the Web Move → React 19 → Next.js 16
- **Python Backend**: Python Programming → Introduction to SQL → Introduction to Databases → Introduction to NoSQL → Flask → FastAPI → Django
- **Data & Machine Learning**: Python Programming → Introduction to SQL → Introduction to Data Wrangling → Introduction to Data Science → Streamlit → Introduction to Machine Learning → Introduction to SciKit-Learn → Introduction to TensorFlow
- **AI Explorer**: Introduction to AI → Introduction to Machine Learning → Introduction to SciKit-Learn
- **Cybersecurity**: Introduction to Command Line → How the Web Works → Introduction to Application Security → Introduction to Networking → Introduction to Threat Hunting → Introduction to Malware Analysis → Introduction to DevSecOps
- **DevOps**: Introduction to Command Line → How the Web Works → Python Programming → Introduction to DevOps → Introduction to DevSecOps
- **The Full Brain**: every course.
