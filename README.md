# Mind Forge: Advanced Cognitive Training PWA

**Mind Forge** is a professional-grade Progressive Web Application (PWA) designed to enhance, track, and analyze core executive functions. Built with a focus on neuroscientific principles and premium user experience, it transforms clinical cognitive tests into engaging, high-fidelity training sessions.

## 🧠 The Objective
The goal of Mind Forge is to provide a comprehensive **Cognitive Profile** of the user. Unlike simple brain games, Mind Forge aggregates performance across multiple domains to provide actionable insights into:
- **Memory**: Working memory and long-term consolidation.
- **Attention**: Selective scanning and sustained vigilance.
- **Inhibition**: Impulse control and interference resistance.
- **Flexibility**: The ability to switch between complex rules.
- **Processing Speed**: Raw decision-making and reaction velocity.

---

## 🎮 The Cognitive Suite (10 Mini-Games)

### 1. Memory Sequence (Working Memory)
- **Concept**: A visuospatial recall task.
- **Objective**: Memorize and repeat an increasing sequence of lit panels.
- **Scientific Goal**: Strengthens the *visuospatial sketchpad*—the part of working memory that handles visual information.

### 2. Go / No-Go (Inhibition)
- **Concept**: A test of behavioral response control.
- **Objective**: Tap on Green circles (Go) but resist tapping on Red ones (No-Go).
- **Scientific Goal**: Measures *motor inhibition*, essential for suppressing impulsive actions.

### 3. Visual Search (Attention)
- **Concept**: A selective attention task.
- **Objective**: Find a specific target (e.g., 'X') among a sea of distractors ('L').
- **Scientific Goal**: Enhances *feature integration* and visual scanning efficiency.

### 4. Pattern Match (Reasoning)
- **Concept**: Inductive logic test.
- **Objective**: Identify the missing piece in a geometric sequence.
- **Scientific Goal**: Trains *fluid intelligence* and the ability to detect underlying rules in novel data.

### 5. Task Switch (Flexibility)
- **Concept**: A set-shifting paradigm.
- **Objective**: Rapidly switch between classifying objects by Color vs. Shape.
- **Scientific Goal**: Measures *switch cost*—the cognitive load required to move between different mental rules.

### 6. N-Back (Working Memory Updating)
- **Concept**: Continuous recognition task.
- **Objective**: Indicate if the current item matches the one shown $N$ steps ago.
- **Scientific Goal**: The gold standard for *working memory updating* and mental maintenance.

### 7. Stroop Task (Executive Control)
- **Concept**: Interference control test.
- **Objective**: Name the *color* of the ink, ignoring the *meaning* of the word (e.g., the word "RED" written in Blue ink).
- **Scientific Goal**: Targets the *prefrontal cortex* to manage cognitive conflict and suppress dominant responses.

### 8. Rapid Categorization (Processing Speed)
- **Concept**: Speed-of-processing task.
- **Objective**: Classify numbers (Even/Odd) as fast as possible.
- **Scientific Goal**: Measures internal *latency* and the consistency of low-level decision-making.

### 9. Sustained Attention (Vigilance)
- **Concept**: A long-term focus test.
- **Objective**: Monitor a stream of stimuli for 60-90 seconds, reacting only to a rare target.
- **Scientific Goal**: Combat *vigilance decrement*—the natural decline in focus over time.

### 10. Delayed Recall (Memory Consolidation)
- **Concept**: Session-wide retention test.
- **Objective**: Memorize 5 words at the *start* of the routine and recall them at the *very end*.
- **Scientific Goal**: Measures *interference resistance* and the transformation of short-term memory into long-term consolidation.

---

## 🚀 Key Features

- **Adaptive Training Engine**: Automatically generates a daily routine of 4-5 games based on your history and areas needing improvement.
- **Dynamic Cognitive Profile**: A sophisticated algorithm that normalizes scores (0-100) using reaction time, accuracy, and consistency metrics.
- **Mobile-First Design**: A premium, touch-optimized PWA experience with fluid animations and haptic-like feedback.
- **Offline-First Persistence**: All progress is saved locally using `localStorage`, ensuring privacy and accessibility without a stable connection.

## 🛠️ Tech Stack
- **Framework**: Next.js (App Router)
- **Styling**: Tailwind CSS (Premium Tokens)
- **State/Hooks**: React Hooks (useDailyProgress, useDailyRoutineAdvanced)
- **Persistence**: LocalStorage with Custom Serialization

---

## 📈 Getting Started
1. Run `npm install` to install dependencies.
2. Run `npm run dev` to start the development server.
3. Access the dashboard to view your baseline.
4. Complete your first **Daily Training** to unlock your Cognitive Profile.

*Developed with ❤️ for Cognitive Enhancement.*
