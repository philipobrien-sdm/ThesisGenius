import { ChatMessage, ReflectionNote, GrowthMetrics, JournalEntry, Sender, ChatSession } from '../types';

const now = new Date();
const oneWeek = 7 * 24 * 60 * 60 * 1000;

// Helper to create dates relative to now (simulating an 8-week program ending today)
const getDate = (weekIndex: number) => {
  // weekIndex 1 is 7 weeks ago, weekIndex 8 is today
  const weeksAgo = 8 - weekIndex;
  return new Date(now.getTime() - weeksAgo * oneWeek);
};

export const DEMO_METRICS: GrowthMetrics = {
  researchQuestionClarity: 5,
  projectPlanning: 5,
  timeManagement: 4,
  reflectionDepth: 5,
  litReviewUnderstanding: 4,
  methodologicalConfidence: 5,
  technicalSkills: 5,
  emotionalResilience: 4,
  problemSolving: 5,
  communicationClarity: 5,
};

const DEFAULT_EVIDENCE = {
    researchQuestionClarity: "Clear research path defined.",
    projectPlanning: "Timeline is realistic.",
    timeManagement: "On schedule.",
    reflectionDepth: "Good self-analysis.",
    litReviewUnderstanding: "Solid theoretical base.",
    methodologicalConfidence: "Method selected clearly.",
    technicalSkills: "Tools mastered.",
    emotionalResilience: "Handling stress well.",
    problemSolving: "Issues resolved effectively.",
    communicationClarity: "Articulated clearly.",
};

export const DEMO_SESSIONS: ChatSession[] = [
  {
    id: 'session_1',
    title: 'Phase 1: Scoping & Topic Selection',
    createdAt: getDate(1).toISOString(),
    lastModified: getDate(1).toISOString(),
    messages: [
      {
        id: 'w1_1',
        sender: Sender.USER,
        text: "I'm starting my thesis today. I want to work on AI for ocean conservation, but I'm struggling to narrow it down.",
        timestamp: getDate(1)
      },
      {
        id: 'w1_2',
        sender: Sender.AI,
        text: "A broad topic is a great start. To make it manageable, we need to find a specific problem. Are you interested in plastic pollution, coral reef health, or marine life tracking?",
        timestamp: getDate(1)
      }
    ]
  },
  {
    id: 'session_2',
    title: 'Phase 2: Methodology & Tech Stack',
    createdAt: getDate(3).toISOString(),
    lastModified: getDate(3).toISOString(),
    messages: [
      {
        id: 'w3_1',
        sender: Sender.USER,
        text: "I've decided to detect microplastics in sand samples. I'm debating between using a standard CNN or a Transformer-based vision model.",
        timestamp: getDate(3)
      },
      {
        id: 'w3_2',
        sender: Sender.AI,
        text: "That's a key methodological choice. Consider your constraints: Do you have a large dataset? Transformers usually require more data. What is your computational budget?",
        timestamp: getDate(3)
      }
    ]
  },
  {
    id: 'session_3',
    title: 'Phase 3: Results & Writing',
    createdAt: getDate(6).toISOString(),
    lastModified: getDate(8).toISOString(),
    messages: [
      {
        id: 'w6_1',
        sender: Sender.USER,
        text: "I'm finally getting results! The YOLO model achieved 88% mAP. I'm relieved because last week it was stuck at 60%.",
        timestamp: getDate(6)
      },
      {
        id: 'w6_2',
        sender: Sender.AI,
        text: "An 88% mAP is excellent progress. What changed from last week? Documenting the solution to the 'stuck at 60%' problem is just as important as the final number.",
        timestamp: getDate(6)
      },
      {
        id: 'w8_1',
        sender: Sender.USER,
        text: "I'm writing the conclusion now. I feel like I didn't do enough on the 'real-time' aspect, but the accuracy is good.",
        timestamp: getDate(8)
      },
      {
        id: 'w8_2',
        sender: Sender.AI,
        text: "It is common to feel the project is incomplete. In your conclusion, frame the 'real-time' aspect as 'Future Work'. This shows you understand the limitation and have a plan for it, which is academically mature.",
        timestamp: getDate(8)
      }
    ]
  }
];

export const DEMO_NOTES: ReflectionNote[] = [
  // Notes corresponding to the 8-week journey
  {
    id: 'n1', timestamp: getDate(1).toISOString(),
    summary: "Week 1: Defined research scope. Narrowed from 'Ocean AI' to 'Microplastic Detection'.",
    topic_tags: ['introduction', 'scope'], emotional_tone: "Optimistic",
    progress_updates: ["Selected topic"], obstacles: ["Scope too broad"], decisions: ["Focus on microplastics"], learning: ["Specific is better than ambitious"], tasks_planned: ["Lit review"], 
    metrics_snapshot: {...DEMO_METRICS, researchQuestionClarity: 3},
    metrics_evidence: {
        ...DEFAULT_EVIDENCE,
        researchQuestionClarity: "Narrowed focus from general AI to specific microplastic detection.",
        projectPlanning: "Defined Week 1 goals effectively."
    }
  },
  {
    id: 'n3', timestamp: getDate(3).toISOString(),
    summary: "Week 3: Methodology selection. Comparing CNN architectures.",
    topic_tags: ['methodology', 'technical'], emotional_tone: "Focused",
    progress_updates: ["Selected YOLOv8"], obstacles: ["Data requirements for Transformers"], decisions: ["Use CNN over Transformer"], learning: ["Match model to dataset size"], tasks_planned: ["Data collection"], 
    metrics_snapshot: {...DEMO_METRICS, methodologicalConfidence: 3},
    metrics_evidence: {
        ...DEFAULT_EVIDENCE,
        methodologicalConfidence: "Weighed CNN vs Transformers based on data constraints.",
        technicalSkills: "Understood hardware limitations for model training."
    }
  },
  {
    id: 'n6', timestamp: getDate(6).toISOString(),
    summary: "Week 6: Results breakthrough. Fixed overfitting, reached 88% mAP.",
    topic_tags: ['results', 'debugging'], emotional_tone: "Relieved",
    progress_updates: ["88% mAP achieved"], obstacles: ["Overfitting"], decisions: ["Added augmentation"], learning: ["Data quality affects model more than architecture"], tasks_planned: ["Write Discussion"], 
    metrics_snapshot: {...DEMO_METRICS, technicalSkills: 4},
    metrics_evidence: {
        ...DEFAULT_EVIDENCE,
        technicalSkills: "Implemented Mosaic Augmentation to solve overfitting.",
        problemSolving: "Debugged model stagnation at 60% mAP.",
        emotionalResilience: "Persisted through poor initial results."
    }
  }
];

