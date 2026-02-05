
export enum BlockCategory {
  CONTROL = 'Control Flow',
  FUNCTIONS = 'Functions',
  VARIABLES = 'Variables & Data',
  OPERATIONS = 'Operators',
  IO = 'Input/Output',
  STRING_OPS = 'String Operations',
  LIST_DICT_OPS = 'List & Dict Operations',
  ERROR_HANDLING = 'Error Handling',
  UTILITY = 'Utility',
}

export enum Skill {
  SYNTAX = 'Syntax',
  LOGIC = 'Logic',
  DATA_TYPES = 'Data Types',
  I_O = 'Input/Output',
  CONTROL_FLOW = 'Control Flow',
  FUNCTIONS = 'Functions',
  ALGORITHMS = 'Algorithms',
  DEBUGGING = 'Debugging'
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface InputDefinition {
  name: string;
  type: 'text' | 'number' | 'select';
  placeholder?: string;
  options?: string[];
  defaultValue?: string;
  validation?: {
    pattern: string;
    message: string;
  };
}

export interface NestableAreaDefinition {
  name: string;
  label: string;
}

export interface BlockDefinition {
  text: string;
  category: BlockCategory;
  syntax: string;
  inputs: InputDefinition[];
  nestableAreas?: NestableAreaDefinition[];
  template: string;
  color: string;
  accent: string;
  flow: boolean;
  isExpression: boolean;
}

export interface WorkspaceBlock {
  id: string;
  type: string;
  x?: number;
  y?: number;
  inputValues: { [key: string]: string };
  inputBlocks: { [key: string]: WorkspaceBlock | undefined };
  children: { [areaName: string]: WorkspaceBlock[] };
  validationErrors: { [key: string]: string | null };
}

export type Theme = 'light' | 'vscode-dark' | 'monokai' | 'dracula';

export interface UserProgress {
  completedLessonIds: string[];
  lastAccessed: { [lessonId: string]: string }; // ISO string
  skillPoints: { [key in Skill]?: number };
}

export interface ProjectData {
  blocks: WorkspaceBlock[];
  theme: Theme;
  timestamp: string;
}

export interface Lesson {
  id: string;
  title: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  description: string;
  objective: string;
  hint: string;
  initialBlocks: WorkspaceBlock[];
  
  pedagogy: {
    skills: Skill[];
    learningOutcomes: string[];
    commonPitfalls?: string[];
    estimatedMinutes: number;
  };

  metrics: {
    targetBlockCount: number;
    idealLoC: number;
  };

  quiz?: QuizQuestion;

  validation?: {
    expectedOutput?: string;
    codeContains?: string;
    regex?: string;
  };
}
