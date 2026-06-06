/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

export interface Student {
  id: string;
  name: string;
  progress: number;
  score: number;
  lastActive: string;
}

export interface Assignment {
  id: string;
  title: string;
  status: string;
  submitted: string;
}

export interface TeacherData {
  classCode: string;
  students: Student[];
  assignments: Assignment[];
}

export interface QuizChallenge {
  id: number;
  title: string;
  question: string;
  options: string[];
  correctIdx: number;
  explanation: string;
}

export interface StackFrame {
  name: string;
  state: 'calling' | 'returning';
  val: string | number;
}

export interface TreeNode {
  id: string;
  label: string;
  value: string | number;
  status: 'calling' | 'base' | 'returned';
  parentId: string | null;
}

export interface AlgorithmStep {
  array: number[];
  currentIdx?: number;
  status?: string[];
  left?: number | string;
  right?: number | string;
  mid?: number | string;
  variables: Record<string, string | number>;
  line: number;
  explanation: string;
  strugglingHelp: string;
  advancedAnalysis: string;
  type?: string;
  stack?: StackFrame[];
  treeNodes?: TreeNode[];
}

export interface AlgorithmComplexity {
  best: string;
  avg: string;
  worst: string;
  desc: string;
}

export interface AlgorithmInfo {
  id: string;
  name: string;
  enName: string;
  level: string;
  levelColor: string;
  color: string;
  themeColor: string;
  accentColor: string;
  borderColor: string;
  desc: string;
  pseudoCode: string[];
  complexity: AlgorithmComplexity;
}
