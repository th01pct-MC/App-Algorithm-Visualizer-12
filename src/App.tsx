/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Cpu, 
  Volume2, 
  VolumeX, 
  Play, 
  Pause, 
  Maximize2, 
  Minimize2, 
  Search, 
  Binary, 
  ArrowUpDown, 
  MousePointerClick, 
  RotateCw, 
  ListMinus, 
  Home, 
  Award, 
  Users, 
  GraduationCap, 
  LineChart, 
  Dribbble, 
  Trash2, 
  ChevronLeft, 
  ChevronRight, 
  ChevronsLeft, 
  ChevronsRight, 
  UserPlus, 
  Download, 
  CheckCircle, 
  Sparkles,
  Info,
  HelpCircle,
  Hash,
  Activity,
  ArrowRight
} from 'lucide-react';

import { AlgorithmStep, Student, TeacherData } from './types';
import { playSound } from './sound';
import { 
  DEFAULT_ARRAYS, 
  QUIZ_CHALLENGES, 
  INITIAL_TEACHER_DATA, 
  ALGORITHMS 
} from './data/algorithms';
import { generateAlgorithmSteps } from './data/stepsGenerator';

export default function App() {
  // Navigation & Role states
  const [currentTab, setCurrentTab] = useState<string>('home'); // 'home', 'visualizer', 'challenges', 'teacher'
  const [userRole, setUserRole] = useState<string>('student'); // 'student' or 'teacher'
  const [selectedAlgoId, setSelectedAlgoId] = useState<string>('linear_search');
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // Common Simulator State
  const [arrayInput, setArrayInput] = useState<string>("8, 3, 5, 9, 2, 7");
  const [targetValue, setTargetValue] = useState<string>("5");
  const [recursionNum, setRecursionNum] = useState<number>(4);
  const [recursionType] = useState<string>('factorial');
  const [traversalTask, setTraversalTask] = useState<string>('sum'); // 'sum', 'even', 'max'
  
  // Simulator execution state
  const [steps, setSteps] = useState<AlgorithmStep[]>([]);
  const [currentStepIdx, setCurrentStepIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1000); // ms per step
  const [simplifiedHelp, setSimplifiedHelp] = useState<boolean>(false);
  const [advancedHelp, setAdvancedHelp] = useState<boolean>(false);
  const [activeGuideSec, setActiveGuideSec] = useState<string>('overview');

  // Teacher State persistence
  const [teacherData, setTeacherData] = useState<TeacherData>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('algo12_teacher_data');
      return saved ? JSON.parse(saved) : INITIAL_TEACHER_DATA;
    }
    return INITIAL_TEACHER_DATA;
  });
  const [newStudentName, setNewStudentName] = useState<string>("");
  const [alertMsg, setAlertMsg] = useState<string | null>(null);

  // Quizzes persistence
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<Record<number, boolean>>({});
  const [totalScore, setTotalScore] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      return parseInt(localStorage.getItem('algo12_student_score') || '0', 10);
    }
    return 0;
  });

  // Track playback timer
  const timerRef = useRef<any>(null);

  // Custom visualizer container ref for fullscreen presentation
  const visualizerContainerRef = useRef<HTMLDivElement>(null);

  // Safe parse function
  const parseArrayInput = (str: string): number[] => {
    return str.split(',')
      .map(s => parseInt(s.trim(), 10))
      .filter(num => !isNaN(num));
  };

  // Generate steps based on selected algorithm and inputs
  const triggerGenerateSteps = () => {
    const arr = parseArrayInput(arrayInput);
    if (arr.length === 0) return;

    const target = parseInt(targetValue, 10) || 0;
    const computedSteps = generateAlgorithmSteps(
      selectedAlgoId,
      arr,
      target,
      recursionNum,
      recursionType,
      traversalTask
    );

    setSteps(computedSteps);
    setCurrentStepIdx(0);
  };

  // Re-generate step list whenever critical input changes
  useEffect(() => {
    triggerGenerateSteps();
    // Stop auto-player when algorithm/input shifts
    setIsPlaying(false);
  }, [selectedAlgoId, arrayInput, targetValue, recursionNum, recursionType, traversalTask]);

  // Handle Play/Pause logic
  useEffect(() => {
    if (isPlaying) {
      timerRef.current = setInterval(() => {
        setCurrentStepIdx((prevIdx) => {
          if (prevIdx < steps.length - 1) {
            // Trigger bleeps according to step type
            if (soundEnabled) {
              const nextStep = steps[prevIdx + 1];
              if (nextStep && nextStep.status) {
                if (nextStep.status.includes('comparing')) {
                  playSound('compare');
                } else if (nextStep.status.includes('wrong')) {
                  playSound('swap');
                }
              }
              if (prevIdx + 1 === steps.length - 1) {
                playSound('success');
              }
            }
            return prevIdx + 1;
          } else {
            setIsPlaying(false);
            return prevIdx;
          }
        });
      }, playbackSpeed);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isPlaying, steps, playbackSpeed, soundEnabled]);

  // Fullscreen support with graceful virtual fallback for secure iframes
  const toggleFullscreen = () => {
    if (soundEnabled) playSound('click');
    if (!isFullscreen) {
      try {
        if (visualizerContainerRef.current && visualizerContainerRef.current.requestFullscreen) {
          visualizerContainerRef.current.requestFullscreen().catch(() => {
            console.warn("Native fullscreen blocked by iframe permissions. Activating virtual widescreen presentation model.");
          });
        }
      } catch (e) {
        console.warn("Fullscreen API is disallowed. Using virtual fallback.");
      }
      setIsFullscreen(true);
    } else {
      try {
        if (document.exitFullscreen && document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        }
      } catch (e) {}
      setIsFullscreen(false);
    }
  };

  // Sound handler
  const toggleSound = () => {
    setSoundEnabled(!soundEnabled);
    if (!soundEnabled) {
      setTimeout(() => playSound('click'), 50);
    }
  };

  // Speed controls
  const adjustSpeed = (speedMs: number) => {
    if (soundEnabled) playSound('click');
    setPlaybackSpeed(speedMs);
  };

  // Add random inputs
  const makeRandomInput = (sorted = false) => {
    if (soundEnabled) playSound('click');
    const rand = Array.from({ length: 6 }, () => Math.floor(Math.random() * 12) + 2);
    if (sorted) {
      rand.sort((a, b) => a - b);
    }
    setArrayInput(rand.join(', '));
  };

  // Set predefined sample data
  const loadSampleData = (type: 'sorted' | 'normal') => {
    if (soundEnabled) playSound('click');
    if (type === 'sorted') {
      setArrayInput(DEFAULT_ARRAYS.searchSorted.join(', '));
    } else if (type === 'normal') {
      setArrayInput(DEFAULT_ARRAYS.search.join(', '));
    }
  };

  // Classroom simulations handlers
  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentName.trim()) return;
    if (soundEnabled) playSound('click');
    
    const newStudent: Student = {
      id: `HS${String(teacherData.students.length + 1).padStart(2, '0')}`,
      name: newStudentName.trim(),
      progress: 0,
      score: 0,
      lastActive: "Vừa đăng ký"
    };

    const updated = {
      ...teacherData,
      students: [...teacherData.students, newStudent]
    };
    
    setTeacherData(updated);
    localStorage.setItem('algo12_teacher_data', JSON.stringify(updated));
    setNewStudentName("");
    triggerToast("Đã thêm một học sinh mới vào danh sách lớp!");
  };

  // Trigger non-intrusive alert toast
  const triggerToast = (msg: string) => {
    setAlertMsg(msg);
    setTimeout(() => {
      setAlertMsg(null);
    }, 4000);
  };

  // Handle Quiz selection
  const handleAnswerQuiz = (qId: number, optionIdx: number) => {
    if (quizSubmitted[qId]) return;
    if (soundEnabled) playSound('click');
    setQuizAnswers(prev => ({ ...prev, [qId]: optionIdx }));
  };

  const handleSubmitQuiz = (qIdx: number) => {
    const quiz = QUIZ_CHALLENGES[qIdx];
    const selected = quizAnswers[quiz.id];
    if (selected === undefined) {
      triggerToast("Vui lòng chọn một đáp án trước khi nộp bài!");
      return;
    }
    setQuizSubmitted(prev => ({ ...prev, [quiz.id]: true }));
    
    if (selected === quiz.correctIdx) {
      if (soundEnabled) playSound('success');
      const extra = 20;
      const newScore = totalScore + extra;
      setTotalScore(newScore);
      localStorage.setItem('algo12_student_score', newScore.toString());
      triggerToast(`Tuyệt vời! Bạn trả lời chính xác và được cộng +${extra} điểm!`);
    } else {
      if (soundEnabled) playSound('fail');
      triggerToast("Tiếc quá, chưa chính xác. Hãy đọc kỹ phần giải thích nhé!");
    }
  };

  // Export mock report logic for teacher
  const handleExportExcel = () => {
    if (soundEnabled) playSound('success');
    let csvContent = "\ufeffMã số học sinh,Họ tên,Tiến trình học thuật toán (%),Điểm Thử Thách (Max 100),Hoạt động lần cuối\n";
    teacherData.students.forEach(s => {
      csvContent += `${s.id},${s.name},${s.progress}%,${s.score},${s.lastActive}\n`;
    });
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Bao_Cao_Lop_Hoc_${teacherData.classCode}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    triggerToast("Đã xuất và tải báo cáo định dạng CSV thành công!");
  };

  // Clear challenge states to retry
  const resetChallenges = () => {
    if (soundEnabled) playSound('click');
    setQuizAnswers({});
    setQuizSubmitted({});
    setTotalScore(0);
    localStorage.setItem('algo12_student_score', '0');
    triggerToast("Đã thiết lập lại điểm và các câu hỏi thử thách thành công.");
  };

  // Active step data with fallback
  const currentStep = steps[currentStepIdx] || {
    array: [],
    status: [],
    variables: {},
    line: 0,
    explanation: "Đang tải...",
    strugglingHelp: "Vui lòng chờ.",
    advancedAnalysis: ""
  };

  const algoInfo = ALGORITHMS[selectedAlgoId] || ALGORITHMS.linear_search;

  // Render algorithms helper icons
  const getAlgoIcon = (id: string, sizeClass = "w-6 h-6") => {
    switch (id) {
      case 'linear_search':
        return <Search className={sizeClass} />;
      case 'binary_search':
        return <Binary className={sizeClass} />;
      case 'bubble_sort':
        return <ArrowUpDown className={sizeClass} />;
      case 'selection_sort':
        return <MousePointerClick className={sizeClass} />;
      case 'recursion':
        return <RotateCw className={sizeClass} />;
      case 'array_traversal':
        return <ListMinus className={sizeClass} />;
      default:
        return <Cpu className={sizeClass} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col selection:bg-indigo-500/30">
      
      {/* ==========================================
          HEADER / BRAND NAVIGATION
          ========================================== */}
      <header className="border-b border-slate-900 bg-slate-900/80 backdrop-blur-md sticky top-0 z-50 px-4 py-3">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Logo Brand */}
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-tr from-indigo-500 to-purple-600 rounded-xl shadow-lg shadow-indigo-500/25">
              <Cpu className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-indigo-400 via-purple-300 to-pink-400 bg-clip-text text-transparent">
                Algorithm Visualizer 12
              </h1>
              <p className="text-xs text-slate-400 font-mono">Mô phỏng trực quan SGK Tin học 12</p>
            </div>
          </div>

          {/* Role selector & audio */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="bg-slate-950 p-1 rounded-lg border border-slate-800 flex">
              <button 
                id="role-student-btn"
                onClick={() => { if (soundEnabled) playSound('click'); setUserRole('student'); }}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${userRole === 'student' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
              >
                Vai Học Sinh
              </button>
              <button 
                id="role-teacher-btn"
                onClick={() => { if (soundEnabled) playSound('click'); setUserRole('teacher'); }}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${userRole === 'teacher' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
              >
                Vai Giáo Viên
              </button>
            </div>

            {/* Retro Sound button */}
            <button 
              id="sound-toggle-btn"
              onClick={toggleSound}
              className={`p-2 rounded-lg border transition-all ${soundEnabled ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400 hover:bg-indigo-500/20' : 'bg-slate-950 border-slate-800 text-slate-500 hover:text-slate-300'}`}
              title={soundEnabled ? "Tắt âm thanh bíp" : "Bật âm thanh bíp"}
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
            </button>

            {/* Student Score Badge */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/15 border border-amber-500/25 text-amber-400 font-mono text-xs">
              <Award className="w-4 h-4" />
              <span className="font-bold">{totalScore} điểm</span>
            </div>
          </div>

        </div>
      </header>

      {/* Navigation Sub-Menu */}
      <nav className="bg-slate-900 border-b border-slate-800 sticky top-[65px] z-40 px-4">
        <div className="max-w-7xl mx-auto flex items-center gap-1 overflow-x-auto py-2 scrollbar-none">
          <button 
            id="tab-home-btn"
            onClick={() => { if (soundEnabled) playSound('click'); setCurrentTab('home'); }}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 whitespace-nowrap ${currentTab === 'home' ? 'bg-slate-800 text-white border-b-2 border-indigo-500' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <Home className="w-3.5 h-3.5 text-indigo-400" />
            Trang Chủ
          </button>
          <button 
            id="tab-visualizer-btn"
            onClick={() => { if (soundEnabled) playSound('click'); setCurrentTab('visualizer'); }}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 whitespace-nowrap ${currentTab === 'visualizer' ? 'bg-slate-800 text-white border-b-2 border-indigo-500' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <Activity className="w-3.5 h-3.5 text-indigo-400" />
            Mô Phỏng Thuật Toán
          </button>
          <button 
            id="tab-challenges-btn"
            onClick={() => { if (soundEnabled) playSound('click'); setCurrentTab('challenges'); }}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 whitespace-nowrap ${currentTab === 'challenges' ? 'bg-slate-800 text-white border-b-2 border-indigo-500' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            Trắc Nghiệm Khảo Sát
          </button>
          <button 
            id="tab-teacher-btn"
            onClick={() => { if (soundEnabled) playSound('click'); setCurrentTab('teacher'); }}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 whitespace-nowrap ${currentTab === 'teacher' ? 'bg-slate-800 text-white border-b-2 border-indigo-500' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <GraduationCap className="w-3.5 h-3.5 text-indigo-400" />
            Bảng Quản Lý Lớp Học
          </button>
          <button 
            id="tab-guide-btn"
            onClick={() => { if (soundEnabled) playSound('click'); setCurrentTab('guide'); }}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 whitespace-nowrap ${currentTab === 'guide' ? 'bg-slate-800 text-white border-b-2 border-indigo-500' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <HelpCircle className="w-3.5 h-3.5 text-indigo-400" />
            Hướng Dẫn Sử Dụng
          </button>
        </div>
      </nav>

      {/* Toast alert system */}
      {alertMsg && (
        <div className="fixed bottom-5 right-5 z-50 px-5 py-3 rounded-xl bg-slate-900 border-2 border-indigo-500/80 text-slate-100 shadow-2xl flex items-center gap-3 animate-slide-up max-w-sm">
          <span className="p-1.5 bg-indigo-500/20 rounded-lg text-indigo-400 text-xs">💡</span>
          <p className="text-xs font-medium leading-relaxed">{alertMsg}</p>
        </div>
      )}

      {/* ==========================================
          MAIN AREA CONTAINERS
          ========================================== */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:py-8">

        {/* ------------------------------------------
            TAB 1: HOME PAGE / DASHBOARD
            ------------------------------------------ */}
        {currentTab === 'home' && (
          <div className="space-y-8 animate-fade-in">
            {/* Hero Section */}
            <div className="text-center py-12 px-6 rounded-3xl bg-gradient-to-b from-indigo-950/40 via-purple-950/20 to-slate-950 border border-slate-800 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-72 h-72 bg-indigo-500/10 rounded-full blur-[120px]" />
              <div className="absolute bottom-0 right-10 w-48 h-48 bg-purple-500/10 rounded-full blur-[90px]" />
              
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold uppercase tracking-wider mb-6">
                ✨ GIẢI PHÁP TRỰC QUAN HÓA TIN HỌC 12 ĐỘC QUYỀN
              </div>
              <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight mb-4">
                Algorithm Visualizer 12
              </h2>
              <p className="text-sm md:text-base text-slate-300 max-w-3xl mx-auto font-light leading-relaxed">
                Mô phỏng chân thực từng nhịp chạy lệnh của mảng, cây tìm kiếm và đệ quy. <span className="text-indigo-400 font-semibold">“Dành cho cả học sinh yếu lẫn học sinh khá giỏi”</span>.
              </p>
              <div className="mt-8 flex justify-center gap-4 flex-wrap">
                <button 
                  id="hero-start-visualizer-btn"
                  onClick={() => { if (soundEnabled) playSound('click'); setCurrentTab('visualizer'); }}
                  className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold rounded-xl text-xs shadow-lg shadow-indigo-600/20 transform active:scale-95 transition-all"
                >
                  Bắt đầu mô phỏng ngay
                </button>
                <button 
                  id="hero-play-challenges-btn"
                  onClick={() => { if (soundEnabled) playSound('click'); setCurrentTab('challenges'); }}
                  className="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 font-semibold rounded-xl text-xs active:scale-95 transition-all"
                >
                  Luyện tập thử thách điểm thưởng
                </button>
                <button 
                  id="hero-view-guide-btn"
                  onClick={() => { if (soundEnabled) playSound('click'); setCurrentTab('guide'); }}
                  className="px-6 py-3 bg-indigo-950/40 hover:bg-indigo-900/40 text-indigo-300 border border-indigo-500/30 font-semibold rounded-xl text-xs active:scale-95 transition-all flex items-center gap-1"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  Hướng dẫn sử dụng
                </button>
              </div>
            </div>

            {/* Quick Overview Section */}
            <div className="space-y-4">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-2">
                <div>
                  <h3 className="text-lg font-bold tracking-tight">Mục Lục Các Thuật Toán Trọng Tâm</h3>
                  <p className="text-xs text-slate-400">Chọn 1 trong 6 thuật toán nền tảng cốt lõi của SGK Tin học 12 mới</p>
                </div>
                <div className="text-[10px] text-indigo-400 font-mono border border-indigo-500/25 bg-indigo-500/5 px-2.5 py-1 rounded">
                  Chương trình chuẩn Quốc gia 2026
                </div>
              </div>

              {/* Grid cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {Object.values(ALGORITHMS).map((algo) => (
                  <div 
                    key={algo.id}
                    className="group bg-slate-900 border border-slate-800 hover:border-indigo-500/40 rounded-2xl p-5 hover:shadow-xl hover:shadow-indigo-500/5 transition-all duration-300 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-4">
                        <div className={`p-3 rounded-xl bg-gradient-to-br ${algo.themeColor} text-white shadow-md`}>
                          {getAlgoIcon(algo.id, "w-5 h-5")}
                        </div>
                        <span className={`text-[10px] px-2.5 py-1 rounded-full border font-bold ${algo.levelColor}`}>
                          {algo.level}
                        </span>
                      </div>
                      
                      <h4 className="text-sm font-bold group-hover:text-indigo-300 transition-colors">
                        {algo.name}
                      </h4>
                      <p className="text-[10px] text-slate-500 font-mono mb-2">{algo.enName}</p>
                      <p className="text-xs text-slate-450 leading-relaxed line-clamp-3">
                        {algo.desc}
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-slate-800/60 flex items-center justify-between">
                      <div className="text-[10px] font-mono text-slate-500">
                        Phức tạp: <span className="text-slate-300 font-bold">{algo.complexity.avg}</span>
                      </div>
                      <button 
                        onClick={() => {
                          if (soundEnabled) playSound('click');
                          setSelectedAlgoId(algo.id);
                          setCurrentTab('visualizer');
                        }}
                        className="text-xs font-bold text-indigo-400 group-hover:text-indigo-300 flex items-center gap-1"
                      >
                        Mô phỏng 
                        <ArrowRight className="w-3.5 h-3.5 transform group-hover:translate-x-1 transition-transform" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Platform Guides */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-900/50 p-6 rounded-2xl border border-slate-800/85">
              <div className="space-y-3">
                <div className="inline-flex px-2 py-1 bg-indigo-500/10 text-indigo-400 rounded text-xs font-semibold">🔑 Cho Giáo Viên</div>
                <h4 className="text-sm font-bold">Thuyết trình giảng dạy sinh động</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Giáo viên có thể chuyển đổi linh hoạt sang <b>Chế độ trình chiếu toàn màn hình</b>, tăng chỉnh tốc độ của các phép gán biến chốt chặn để phân tích nguyên lý một cách sư phạm và dễ hiểu nhất.
                </p>
              </div>
              <div className="space-y-3">
                <div className="inline-flex px-2 py-1 bg-purple-500/10 text-purple-400 rounded text-xs font-semibold">🎓 Cho Học Sinh</div>
                <h4 className="text-xs font-bold">Tự chủ củng cố kiến thức</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Học sinh chủ động nạp thêm giá trị, chạy mẫu, quan sát sơ đồ đệ quy giai thừa dạng cây lệnh lồng nhau kết hợp với giải thích trực quan dễ thương giúp vượt qua thử thách trắc nghiệm.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ------------------------------------------
            TAB 2: CORE VISUALIZER ENGINE
            ------------------------------------------ */}
        {currentTab === 'visualizer' && (
          <div ref={visualizerContainerRef} className={`space-y-6 animate-fade-in ${isFullscreen ? 'fixed inset-0 z-50 bg-slate-950 p-6 overflow-y-auto' : ''}`}>
            
            {/* Simulation Header */}
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 bg-slate-900 p-5 rounded-2xl border border-slate-800">
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-xl bg-gradient-to-br ${algoInfo.themeColor} text-white`}>
                  {getAlgoIcon(algoInfo.id, "w-6 h-6")}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg md:text-xl font-bold">{algoInfo.name}</h2>
                    <span className="text-[10px] text-slate-500 font-mono">({algoInfo.enName})</span>
                  </div>
                  <p className="text-xs text-slate-450 mt-1 max-w-2xl">{algoInfo.desc}</p>
                </div>
              </div>

              {/* presentation actions */}
              <div className="flex items-center gap-3">
                <button 
                  id="fullscreen-toggle-btn"
                  onClick={toggleFullscreen}
                  className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-semibold rounded-lg flex items-center gap-2 border border-slate-700 transition-all active:scale-95"
                  title="Thích hợp trình chiếu trên lớp học"
                >
                  {isFullscreen ? (
                    <>
                      <Minimize2 className="w-3.5 h-3.5" />
                      <span>Thu nhỏ</span>
                    </>
                  ) : (
                    <>
                      <Maximize2 className="w-3.5 h-3.5" />
                      <span>💻 Chế độ Trình Chiếu</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Quick Algorithm tab picker inside visualizer */}
            <div className="grid grid-cols-3 md:grid-cols-6 gap-2 bg-slate-950 p-1.5 rounded-xl border border-slate-800/80">
              {Object.values(ALGORITHMS).map((a) => (
                <button
                  key={a.id}
                  id={`algo-tab-${a.id}`}
                  onClick={() => {
                    if (soundEnabled) playSound('click');
                    setSelectedAlgoId(a.id);
                  }}
                  className={`py-2 px-1 text-xs font-bold rounded-lg transition-all text-center whitespace-nowrap overflow-hidden text-ellipsis ${selectedAlgoId === a.id ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'}`}
                >
                  {a.name}
                </button>
              ))}
            </div>

            {/* main visual layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* LEFT COLUMN: Controls & Visualization Sandbox (8 cols) */}
              <div className="lg:col-span-8 space-y-6">
                
                {/* Visualizer Frame Box */}
                <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 flex flex-col justify-between min-h-[350px] relative shadow-lg">
                  
                  {/* Status Indicator Bar */}
                  <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800/60">
                    <span className="text-xs font-mono text-indigo-400 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                      Trạng thái mô phỏng
                    </span>
                    <span className="text-xs bg-slate-800 text-slate-350 font-mono px-2 py-0.5 rounded-md">
                      Bước: {currentStepIdx + 1} / {steps.length}
                    </span>
                  </div>

                  {/* ACTIVE GRAPHIC SIMULATOR FRAME */}
                  <div id="graphic-simulator-frame" className="flex-1 flex flex-col items-center justify-center py-6">
                    {selectedAlgoId !== 'recursion' ? (
                      /* Array based visualizer (5 algos) */
                      <div className="w-full space-y-8">
                        <div className="flex flex-wrap items-end justify-center gap-3 md:gap-4 px-2">
                          {(currentStep.array || []).map((val, idx) => {
                            const itemStatus = currentStep.status?.[idx] || 'inactive';
                            
                            // Style class names map
                            let styleClass = "bg-slate-800 border-slate-700 text-slate-200"; // default inactive
                            if (itemStatus === 'active') {
                              styleClass = "bg-blue-600/30 border-blue-500 text-blue-300 shadow-md";
                            } else if (itemStatus === 'comparing') {
                              styleClass = "bg-yellow-500/35 border-yellow-500 text-yellow-300 animate-pulse shadow-md";
                            } else if (itemStatus === 'wrong') {
                              styleClass = "bg-red-500/20 border-red-500/60 text-red-400 opacity-60";
                            } else if (itemStatus === 'found') {
                              styleClass = "bg-emerald-500/30 border-emerald-500 text-emerald-300 shadow-lg font-bold scale-105";
                            }

                            // Left, right, mid indicators
                            const isLeft = selectedAlgoId === 'binary_search' && currentStep.left === idx;
                            const isRight = selectedAlgoId === 'binary_search' && currentStep.right === idx;
                            const isMid = selectedAlgoId === 'binary_search' && currentStep.mid === idx;

                            return (
                              <div key={idx} className="flex flex-col items-center gap-2">
                                {/* Markers for binary search */}
                                <div className="h-6 flex items-center justify-center font-mono text-[10px] font-bold">
                                  {isLeft && <span className="bg-blue-500/20 text-blue-400 px-1 rounded">L</span>}
                                  {isMid && <span className="bg-yellow-500/20 text-yellow-400 px-1 rounded mx-0.5">M</span>}
                                  {isRight && <span className="bg-purple-500/20 text-purple-400 px-1 rounded">R</span>}
                                </div>

                                {/* Main Array Bar Node */}
                                <div className={`relative w-12 md:w-16 h-12 md:h-16 rounded-xl border-2 flex items-center justify-center text-base md:text-xl font-bold transition-all duration-300 ${styleClass}`}>
                                  {val}
                                </div>

                                {/* Element Index Label */}
                                <span className="text-[10px] font-mono text-slate-550">A[{idx}]</span>
                              </div>
                            );
                          })}
                        </div>

                        {/* Legends explanation */}
                        <div className="flex flex-wrap items-center justify-center gap-4 text-xs pt-4 border-t border-slate-800/40">
                          <span className="flex items-center gap-1.5 text-slate-400">
                            <span className="w-3 h-3 rounded bg-blue-500/30 border border-blue-500 block" />
                            Đang xét / Hoạt động
                          </span>
                          <span className="flex items-center gap-1.5 text-slate-400">
                            <span className="w-3 h-3 rounded bg-yellow-500/30 border border-yellow-500 block animate-pulse" />
                            So sánh
                          </span>
                          <span className="flex items-center gap-1.5 text-slate-400">
                            <span className="w-3 h-3 rounded bg-red-500/20 border border-red-500/60 block" />
                            Không khớp / Sai vị trí
                          </span>
                          <span className="flex items-center gap-1.5 text-slate-400">
                            <span className="w-3 h-3 rounded bg-emerald-500/30 border border-emerald-500 block" />
                            Thành công / Đã xếp xong
                          </span>
                        </div>
                      </div>
                    ) : (
                      /* RECURSION CALL VISUALIZER (Call Tree & Stack sidebar) */
                      <div className="w-full grid grid-cols-1 md:grid-cols-12 gap-4">
                        
                        {/* Call Tree Area */}
                        <div className="md:col-span-8 bg-slate-950/60 p-4 rounded-xl border border-slate-800 flex flex-col items-center justify-center min-h-[220px]">
                          <span className="text-[10px] text-slate-500 font-mono mb-4 block text-center uppercase tracking-wider">Cây Lời Gọi Hàm Đệ Quy</span>
                          
                          <div className="flex flex-col items-center gap-6 w-full">
                            {(currentStep.treeNodes || []).map((node) => {
                              let nodeStyle = "bg-slate-800 text-slate-300 border-slate-700";
                              if (node.status === 'calling') nodeStyle = "bg-pink-500/20 text-pink-400 border-pink-500 animate-pulse";
                              else if (node.status === 'base') nodeStyle = "bg-emerald-500/30 text-emerald-300 border-emerald-500 font-bold";
                              else if (node.status === 'returned') nodeStyle = "bg-indigo-500/30 text-indigo-300 border-indigo-500";

                              return (
                                <div key={node.id} className="flex flex-col items-center gap-1 relative w-full max-w-[150px]">
                                  {node.parentId && (
                                    <div className="absolute -top-4 w-0.5 h-4 bg-indigo-500/50" />
                                  )}
                                  <div className={`px-3 py-1.5 rounded-lg border text-xs font-mono transition-all duration-300 ${nodeStyle} text-center`}>
                                    {node.label} <span className="font-bold text-white">{node.value !== '?' ? `→ ${node.value}` : ''}</span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Call Stack Sidebar */}
                        <div className="md:col-span-4 bg-slate-950/80 p-4 rounded-xl border border-slate-800 flex flex-col justify-end">
                          <span className="text-[10px] text-slate-500 font-mono text-center mb-3 pb-2 border-b border-slate-800 block uppercase tracking-wider">
                            Ngăn xếp Stack Frame
                          </span>
                          <div className="flex flex-col-reverse gap-2 min-h-[160px] justify-start overflow-y-auto pt-2">
                            {currentStep.stack && currentStep.stack.length > 0 ? (
                              currentStep.stack.map((frame, fIdx) => (
                                <div 
                                  key={fIdx} 
                                  className={`p-2 rounded border text-xs font-mono flex items-center justify-between transition-all ${
                                    frame.state === 'calling' 
                                      ? 'bg-pink-500/10 border-pink-500/30 text-pink-300' 
                                      : 'bg-indigo-500/10 border-indigo-500/30 text-indigo-300'
                                  }`}
                                >
                                  <span>{frame.name}</span>
                                  <span className="text-[10px] bg-slate-900 px-1.5 py-0.5 rounded text-slate-455">
                                    {frame.val}
                                  </span>
                                </div>
                              ))
                            ) : (
                              <div className="text-center text-slate-600 text-xs py-10 italic">
                                Ngăn xếp trống rỗng
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* STEP VALUE BOX / METRICS */}
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 mt-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                    {Object.entries(currentStep.variables || {}).map(([key, val]) => {
                      // translate keys for students
                      const labels: Record<string, string> = {
                        i: 'Chỉ số i',
                        val: 'A[i] hiện tại',
                        target: 'Giá trị tìm (x)',
                        compCount: 'Số lần so sánh',
                        stepsCount: 'Bước thực hiện',
                        left: 'Biên Trái (L)',
                        right: 'Biên Phải (R)',
                        mid: 'Vị trí giữa (M)',
                        divisions: 'Số lần chia đôi',
                        swapCount: 'Số lần đổi chỗ',
                        passCount: 'Lượt duyệt',
                        maxVal: 'Giá trị lớn nhất',
                        minIdx: 'Index nhỏ nhất',
                        sum: 'Tổng tích lũy (sum)',
                        count: 'Máy đếm (count)',
                        currentVal: 'Phần tử quét',
                        check: 'Kiểm tra',
                        callCount: 'Số lần gọi hàm',
                        activeNode: 'Lời gọi hiện tại',
                        result: 'Kết quả cuối'
                      };
                      return (
                        <div key={key} className="bg-slate-900/50 p-2 rounded-lg border border-slate-800">
                          <span className="text-[9px] text-slate-500 uppercase block font-semibold tracking-wider">
                            {labels[key] || key}
                          </span>
                          <span className="text-xs font-mono font-bold text-slate-300 block mt-0.5">
                            {val.toString()}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* PLAYBACK CONTROLLER CONSOLE */}
                <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-4 shadow-md">
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                    
                    {/* Execution Buttons */}
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        onClick={() => { if (soundEnabled) playSound('click'); setCurrentStepIdx(0); }}
                        disabled={currentStepIdx === 0}
                        className="p-2.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:hover:bg-slate-800 text-slate-300 rounded-lg border border-slate-700 transition-all active:scale-95"
                        title="Về bước đầu tiên"
                      >
                        <ChevronsLeft className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => { if (soundEnabled) playSound('click'); setCurrentStepIdx(prev => Math.max(0, prev - 1)); }}
                        disabled={currentStepIdx === 0}
                        className="px-3 py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:hover:bg-slate-800 text-slate-350 rounded-lg border border-slate-700 transition-all active:scale-95 flex items-center gap-1 text-xs font-semibold"
                        title="Quay lại một bước"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                        Trước
                      </button>

                      {/* Play / Pause Toggle */}
                      <button
                        id="play-pause-toggle-btn"
                        onClick={() => {
                          if (soundEnabled) playSound('click');
                          setIsPlaying(!isPlaying);
                        }}
                        className={`px-5 py-2 rounded-lg font-bold text-xs text-white shadow-md flex items-center gap-1.5 transform active:scale-95 transition-all ${
                          isPlaying 
                            ? 'bg-amber-600 hover:bg-amber-500' 
                            : 'bg-indigo-600 hover:bg-indigo-500'
                        }`}
                      >
                        {isPlaying ? (
                          <>
                            <Pause className="w-3.5 h-3.5" />
                            <span>Tạm Dừng</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5" />
                            <span>Tự Động</span>
                          </>
                        )}
                      </button>

                      <button
                        onClick={() => { if (soundEnabled) playSound('click'); setCurrentStepIdx(prev => Math.min(steps.length - 1, prev + 1)); }}
                        disabled={currentStepIdx === steps.length - 1}
                        className="px-3 py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:hover:bg-slate-800 text-slate-355 rounded-lg border border-slate-700 transition-all active:scale-95 flex items-center gap-1 text-xs font-semibold"
                        title="Đến bước tiếp theo"
                      >
                        Tiếp
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => { if (soundEnabled) playSound('click'); setCurrentStepIdx(steps.length - 1); }}
                        disabled={currentStepIdx === steps.length - 1}
                        className="p-2.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:hover:bg-slate-800 text-slate-300 rounded-lg border border-slate-700 transition-all active:scale-95"
                        title="Đến kết quả cuối cùng"
                      >
                        <ChevronsRight className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Speed Selector Slider */}
                    <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
                      <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 whitespace-nowrap">Tốc độ:</span>
                      <div className="bg-slate-950 p-1 rounded-lg border border-slate-800 flex text-[10px] font-bold uppercase tracking-wider">
                        <button 
                          onClick={() => adjustSpeed(1800)}
                          className={`px-2.5 py-1 rounded transition-all ${playbackSpeed === 1800 ? 'bg-indigo-600 text-white shadow' : 'text-slate-500 hover:text-slate-300'}`}
                        >
                          Chậm
                        </button>
                        <button 
                          onClick={() => adjustSpeed(1000)}
                          className={`px-2.5 py-1 rounded transition-all ${playbackSpeed === 1000 ? 'bg-indigo-600 text-white shadow' : 'text-slate-500 hover:text-slate-300'}`}
                        >
                          Thường
                        </button>
                        <button 
                          onClick={() => adjustSpeed(400)}
                          className={`px-2.5 py-1 rounded transition-all ${playbackSpeed === 400 ? 'bg-indigo-600 text-white shadow' : 'text-slate-500 hover:text-slate-300'}`}
                        >
                          Nhanh
                        </button>
                      </div>
                    </div>

                  </div>

                  {/* Progress Line Bar */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                      <span>Tiến độ mô phỏng</span>
                      <span>{steps.length > 0 ? Math.round(((currentStepIdx + 1) / steps.length) * 100) : 0}%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                      <div 
                        className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-300" 
                        style={{ width: `${steps.length > 0 ? ((currentStepIdx + 1) / steps.length) * 100 : 0}%` }}
                      />
                    </div>
                  </div>
                </div>

              </div>

              {/* RIGHT COLUMN: Inputs & Code & Explanations Panel (4 cols) */}
              <div className="lg:col-span-4 space-y-6">
                
                {/* Visualizer Configuration Form */}
                <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 space-y-4">
                  <h3 className="text-xs font-bold uppercase text-slate-450 tracking-wider pb-2 border-b border-slate-800">
                    Cấu hình dữ liệu đầu vào
                  </h3>
                  
                  {selectedAlgoId !== 'recursion' ? (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-400 mb-1">Mảng số nguyên (cách nhau bằng dấu phẩy):</label>
                        <input
                          type="text"
                          value={arrayInput}
                          onChange={(e) => setArrayInput(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-200 font-mono focus:border-indigo-500 focus:outline-none"
                        />
                      </div>

                      {/* Display warning if binary search is selected */}
                      {selectedAlgoId === 'binary_search' && (
                        <div className="p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20 text-[11px] space-y-1">
                          <p className="font-bold text-yellow-400">⚠️ Quy định Sách giáo khoa:</p>
                          <p className="text-slate-350">Tìm kiếm nhị phân bắt buộc mảng phải được sắp xếp trước. Hệ thống tự động kích hoạt hoán vị sắp xếp mẫu.</p>
                          <div className="flex gap-2 mt-2">
                            <button 
                              onClick={() => loadSampleData('sorted')}
                              className="px-2 py-0.5 bg-yellow-500/25 hover:bg-yellow-500/40 text-[9px] font-bold rounded uppercase tracking-wider text-yellow-300 border border-yellow-500/30 transition-all"
                            >
                              Sử dụng dãy mẫu
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Extra options */}
                      {['linear_search', 'binary_search'].includes(selectedAlgoId) && (
                        <div>
                          <label className="block text-[11px] font-bold text-slate-400 mb-1">Giá trị cần tìm (x):</label>
                          <input
                            type="number"
                            value={targetValue}
                            onChange={(e) => setTargetValue(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-200 font-mono focus:border-indigo-500 focus:outline-none"
                          />
                        </div>
                      )}

                      {selectedAlgoId === 'array_traversal' && (
                        <div>
                          <label className="block text-[11px] font-bold text-slate-400 mb-1">Nhiệm vụ xử lý khi duyệt:</label>
                          <select
                            value={traversalTask}
                            onChange={(e) => { if (soundEnabled) playSound('click'); setTraversalTask(e.target.value); }}
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2 py-1.5 text-xs text-slate-300 focus:border-indigo-500 focus:outline-none"
                          >
                            <option value="sum">Tính tổng các phần tử</option>
                            <option value="even">Đếm số lượng số chẵn</option>
                            <option value="max">Tìm giá trị lớn nhất (maxVal)</option>
                          </select>
                        </div>
                      )}

                      <div className="flex gap-2 pt-1.5">
                        <button
                          onClick={() => makeRandomInput(selectedAlgoId === 'binary_search')}
                          className="flex-1 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-xl text-[10px] uppercase tracking-wider border border-slate-700 active:scale-95 transition-all"
                        >
                          🎲 Ngẫu nhiên
                        </button>
                        <button
                          onClick={() => {
                            if (soundEnabled) playSound('click');
                            setArrayInput(selectedAlgoId === 'binary_search' ? DEFAULT_ARRAYS.searchSorted.join(', ') : DEFAULT_ARRAYS.search.join(', '));
                            setTargetValue("5");
                          }}
                          className="px-3 py-2 bg-slate-950 hover:bg-slate-905 text-slate-400 font-bold rounded-xl text-[10px] uppercase tracking-wider border border-slate-800 active:scale-95 transition-all"
                        >
                          🔄 Reset
                        </button>
                      </div>
                    </div>
                  ) : (
                    /* Recursion custom inputs */
                    <div className="space-y-3">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-400 mb-1">Ví dụ bài toán đệ quy:</label>
                        <select
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2 py-1.5 text-xs text-slate-300 focus:border-indigo-500 focus:outline-none"
                          readOnly
                        >
                          <option value="factorial">Tính Giai thừa (n!)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-400 mb-1">Giá trị n giới hạn (1 - 5):</label>
                        <input
                          type="number"
                          min="1"
                          max="5"
                          value={recursionNum}
                          onChange={(e) => setRecursionNum(Math.max(1, Math.min(5, parseInt(e.target.value, 10) || 1)))}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-200 font-mono focus:border-indigo-500 focus:outline-none"
                        />
                      </div>
                    </div>
                  )}

                </div>

                {/* STEP-BY-STEP EXPLANATION BOX */}
                <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <h3 className="text-xs font-bold uppercase text-slate-450 tracking-wider">
                      Giải thích trực quan
                    </h3>
                    <div className="flex gap-1.5">
                      <button 
                        onClick={() => { if (soundEnabled) playSound('click'); setSimplifiedHelp(!simplifiedHelp); if (advancedHelp) setAdvancedHelp(false); }}
                        className={`px-2 py-1 rounded text-[9px] font-bold border transition-all ${simplifiedHelp ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' : 'bg-slate-950 text-slate-500 border-slate-800'}`}
                      >
                        HS Yếu / TB
                      </button>
                      <button 
                        onClick={() => { if (soundEnabled) playSound('click'); setAdvancedHelp(!advancedHelp); if (simplifiedHelp) setSimplifiedHelp(false); }}
                        className={`px-2 py-1 rounded text-[9px] font-bold border transition-all ${advancedHelp ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30' : 'bg-slate-950 text-slate-500 border-slate-800'}`}
                      >
                        HS Khá / Giỏi
                      </button>
                    </div>
                  </div>

                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-3 min-h-[110px]">
                    {simplifiedHelp ? (
                      <div className="space-y-1 text-emerald-400">
                        <div className="text-[10px] uppercase tracking-wider font-bold">💡 Ẩn dụ minh họa dễ thương:</div>
                        <p className="text-xs leading-relaxed font-light">
                          {currentStep.strugglingHelp || "Hãy kích hoạt mô phỏng để xem mốc gán trực quan."}
                        </p>
                      </div>
                    ) : advancedHelp ? (
                      <div className="space-y-1 text-indigo-400 font-mono">
                        <div className="text-[10px] uppercase tracking-wider font-bold">🔬 Độ phức tạp lệnh:</div>
                        <p className="text-[11px] leading-relaxed">
                          {currentStep.advancedAnalysis || "Duyệt bộ mảng ghi nhận độ phức tạp sẽ mở ở đây."}
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-1 text-slate-300">
                        <div className="text-[10px] uppercase tracking-wider font-bold text-slate-500">⚙️ Nguyên lý cơ chế:</div>
                        <p className="text-xs leading-relaxed">
                          {currentStep.explanation || "Chưa khởi tạo trình chạy lệnh."}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* PSEUDO-CODE AND CODE HIGHLIGHT TRACE */}
                <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 space-y-3">
                  <h3 className="text-xs font-bold uppercase text-slate-450 tracking-wider pb-1 border-b border-slate-800">
                    Bản Đồ Lệnh (Trình Vết Mã Giả)
                  </h3>

                  <div className="bg-slate-950 rounded-xl p-3 border border-slate-850 font-mono text-[11px] overflow-x-auto leading-normal space-y-1">
                    {(algoInfo.pseudoCode || []).map((lineText, lineIdx) => {
                      const isActive = currentStep.line === lineIdx;
                      return (
                        <div 
                          key={lineIdx} 
                          className={`px-2 py-0.5 rounded transition-all whitespace-pre ${isActive ? 'bg-indigo-500/20 text-indigo-300 border-l-4 border-indigo-500 font-bold' : 'text-slate-500'}`}
                        >
                          {lineText}
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>

            </div>

          </div>
        )}



        {/* ------------------------------------------
            TAB 4: INTERACTIVE QUIZZES & CHALLENGES
            ------------------------------------------ */}
        {currentTab === 'challenges' && (
          <div className="space-y-8 animate-fade-in">
            <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold">⚡ Trắc Nghiệm Ôn Tập Đánh Giá Điểm Thưởng</h2>
                <p className="text-xs text-slate-400">Cọ xát các câu hỏi trắc nghiệm khách quan chuẩn cấu trúc đề thi THPT môn Tin học.</p>
              </div>
              <button 
                id="reset-challenges-btn"
                onClick={resetChallenges}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl text-[10px] uppercase font-bold tracking-wider text-slate-300 active:scale-95 transition-all"
              >
                🔄 Thiết lập lại điểm số
              </button>
            </div>

            {/* Questions list */}
            <div className="space-y-6">
              {QUIZ_CHALLENGES.map((quiz, qIdx) => {
                const isAnswered = quizSubmitted[quiz.id];
                const selectedAns = quizAnswers[quiz.id];

                return (
                  <div key={quiz.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-800/60 font-mono">
                      <span className="text-[10px] text-indigo-400 font-bold uppercase">CÂU HỎI {qIdx + 1}: {quiz.title}</span>
                      {isAnswered && (
                        selectedAns === quiz.correctIdx ? (
                          <span className="text-[10px] bg-green-500/10 text-green-400 px-2.5 py-1 rounded-full border border-green-500/20 font-bold">✓ TRẢ LỜI ĐÚNG</span>
                        ) : (
                          <span className="text-[10px] bg-red-500/10 text-red-400 px-2.5 py-1 rounded-full border border-red-500/20 font-bold">✗ SAI RỒI</span>
                        )
                      )}
                    </div>

                    <p className="text-xs md:text-sm font-semibold leading-relaxed text-slate-200">
                      {quiz.question}
                    </p>

                    {/* Options list */}
                    <div className="grid grid-cols-1 gap-3">
                      {quiz.options.map((opt, optIdx) => {
                        let btnStyle = "bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-900";
                        
                        if (isAnswered) {
                          if (optIdx === quiz.correctIdx) {
                            btnStyle = "bg-green-500/10 border-green-500 text-green-300 font-semibold";
                          } else if (optIdx === selectedAns) {
                            btnStyle = "bg-red-500/10 border-red-500 text-red-400";
                          } else {
                            btnStyle = "bg-slate-950 border-slate-850 text-slate-500 opacity-60";
                          }
                        } else if (selectedAns === optIdx) {
                          btnStyle = "bg-indigo-500/15 border-indigo-500 text-indigo-300 font-semibold";
                        }

                        return (
                          <button
                            key={optIdx}
                            onClick={() => handleAnswerQuiz(quiz.id, optIdx)}
                            className={`p-3 text-left text-xs rounded-xl border transition-all ${btnStyle}`}
                            disabled={isAnswered}
                          >
                            <span className="font-mono mr-2 font-bold">{String.fromCharCode(65 + optIdx)}.</span>
                            {opt}
                          </button>
                        );
                      })}
                    </div>

                    {/* Actions and feedback explanations */}
                    {!isAnswered ? (
                      <div className="flex justify-end pt-2">
                        <button
                          id={`submit-quiz-${quiz.id}`}
                          onClick={() => handleSubmitQuiz(qIdx)}
                          className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-[10px] uppercase tracking-wider active:scale-95 transition-all"
                        >
                          Nộp kết quả
                        </button>
                      </div>
                    ) : (
                      <div className="mt-3 p-4 rounded-xl bg-indigo-500/5 border border-indigo-500/10 text-xs text-slate-400 leading-relaxed space-y-1">
                        <p className="font-bold text-slate-350">📖 Cơ sở sư phạm của câu trả lời:</p>
                        <p>{quiz.explanation}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ------------------------------------------
            TAB 5: SIMULATED TEACHER DASHBOARD
            ------------------------------------------ */}
        {currentTab === 'teacher' && (
          <div className="space-y-8 animate-fade-in">
            <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h2 className="text-xl font-bold flex items-center gap-1.5">
                  <GraduationCap className="w-5 h-5 text-indigo-400" />
                  Bảng Quản Lý Giảng Dạy Khảo Sát
                </h2>
                <p className="text-xs text-slate-400">Theo dõi điểm bài tập trực tiếp, bám sát mức độ làm đề thi thực nghiệm của học sinh.</p>
              </div>

              <div className="flex items-center gap-3">
                <button 
                  id="export-csv-btn"
                  onClick={handleExportExcel}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs active:scale-95 transition-all flex items-center gap-1.5 shadow"
                >
                  <Download className="w-3.5 h-3.5" />
                  Tải Bảng Điểm (CSV)
                </button>
              </div>
            </div>

            {/* Quick analytics widgets */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl text-center space-y-1">
                <span className="text-[10px] text-slate-500 uppercase font-mono tracking-wider">Mã lớp liên kết</span>
                <span className="text-xl font-bold text-indigo-400 block">{teacherData.classCode}</span>
              </div>
              <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl text-center space-y-1">
                <span className="text-[10px] text-slate-500 uppercase font-mono tracking-wider">Tổng số học sinh</span>
                <span className="text-xl font-bold text-slate-100 block">{teacherData.students.length} em</span>
              </div>
              <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl text-center space-y-1">
                <span className="text-[10px] text-slate-500 uppercase font-mono tracking-wider">Trung bình Thử Thách</span>
                <span className="text-xl font-bold text-amber-400 block">
                  {Math.round(teacherData.students.reduce((acc, s) => acc + s.score, 0) / teacherData.students.length)}đ / 100
                </span>
              </div>
              <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl text-center space-y-1">
                <span className="text-[10px] text-slate-500 uppercase font-mono tracking-wider">Hoàn Thành Giáo Án</span>
                <span className="text-xl font-bold text-emerald-400 block">77%</span>
              </div>
            </div>

            {/* Simulated classroom manager */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left col: Add students list (8 cols) */}
              <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <h3 className="text-sm font-bold uppercase tracking-wider">Danh sách học sinh quản lý</h3>
                  
                  <form onSubmit={handleAddStudent} className="flex gap-2 w-full sm:w-auto">
                    <input
                      type="text"
                      placeholder="Tên học sinh mới..."
                      value={newStudentName}
                      onChange={(e) => setNewStudentName(e.target.value)}
                      className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-200 focus:border-indigo-500 focus:outline-none w-full sm:w-44"
                    />
                    <button
                      type="submit"
                      className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs transition-all whitespace-nowrap flex items-center gap-1 shadow"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      Thêm em
                    </button>
                  </form>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-450 uppercase font-mono tracking-wider">
                        <th className="pb-2 font-semibold">Mã số</th>
                        <th className="pb-2 font-semibold">Họ tên học sinh</th>
                        <th className="pb-2 font-semibold text-center">Mức độ thực hành (%)</th>
                        <th className="pb-2 font-semibold text-center">Điểm số</th>
                        <th className="pb-2 font-semibold">Ghi nhận lần cuối</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 text-slate-300">
                      {teacherData.students.map((student) => (
                        <tr key={student.id} className="hover:bg-slate-950/40 transition-colors">
                          <td className="py-3.5 font-mono text-slate-500">{student.id}</td>
                          <td className="py-3.5 font-bold text-slate-200">{student.name}</td>
                          <td className="py-3.5 text-center">
                            <div className="flex items-center justify-center gap-2">
                              <span className="font-mono">{student.progress}%</span>
                              <div className="w-16 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                                <div className="h-full bg-indigo-500" style={{ width: `${student.progress}%` }} />
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 text-center font-bold">
                            <span className={student.score >= 80 ? 'text-emerald-400' : student.score >= 50 ? 'text-amber-400' : 'text-red-400'}>
                              {student.score}đ
                            </span>
                          </td>
                          <td className="py-3.5 text-slate-450">{student.lastActive}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Right col: Assigning materials mock (4 cols) */}
              <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider">Giáo Án & Bài Tập Giao Về Nhà</h3>
                
                <div className="space-y-3">
                  {teacherData.assignments.map((assignment) => (
                    <div key={assignment.id} className="p-4 rounded-xl bg-slate-950 border border-slate-850 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-bold text-indigo-400 font-mono uppercase">{assignment.id}</span>
                        <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold ${assignment.status === 'Đang mở' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-slate-800 text-slate-400 border border-slate-700'}`}>
                          {assignment.status}
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-slate-200">{assignment.title}</h4>
                      <div className="flex justify-between items-center text-[10px] text-slate-500 pt-1 border-t border-slate-900">
                        <span>Số em đã nộp:</span>
                        <span className="font-semibold text-slate-350">{assignment.submitted}</span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-850 text-xs text-slate-400 leading-relaxed">
                  <p className="font-bold text-slate-300 mb-1">💡 Đề xuất phương pháp giảng dạy:</p>
                  <p>Học sinh dễ lẫn lộn <b>Bubble Sort</b> (đổi vị trí kề nhau liên tục) với <b>Selection Sort</b> (tìm kiếm mốc nhỏ nhất rồi đổi chỗ một lần duy nhất). Hãy chạy song song mô phỏng trực quan tại màn hình chính để khắc phục.</p>
                </div>
              </div>

            </div>

          </div>
        )}

        {/* ------------------------------------------
            TAB 6: DETAILED USER GUIDE ("HƯỚNG DẪN SỬ DỤNG")
            ------------------------------------------ */}
        {currentTab === 'guide' && (
          <div className="space-y-6 animate-fade-in">
            {/* Header Section */}
            <div className="p-8 rounded-3xl bg-gradient-to-r from-slate-900 to-indigo-950/40 border border-slate-850 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold">
                  <HelpCircle className="w-3.5 h-3.5" /> Hướng dẫn vận hành
                </div>
                <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white">
                  Cẩm Nang Sử Dụng Ứng Dụng
                </h2>
                <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
                  Trực quan hóa SGK Tin học 12 đã trở nên dễ dàng hơn bao giờ hết. Xem hướng dẫn chi tiết bên dưới để khai thác tối đa sức mạnh mô phỏng của hệ thống.
                </p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => { if (soundEnabled) playSound('click'); setCurrentTab('visualizer'); }}
                  className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl shadow-lg shadow-indigo-600/20 transition-all flex items-center gap-1.5"
                >
                  <Activity className="w-3.5 h-3.5" /> Vào Mô Phỏng Ngay
                </button>
              </div>
            </div>

            {/* Main Interactive Guide Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Left Column: Interactive Navigation Topics (3 cols) */}
              <div className="lg:col-span-3 space-y-2">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider px-3 mb-2 font-mono">Chủ đề hướng dẫn</p>
                <div className="space-y-1">
                  {[
                    { id: 'overview', title: '1. Tổng quan & Tìm hiểu chung', icon: <Info className="w-4 h-4" /> },
                    { id: 'visualizer', title: '2. Cách Dùng Trình Mô Phỏng', icon: <Activity className="w-4 h-4" /> },
                    { id: 'quizzes', title: '3. Thử Thách & Tích Luỹ Điểm', icon: <Sparkles className="w-4 h-4 text-amber-400" /> },
                    { id: 'teacher', title: '4. Công Cụ Cho Giáo Viên', icon: <GraduationCap className="w-4 h-4" /> }
                  ].map((sec) => (
                    <button
                      key={sec.id}
                      onClick={() => { if (soundEnabled) playSound('click'); setActiveGuideSec(sec.id); }}
                      className={`w-full text-left px-4 py-3 rounded-xl text-xs font-semibold transition-all flex items-center gap-2.5 ${activeGuideSec === sec.id ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/10' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60 border border-transparent hover:border-slate-800'}`}
                    >
                      {sec.icon}
                      {sec.title}
                    </button>
                  ))}
                </div>

                <div className="p-4 rounded-2xl bg-indigo-500/5 border border-indigo-500/15 text-slate-400 space-y-2 mt-6">
                  <span className="text-[10px] font-bold text-indigo-400 font-mono uppercase tracking-wider block">💡 Trải nghiệm âm thanh</span>
                  <p className="text-[11px] leading-relaxed">
                    Hệ thống tích hợp <b>âm thanh bíp phản hồi</b> khi so sánh hoặc tráo phần tử giúp tăng kích thích trực quan khi ghi nhớ. Hãy bật biểu tượng loa ở thanh công cụ phía trên nếu muốn trải nghiệm nhé!
                  </p>
                </div>
              </div>

              {/* Right Column: Visual Detailed Panels (9 cols) */}
              <div className="lg:col-span-9 bg-slate-900/40 border border-slate-850 rounded-2xl p-6 md:p-8 min-h-[450px]">
                
                {/* 1. OVERVIEW GUIDE */}
                {activeGuideSec === 'overview' && (
                  <div className="space-y-6 animate-fade-in">
                    <div className="border-b border-slate-800 pb-4">
                      <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                        <span className="p-1.5 bg-indigo-500/10 text-indigo-400 rounded-lg"><Info className="w-4 h-4" /></span>
                        1. Tổng Quan Về Algorithm Visualizer 12
                      </h3>
                      <p className="text-xs text-slate-400 mt-1">Nền tảng học tập thuật toán hiện đại, bám sát sách giáo khoa mới nhất.</p>
                    </div>

                    <div className="space-y-4 text-xs text-slate-300 leading-relaxed">
                      <p>
                        <b>Algorithm Visualizer 12</b> được thiết kế nhằm giải quyết khó khăn lớn nhất của học sinh THPT khi học thuật toán: <i>Sự trừu tượng và khó nắm bắt của các vòng lặp ẩn bên trong mã lệnh máy tính.</i>
                      </p>
                      <p>
                        Ứng dụng của chúng tôi mô phỏng từng bước chạy cụ thể của <b>6 dạng thuật toán nòng cốt</b> thuộc phạm vi Chuyên đề Tin học lớp 12:
                      </p>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-1.5">
                          <h4 className="font-bold text-slate-200 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                            Thuật toán Tìm Kiếm
                          </h4>
                          <p className="text-[11px] text-slate-400">
                            <b>Tìm kiếm tuần tự</b> (Linear Search) và <b>Tìm kiếm nhị phân</b> (Binary Search) trên mảng đã sắp xếp tăng dần.
                          </p>
                        </div>

                        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-1.5">
                          <h4 className="font-bold text-slate-200 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                            Thuật toán Sắp Xếp
                          </h4>
                          <p className="text-[11px] text-slate-400">
                            <b>Sắp xếp nổi bọt</b> (Bubble Sort) và <b>Sắp xếp chọn</b> (Selection Sort) đổi chỗ phần tử dần dần đến vị trí chuẩn.
                          </p>
                        </div>

                        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-1.5">
                          <h4 className="font-bold text-slate-200 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                            Thuật toán Đệ Quy
                          </h4>
                          <p className="text-[11px] text-slate-400">
                            Mô tả quá trình tháo cuộn liên tục của <b>Đệ quy tính giai thừa</b>, biểu diễn sơ đồ cây lồng nhau trực quan.
                          </p>
                        </div>

                        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-1.5">
                          <h4 className="font-bold text-slate-200 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                            Duyệt Mảng & Tính toán
                          </h4>
                          <p className="text-[11px] text-slate-400">
                            Mô phỏng phép duyệt một lượt để <b>Tính tổng mảng</b>, <b>Tìm phần tử chẵn</b> hoặc <b>Tìm Max/Min</b> định sẵn.
                          </p>
                        </div>
                      </div>

                      <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 mt-4">
                        <h4 className="font-bold text-slate-200 mb-1">💡 Hai mục đích sử dụng cốt lõi:</h4>
                        <ul className="list-disc pl-5 space-y-1 text-slate-400">
                          <li><b>Dành cho học tập cá nhân:</b> Học sinh có thể tự chế mảng số đầu vào lập dị, bấm nút lùi lại một bước để đối chứng xem tại sao biến <code className="text-yellow-400 px-1 py-0.5 bg-slate-950 rounded">i</code> lại nhảy sang vị trí đó.</li>
                          <li><b>Dành cho nhà trường:</b> Thầy cô sử dụng trên bảng tương tác thông minh của lớp học, bật tiếng bíp để học sinh phát hiện hoán vị mà không cần chỉ tay lên màn hình.</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                )}

                {/* 2. VISUALIZER ENGINE GUIDE */}
                {activeGuideSec === 'visualizer' && (
                  <div className="space-y-6 animate-fade-in">
                    <div className="border-b border-slate-800 pb-4">
                      <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                        <span className="p-1.5 bg-indigo-500/10 text-indigo-400 rounded-lg"><Activity className="w-4 h-4" /></span>
                        2. Cách Sử Dụng Trình Mô Phỏng Chi Tiết
                      </h3>
                      <p className="text-xs text-slate-400 mt-1">Làm chủ tất cả các bảng điều khiển trong công cụ trực quan hóa mảng số.</p>
                    </div>

                    <div className="space-y-5 text-xs text-slate-350 leading-relaxed">
                      
                      {/* Step 1 */}
                      <div className="flex gap-3">
                        <div className="flex-none w-6 h-6 rounded-full bg-indigo-600/20 text-indigo-400 flex items-center justify-center font-bold font-mono">1</div>
                        <div className="space-y-1.5">
                          <h4 className="font-bold text-slate-200">Bước 1: Chọn Thuật toán cần học</h4>
                          <p>Tại cột bên trái của Tab <b>Mô Phỏng Thuật Toán</b>, bạn nhấp chuột để chọn thuật toán cần theo dõi (ví dụ: Sắp xếp nổi bọt hay Tìm kiếm nhị phân). Khi chuyển đổi, mảng mẫu ban đầu sẽ tự động điều chỉnh phù hợp.</p>
                        </div>
                      </div>

                      {/* Step 2 */}
                      <div className="flex gap-3 border-t border-slate-850 pt-4">
                        <div className="flex-none w-6 h-6 rounded-full bg-indigo-600/20 text-indigo-400 flex items-center justify-center font-bold font-mono">2</div>
                        <div className="space-y-2">
                          <h4 className="font-bold text-slate-200">Bước 2: Tự Định Cấu Hình Tham Số Đầu Vào</h4>
                          <p>Phía góc trên, bạn có quyền can thiệp mảng số hiện tại bằng cách sửa đổi thủ công:</p>
                          <ul className="list-disc pl-5 space-y-1.5 text-slate-400">
                            <li><b>Nhập mảng bất kỳ:</b> Sắp xếp ngăn cách dấu phẩy, ví dụ <code className="text-indigo-300 font-mono">10, 4, 3, 2, 85, 12</code>. Hệ thống sẽ tự kiểm soát lỗi định dạng và tạo bước chạy tương ứng.</li>
                            <li><b>Sử dụng Mẫu Đặt Sẵn:</b> Nhấp chuột vào <span className="text-indigo-400 underline font-semibold cursor-pointer" onClick={() => { if (soundEnabled) playSound('click'); setArrayInput("1, 3, 5, 8, 9, 12, 18, 20"); }}>Danh sách sắp tăng</span> hoặc <span className="text-indigo-400 underline font-semibold cursor-pointer" onClick={() => { if (soundEnabled) playSound('click'); makeRandomInput(); }}>Tạo ngẫu nhiên</span> nhanh để tăng tính đa dạng.</li>
                            <li><b>Chọn phần tử tìm kiếm (Target):</b> Nếu là thuật toán tìm kiếm, hãy chủ động đổi giá trị mục tiêu để xem trường hợp Tìm thấy vs. Tìm không thấy.</li>
                          </ul>
                        </div>
                      </div>

                      {/* Step 3 */}
                      <div className="flex gap-3 border-t border-slate-850 pt-4">
                        <div className="flex-none w-6 h-6 rounded-full bg-indigo-600/20 text-indigo-400 flex items-center justify-center font-bold font-mono">3</div>
                        <div className="space-y-2">
                          <h4 className="font-bold text-slate-200">Bước 3: Điều khiển Chạy/Tạm dừng mô phỏng</h4>
                          <p>Bàn điều khiển chính ở góc dưới mảng số cung cấp khả năng điều tốc mô phỏng toàn diện:</p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-950/60 p-3 rounded-xl border border-slate-800 text-[11px]">
                            <div className="flex items-center gap-2"><Play className="w-3.5 h-3.5 text-emerald-400" /> Bấm <b>Chạy (Play)</b> để tự động vẽ bước tiếp theo.</div>
                            <div className="flex items-center gap-2"><ChevronRight className="w-3.5 h-3.5 text-indigo-400" /> Bấm nút <b>Lùi / Tiến (Prev / Next)</b> để tự chuyển thủ công.</div>
                            <div className="flex items-center gap-2"><ArrowRight className="w-3.5 h-3.5 text-purple-400" /> Tốc độ di chuyển có thể chỉnh từ 300ms (Cực nhanh) đến 2000ms (Chậm sư phạm).</div>
                            <div className="flex items-center gap-2"><Maximize2 className="w-3.5 h-3.5 text-indigo-400" /> Nhấn nút phóng to để chuyển sang <b>Chế độ bài giảng</b> chiếm trọn vóc dáng màn hình lớn.</div>
                          </div>
                        </div>
                      </div>

                      {/* Flag Colors */}
                      <div className="flex gap-3 border-t border-slate-850 pt-4">
                        <div className="flex-none w-6 h-6 rounded-full bg-indigo-600/20 text-indigo-400 flex items-center justify-center font-bold font-mono">4</div>
                        <div className="space-y-2">
                          <h4 className="font-bold text-slate-200">Bước 4: Nhận Diện Quy Ước Màu Sắc Trực Quan</h4>
                          <p>Mỗi khối phần tử số khi đang thực hiện sẽ đổi màu sắc thông linh để truyền tải nghĩa vòng lặp:</p>
                          <div className="flex flex-wrap gap-4 pt-1">
                            <span className="flex items-center gap-2 bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 px-3 py-1.5 rounded-lg text-[10px] select-none font-bold">
                              🟡 Màu Vàng: Đang so sánh / Trỏ tới (Pointer)
                            </span>
                            <span className="flex items-center gap-2 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3 py-1.5 rounded-lg text-[10px] select-none font-bold">
                              🟢 Màu Xanh Lá: Sắp xếp đúng / Tìm thấy thành công
                            </span>
                            <span className="flex items-center gap-2 bg-rose-500/10 text-rose-400 border border-rose-500/20 px-3 py-1.5 rounded-lg text-[10px] select-none font-bold">
                              🔴 Màu Đỏ: Điểm sai hoặc Hoán đổi sắp xảy ra
                            </span>
                          </div>
                        </div>
                      </div>

                    </div>
                  </div>
                )}

                {/* 3. QUIZZES GUIDE */}
                {activeGuideSec === 'quizzes' && (
                  <div className="space-y-6 animate-fade-in">
                    <div className="border-b border-slate-800 pb-4">
                      <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                        <span className="p-1.5 bg-indigo-500/10 text-indigo-550 rounded-lg"><Sparkles className="w-4 h-4 text-amber-400" /></span>
                        3. Trắc Nghiệm Tính Điểm & Hệ Thống Điểm Thưởng
                      </h3>
                      <p className="text-xs text-slate-400 mt-1">Học đi đôi với hành, tích lũy điểm thưởng qua các câu hỏi tình huống mô phỏng.</p>
                    </div>

                    <div className="space-y-4 text-xs text-slate-350 leading-relaxed">
                      <p>
                        Để kích thích tinh thần tự học, chúng tôi tích hợp sẵn các câu hỏi trắc nghiệm thực hành dựa trên các ca chạy thực tế của SGK Tin học 12.
                      </p>

                      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                        <h4 className="font-bold text-slate-200">🏆 Quy tắc tính điểm thưởng:</h4>
                        <ul className="list-disc pl-5 space-y-1.5 text-slate-400">
                          <li>Mỗi câu trả lời chính xác trong phần <b>Trắc Nghiệm Khảo Sát</b>, học sinh được cộng ngay lập tức <b>+20 Điểm Thưởng</b>.</li>
                          <li>Điểm số được cộng dồn và lưu trữ cố định trên thiết bị của bạn bằng bộ nhớ đệm trình duyệt, cho phép tự tin tắt tab đi bật lại sau không bị mất điểm của buổi học trước.</li>
                          <li>Mỗi câu hỏi đều đính kèm một phần <b>Khai báo giải thích khoa học</b> chi tiết, giúp bạn hiểu rõ nguyên nhân sai lệch ngay cả khi lỡ chọn nhầm đáp án chưa đúng.</li>
                        </ul>
                      </div>

                      <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/20 text-slate-300">
                        <p className="font-bold text-amber-400 mb-1 flex items-center gap-1">🌟 Mẹo chiến thắng thử thách:</p>
                        <p className="text-[11px] leading-relaxed">
                          Nếu câu hỏi trắc nghiệm đưa ra mảng số <code className="text-white px-1">["8, 3, 5, 2"]</code> và hỏi mảng sẽ thay đổi ra sao ở bước tiếp theo của <b>Sắp xếp nổi bọt</b>, bạn hãy copy đúng mảng số đó dán vào Tab <b>Mô phỏng thuật toán</b>, bấm chạy thử để máy biểu diễn giúp tìm ra đáp án chính xác 100%!
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* 4. TEACHER GUIDE */}
                {activeGuideSec === 'teacher' && (
                  <div className="space-y-6 animate-fade-in">
                    <div className="border-b border-slate-850 pb-4">
                      <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                        <span className="p-1.5 bg-indigo-500/10 text-indigo-400 rounded-lg"><GraduationCap className="w-4 h-4" /></span>
                        4. Công Cụ Giảng Dạy Dành Cho Giáo Viên
                      </h3>
                      <p className="text-xs text-slate-400 mt-1">Tối ưu các chức năng sư phạm tương tác để làm giáo án điện tử sinh động nhất.</p>
                    </div>

                    <div className="space-y-4 text-xs text-slate-350 leading-relaxed">
                      <p>
                        Đối với thầy cô giáo đứng lớp, việc học thuật toán đòi hỏi phải liên tục theo dõi tình hình làm bài và đánh giá mức độ tiến bộ của học sinh. Vì vậy, ứng dụng cung cấp tab <b>Bảng quản lý lớp học</b> trực quan.
                      </p>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                          <h4 className="font-bold text-slate-200 flex items-center gap-1.5">
                            <span className="p-1 bg-indigo-500/10 rounded text-indigo-400 text-[10px]">📊</span>
                            Quản lý Danh Sách Học Sinh
                          </h4>
                          <p className="text-slate-400 text-[11px] leading-relaxed">
                            Điền nhanh tên học sinh vào ô nhập bên trái để đăng ký các em vào hệ thống quản bạ điện tử của lớp học. Tiến trình hoàn thành thuật toán (%) của các em sẽ phản ánh tốc độ nộp bài trắc nghiệm thực tế.
                          </p>
                        </div>

                        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                          <h4 className="font-bold text-slate-200 flex items-center gap-1.5">
                            <span className="p-1 bg-indigo-500/10 rounded text-indigo-400 text-[10px]">📥</span>
                            Xuất File Điểm Về Thiết Bị
                          </h4>
                          <p className="text-slate-400 text-[11px] leading-relaxed">
                            Chỉ cần bấm nút <b>Xuất file Excel (CSV)</b>, hệ thống sẽ kết xuất tức thời bảng điểm, tiến độ, thời hạn nộp bài thành file bảng tính tương thích với Microsoft Excel hoặc Google Sheets để nhập điểm chính khóa.
                          </p>
                        </div>
                      </div>

                      <div className="p-4 rounded-xl bg-indigo-500/5 border border-indigo-500/15 text-slate-400 space-y-2.5">
                        <h4 className="font-bold text-indigo-400">💡 Gợi ý tiến trình dạy học trên lớp:</h4>
                        <ol className="list-decimal pl-5 space-y-1.5 text-slate-300 text-[11px]">
                          <li>
                            <b>Giới thiệu chung:</b> Chiếu tab <b>Trang Chủ</b> cho học sinh xem khái niệm và tính phức tạp thuật toán O(n log n).
                          </li>
                          <li>
                            <b>Tập trung sư phạm:</b> Chuyển sang <b>với mảng số tự chọn</b> của mảng, phóng to Toàn màn hình và cho phép hệ thống chạy auto ở mức độ 2000 Rms (2 giây/bước) để giảng giải về các biến điều phối <code className="text-yellow-400">i</code>, <code className="text-yellow-400">j</code>, <code className="text-yellow-400 flex-inline">mid</code>.
                          </li>
                          <li>
                            <b>Khảo sát nhanh:</b> Yêu cầu cả lớp cùng làm <b>Trắc nghiệm khảo sát để đổi thưởng</b>, tích lũy điểm và theo dõi xếp hạng học sinh ngay tại góc làm việc của thầy cô.
                          </li>
                        </ol>
                      </div>
                    </div>
                  </div>
                )}

              </div>

            </div>

          </div>
        )}

      </main>

      {/* ==========================================
          FOOTER COPYRIGHT BRAND
          ========================================== */}
      <footer className="border-t border-slate-900 bg-slate-950 px-4 py-6 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left text-[11px] text-slate-500">
          <p>
            © 2026 - Algorithm Visualizer 12. Công cụ hỗ trợ trực quan hóa môn Tin học lớp 12 tại trường THPT Việt Nam.
          </p>
          <div className="flex gap-4 text-slate-650">
            <span className="hover:text-slate-400 cursor-pointer">Sách Cánh Diều</span>
            <span>•</span>
            <span className="hover:text-slate-400 cursor-pointer">Kết nối Tri Thức</span>
            <span>•</span>
            <span className="hover:text-slate-400 cursor-pointer">Chân trời sáng tạo</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