export const DEMO_JOURNALS: JournalEntry[] = [
  {
    id: 'j1', type: 'WEEKLY', title: 'Week 1: Introduction & Problem Statement', dateRange: 'Week 1',
    createdAt: getDate(1).toISOString(),
    content: `# Week 1: Introduction & Problem Statement\n\n## Overview\nInitiated the thesis project. The primary goal this week was to define a researchable problem within the domain of AI for Ocean Conservation.\n\n## Achievements\n- Narrowed topic to **Microplastic Detection**.\n- Formulated draft Research Question: "How effective are lightweight CNNs at identifying microplastics in heterogeneous sand samples?"\n\n## Challenges\nStruggled with the desire to "save the ocean" vs. the need to write a feasible engineering thesis.\n\n## Plan for Next Week\n- Begin Literature Review (Chapter 2).\n- Find 10 seminal papers on plastic detection.`
  },
  {
    id: 'j2', type: 'WEEKLY', title: 'Week 2: Literature Review', dateRange: 'Week 2',
    createdAt: getDate(2).toISOString(),
    content: `# Week 2: Literature Review\n\n## Overview\nDeep dive into existing methods. Found that most existing research uses spectral analysis, which is expensive. Computer vision on standard images is a gap.\n\n## Key Learnings\n- **Gap Identified:** Low-cost, optical detection is under-researched.\n- **Theory:** Read "You Only Look Once" (Redmon et al.) to understand real-time detection constraints.\n\n## Plan for Next Week\n- Design Methodology (Chapter 3).`
  },
  {
    id: 'j3', type: 'WEEKLY', title: 'Week 3: Methodology Design', dateRange: 'Week 3',
    createdAt: getDate(3).toISOString(),
    content: `# Week 3: Methodology\n\n## Decisions\n- **Model:** Selected YOLOv8 due to the balance of speed and accuracy compared to Faster R-CNN.\n- **Data:** Will use the "Micro-plastic Beach" dataset from Kaggle.\n\n## Challenges\nUnsure about the hardware requirements. I may need to use Google Colab Pro.`
  },
  {
    id: 'j4', type: 'WEEKLY', title: 'Week 4: Data Collection & Prep', dateRange: 'Week 4',
    createdAt: getDate(4).toISOString(),
    content: `# Week 4: Data Implementation\n\n## Overview\nSpent the week cleaning data. The Kaggle dataset had many mislabeled sand grains.\n\n## Achievements\n- Wrote a Python script to filter corrupt images.\n- Split data 80/10/10 (Train/Val/Test).\n\n## Learning\nData cleaning takes 80% of the time. This is a cliché for a reason.`
  },
  {
    id: 'j5', type: 'WEEKLY', title: 'Week 5: Implementation Phase', dateRange: 'Week 5',
    createdAt: getDate(5).toISOString(),
    content: `# Week 5: Implementation\n\n## Status\nFirst prototype running. \n\n## Issues\nInitial results are poor (30% mAP). The model is confusing white sand grains with clear plastic fragments.\n\n## Plan\n- Tune hyperparameters.\n- Explore different loss functions.`
  },
  {
    id: 'j6', type: 'WEEKLY', title: 'Week 6: Results Analysis', dateRange: 'Week 6',
    createdAt: getDate(6).toISOString(),
    content: `# Week 6: Results\n\n## Breakthrough\nAchieved **88% mAP** after implementing Mosaic Augmentation. \n\n## Analysis\nThe model now robustly detects colored plastics, but still struggles with transparent ones. This is a statistically significant improvement over the baseline (72%).`
  },
  {
    id: 'j7', type: 'WEEKLY', title: 'Week 7: Discussion', dateRange: 'Week 7',
    createdAt: getDate(7).toISOString(),
    content: `# Week 7: Discussion\n\n## Interpretation\nThe results suggest that optical computer vision is viable for beach cleanup robots. \n\n## Limitations\n- Lighting conditions must be consistent.\n- Transparent plastic remains a challenge (Edge Case).\n\n## Writing\nDrafted Chapter 5 (Discussion).`
  },
  {
    id: 'j8', type: 'WEEKLY', title: 'Week 8: Conclusion & Final Polish', dateRange: 'Week 8',
    createdAt: getDate(8).toISOString(),
    content: `# Week 8: Conclusion\n\n## Summary\nThesis complete. The project successfully demonstrated a low-cost detection method.\n\n## Future Work\nI have proposed using polarized lenses to improve transparent object detection in future iterations.\n\n## Reflection\nThis journey taught me that research is iterative. The initial failure in Week 5 was necessary for the success in Week 6.`
  }
];
