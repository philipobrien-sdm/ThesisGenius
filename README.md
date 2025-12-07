# ThesisGenius: Reflective Thesis Journal & Coach

<img width="900" height="400" alt="Screenshot 2025-12-07 130436" src="https://github.com/user-attachments/assets/5569ce19-ba8b-439a-8ded-a50b598e3d06" />

ThesisGenius is an AI-powered reflective journaling tool designed to support university students through the complex process of writing a thesis or dissertation.

Unlike typical "AI writing" tools that generate content *for* you, ThesisGenius acts as a **"Reflective Mirror"**. It helps you structure your thoughts, track your emotional and technical growth, and document your journey without doing the academic work for you.

## Key Features

### 1. 🤖 Socratic AI Coach
- **Chat Interface:** Interact with an AI coach instructed to use the Socratic method. It asks probing questions to help you clarify your research question, methodology, and arguments.
- **Guardrails:** The AI is strictly instructed **not** to draft text for you, ensuring academic integrity. It focuses on planning, structure, and emotional support.

<img width="900" height="400" alt="Screenshot 2025-12-07 130447" src="https://github.com/user-attachments/assets/313b2820-1ca7-4b3b-89ae-20f584651c6b" />


### 2. 📊 Growth Metrics Dashboard
- **Automated Tracking:** As you chat, the system analyzes your entries in the background to estimate your competency level (0-5) across 10 key dimensions (e.g., Research Question Clarity, Resilience, Technical Skills).
- **Evidence-Based:** Hover over any metric in the dashboard to see the specific "evidence" or reason why the AI assigned that score based on your recent interactions.

<img width="900" height="400" alt="Screenshot 2025-12-07 130504" src="https://github.com/user-attachments/assets/fbca757f-3757-4085-b357-180adab0b833" />


### 3. 📝 Structured Journaling & Self-Checks
- **AI Drafting:** Generate structured weekly reflection reports based on your chat history, notes, and scratchpad.
- **Template Mode:** Manually fill out structured templates for weekly progress or final reports.
- **Growth Metric Self-Checks:** Manually add evidence for specific metrics within your journal entries. The AI analyzes this input to update your growth scores, ensuring the metrics accurately reflect your self-perception.
- **Missing Data Alerts:** The Final Report template automatically highlights areas where there isn't enough data to generate a score, prompting you to fill in the gaps.

### 4. 📒 Scratchpad
- **Informal Notes:** A dedicated space for quick thoughts, ideas, and reminders that don't belong in formal reports.
- **Context Aware:** Scratchpad notes are included as context when the AI helps you draft your formal journal entries.
- **Archive:** Keep your workspace clean by archiving old notes.

### 5. 📂 Portfolio Export
- **HTML Portfolio:** Generate a self-contained HTML file containing your growth charts, journal entries, and reflection history. Perfect for sharing with supervisors or keeping as a personal record.
- **JSON Backup:** Full import/export functionality to save your progress locally.

## Technology Stack
- **Frontend:** React, Tailwind CSS, Lucide Icons, Recharts
- **AI:** Google Gemini API (`gemini-2.5-flash`)
- **State:** LocalStorage persistence (Private & Client-side only)

## Usage

1. **Start a Session:** Go to the Chat tab and discuss your current thesis status.
2. **Review Metrics:** Check the Metrics tab to see how your confidence and skills are tracking.
3. **Draft a Journal:** Go to the Journals tab. Use "Analyze Active Chat" to turn your recent conversation into a structured weekly entry.
4. **Self-Check:** In the Journal editor, use the "Growth Metric Self-Check" section to manually provide evidence for specific skills if you feel the AI tracking is incomplete.
5. **Use Scratchpad:** Jot down ad-hoc ideas in the Scratchpad tab.
6. **Export:** Use the sidebar to export your full portfolio as HTML or backup your data as JSON.

## Disclaimer
This tool provides AI-generated insights and metrics which are estimates based on your input. They should be used for self-reflection purposes and not as an objective measure of academic performance.
