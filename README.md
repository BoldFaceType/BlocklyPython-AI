
# AI Architect Lab 🧪

**AI Architect Lab** is an elite computational thinking sandbox designed to bridge the gap between block-based visual programming and high-fidelity architectural design. Unlike traditional "toy" block editors, this lab leverages the **Gemini 3.0 API** to critique your logical structures against 2026 senior-engineer standards.

![Logo](https://img.shields.io/badge/Architect-Lab-blueviolet?style=for-the-badge)
![Python](https://img.shields.io/badge/Python-3.11-blue?style=for-the-badge&logo=python)
![Gemini](https://img.shields.io/badge/Gemini-3.0_Pro-orange?style=for-the-badge&logo=google)

## 🚀 Features

- **Visual Logic Mapping**: A high-density workspace where code structures are visualized as architectural blocks.
- **Native Python Execution**: Powered by Pyodide, your code runs directly in the browser with standard library support.
- **AI Logic Insight**: Instant markdown explanations of complex code blocks via `gemini-3-flash-preview`.
- **Senior Architect Critique**: Advanced reasoning from `gemini-3-pro-preview` that scores your code for scalability and edge-case resilience.
- **The Pathways System**: Curated lessons that track mastery using spaced repetition logic and cognitive load balancing.
- **Mastery Dashboard**: Track your XP across Syntax, Logic, Algorithms, and Debugging skills.

## 🛠️ How To Use

1. **Build**: Drag blocks from the **Toolbox** (left) onto the **Workspace**. 
2. **Connect**: Drop blocks into "sockets" (expressions) or "nested areas" (statement bodies).
3. **Run**: Hit the **Run** button to execute the generated Python code in the terminal.
4. **Critique**: Use the **Architect Critique** button to have an AI Senior Engineer review your work.
5. **Pathways**: Open the **Pathways** browser to start guided lessons and earn Skill Points (XP).

## 📥 Installation

This project is a high-performance ES module application.

### Prerequisites
- An API Key for Google Gemini (configured in your environment as `API_KEY`).

### Local Development
```bash
# Clone the repository
git clone https://github.com/your-username/architect-logic-lab.git

# Navigate to the root
cd architect-logic-lab

# Serve using any static server (e.g., Live Server or Vite)
npm install -g serve
serve .
```

## 📐 Lessons Schema

The Pathways system is powered by a robust JSON-based schema defined in `types.ts`. You can contribute new lessons by following this structure:

| Property | Type | Description |
| :--- | :--- | :--- |
| `id` | `string` | Unique identifier (kebab-case). |
| `title` | `string` | Human-readable lesson name. |
| `difficulty` | `enum` | Beginner, Intermediate, or Advanced. |
| `pedagogy` | `Object` | Skills targeted, Learning Outcomes, and Estimated Minutes. |
| `metrics` | `Object` | Target block count for "Efficiency" scoring. |
| `quiz` | `Object` | Active recall question, options, and explanation. |
| `validation` | `Object` | Expected stdout (Regex) or Code-containment rules. |

### Example Lesson Definition
```typescript
{
  id: 'loops-101',
  title: 'Infinite Possibilities',
  difficulty: 'Beginner',
  pedagogy: {
    skills: [Skill.CONTROL_FLOW, Skill.LOGIC],
    learningOutcomes: ['Understand while-loop termination', 'Avoid infinite loops'],
    estimatedMinutes: 5
  },
  metrics: { targetBlockCount: 2, idealLoC: 3 },
  validation: { expectedOutput: '1\n2\n3\n4\n5' }
}
```

## 📸 Screenshots

> [!NOTE]
> *Replace these placeholders with actual screenshots from your deployment.*

- **Workspace**: `![Workspace UI](docs/workspace.png)`
- **Architect Review**: `![AI Critique](docs/critique.png)`
- **Pathways**: `![Pathways Browser](docs/pathways.png)`

## ⚖️ License

Distributed under the MIT License. See `LICENSE` for more information.
