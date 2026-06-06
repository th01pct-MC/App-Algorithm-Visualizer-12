/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import { AlgorithmInfo, QuizChallenge, TeacherData } from '../types';

export const DEFAULT_ARRAYS = {
  search: [8, 3, 5, 9, 2, 7],
  searchSorted: [2, 3, 5, 7, 8, 9],
  sort: [8, 3, 5, 9, 2, 7],
  traversal: [5, 8, 3, 9, 2, 7],
};

export const QUIZ_CHALLENGES: QuizChallenge[] = [
  {
    id: 1,
    title: "Hiệu quả Tìm kiếm nhị phân",
    question: "Vì sao thuật toán Tìm kiếm nhị phân bắt buộc dãy số đầu vào phải được sắp xếp?",
    options: [
      "Để thuật toán chạy chậm hơn và dễ theo dõi hơn.",
      "Để dựa vào tính chất sắp xếp của mảng, mỗi lần so sánh ta có thể loại bỏ chắc chắn một nửa số lượng phần tử.",
      "Để máy tính không bị lỗi tràn bộ nhớ khi chia đôi mảng.",
      "Để thuật toán có thể đổi chỗ các phần tử dễ dàng hơn."
    ],
    correctIdx: 1,
    explanation: "Đúng! Khi dãy đã được sắp xếp, việc so sánh giá trị cần tìm với phần tử ở giữa (mid) cho phép ta biết chắc chắn giá trị đó nằm ở nửa bên trái hay nửa bên phải, từ đó loại bỏ 50% số phần tử còn lại ngay lập tức."
  },
  {
    id: 2,
    title: "Trường hợp xấu nhất của Sắp xếp nổi bọt",
    question: "Độ phức tạp thời gian trong trường hợp xấu nhất của thuật toán Sắp xếp nổi bọt (Bubble Sort) là gì?",
    options: [
      "O(1)",
      "O(log n)",
      "O(n)",
      "O(n²)"
    ],
    correctIdx: 3,
    explanation: "Chính xác! Trong trường hợp xấu nhất (dãy ban đầu bị sắp xếp ngược hoàn toàn), thuật toán phải thực hiện hai vòng lặp lồng nhau với tối đa n*(n-1)/2 lần so sánh và đổi chỗ, tương đương độ phức tạp O(n²)."
  },
  {
    id: 3,
    title: "Phân biệt Sắp xếp Chọn và Sắp xếp Nổi bọt",
    question: "Đặc điểm khác biệt chính trong cách hoạt động của Sắp xếp chọn (Selection Sort) so với Sắp xếp nổi bọt là gì?",
    options: [
      "Sắp xếp chọn đổi chỗ các phần tử kề nhau liên tục.",
      "Sắp xếp chọn duyệt mảng từ phải qua trái.",
      "Sắp xếp chọn đi tìm phần tử nhỏ nhất trong đoạn chưa sắp xếp rồi đổi chỗ 1 lần duy nhất về đầu đoạn.",
      "Sắp xếp chọn sử dụng cấu trúc đệ quy để phân chia mảng thành các phần nhỏ."
    ],
    correctIdx: 2,
    explanation: "Tuyệt vời! Sắp xếp chọn sẽ đi quét toàn bộ đoạn chưa sắp xếp để tìm ra phần tử nhỏ nhất, sau đó mới thực hiện đúng một phép đổi chỗ để đưa nó về đầu đoạn. Khác với Nổi bọt là đổi chỗ liên tục các cặp phần tử kề nhau."
  },
  {
    id: 4,
    title: "Điều kiện dừng trong Đệ quy",
    question: "Hiện tượng gì sẽ xảy ra nếu một hàm đệ quy không có điều kiện dừng (Base case)?",
    options: [
      "Thuật toán vẫn hoạt động bình thường và tự động ngắt sau 10 giây.",
      "Chương trình sẽ rơi vào vòng lặp vô hạn và gây ra lỗi tràn bộ nhớ Stack (Stack Overflow).",
      "Hàm sẽ tự trả về giá trị 0 làm kết quả mặc định.",
      "Mảng sẽ tự động được sắp xếp lại từ đầu."
    ],
    correctIdx: 1,
    explanation: "Đúng! Không có điều kiện dừng, hàm đệ quy sẽ tự gọi lại chính nó mãi mãi, làm tiêu tốn bộ nhớ lưu trữ các lời gọi hàm trên ngăn xếp (Stack) cho đến khi gây lỗi tràn ngăn xếp (Stack Overflow)."
  },
  {
    id: 5,
    title: "Số lần so sánh của Tìm kiếm tuần tự",
    question: "Với mảng A = [8, 3, 5, 9, 2, 7] và giá trị cần tìm x = 2. Thuật toán tìm kiếm tuần tự cần thực hiện bao nhiêu phép so sánh để tìm ra x?",
    options: [
      "2 lần so sánh",
      "3 lần so sánh",
      "5 lần so sánh",
      "6 lần so sánh"
    ],
    correctIdx: 2,
    explanation: "Chính xác! Duyệt từ trái sang phải: i=0 (8, so sánh lần 1), i=1 (3, so sánh lần 2), i=2 (5, so sánh lần 3), i=3 (9, so sánh lần 4), i=4 (2, so sánh lần 5 - Tìm thấy!). Vậy có tổng cộng 5 lần so sánh."
  }
];

export const INITIAL_TEACHER_DATA: TeacherData = {
  classCode: "TIN12A1-2026",
  students: [
    { id: "HS01", name: "Nguyễn Văn An", progress: 100, score: 90, lastActive: "10 phút trước" },
    { id: "HS02", name: "Trần Thị Bình", progress: 85, score: 75, lastActive: "2 giờ trước" },
    { id: "HS03", name: "Lê Hoàng Đăng", progress: 60, score: 40, lastActive: "1 ngày trước" },
    { id: "HS04", name: "Phạm Minh Thư", progress: 100, score: 100, lastActive: "Vừa xong" },
    { id: "HS05", name: "Vũ Quốc Khánh", progress: 40, score: 30, lastActive: "3 ngày trước" },
  ],
  assignments: [
    { id: "BT01", title: "Thực hành Tìm kiếm Nhị phân", status: "Đang mở", submitted: "4/5 học sinh" },
    { id: "BT02", title: "Phân biệt Nổi bọt & Sắp xếp chọn", status: "Đã đóng", submitted: "5/5 học sinh" }
  ]
};

export const ALGORITHMS: Record<string, AlgorithmInfo> = {
  linear_search: {
    id: 'linear_search',
    name: 'Tìm kiếm tuần tự',
    enName: 'Linear Search',
    level: 'Cơ bản',
    levelColor: 'bg-green-500/20 text-green-400 border-green-500/30',
    color: 'blue',
    themeColor: 'from-blue-650 to-indigo-650',
    accentColor: 'text-blue-400',
    borderColor: 'border-blue-500/30',
    desc: 'Duyệt lần lượt từng phần tử từ trái sang phải cho đến khi tìm thấy hoặc hết mảng.',
    pseudoCode: [
      "Chức năng TìmKiếmTuầnTự(Mảng A, giá trị x):",
      "  Cho i chạy từ 0 đến n - 1:",
      "    Nếu A[i] == x thì:",
      "      Trả về i  // Tìm thấy",
      "  Trả về -1     // Không tìm thấy"
    ],
    complexity: { best: 'O(1)', avg: 'O(n)', worst: 'O(n)', desc: 'Phù hợp với mọi dạng mảng (không cần sắp xếp). Số phép so sánh trung bình là (n+1)/2.' }
  },
  binary_search: {
    id: 'binary_search',
    name: 'Tìm kiếm nhị phân',
    enName: 'Binary Search',
    level: 'Trung bình',
    levelColor: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    color: 'purple',
    themeColor: 'from-purple-650 to-pink-650',
    accentColor: 'text-purple-400',
    borderColor: 'border-purple-500/30',
    desc: 'Chia đôi mảng đã sắp xếp liên tục, loại bỏ 50% mảng sau mỗi phép so sánh.',
    pseudoCode: [
      "Chức năng TìmKiếmNhịPhân(Mảng đã sắp xếp A, giá trị x):",
      "  Khởi tạo left = 0, right = n - 1",
      "  Trong khi left <= right:",
      "    mid = (left + right) / 2",
      "    Nếu A[mid] == x thì trả về mid",
      "    Nếu A[mid] < x thì left = mid + 1",
      "    Ngược lại thì right = mid - 1",
      "  Trả về -1"
    ],
    complexity: { best: 'O(1)', avg: 'O(log n)', worst: 'O(log n)', desc: 'Cực kỳ hiệu quả cho mảng lớn, nhưng bắt buộc mảng phải được sắp xếp trước.' }
  },
  bubble_sort: {
    id: 'bubble_sort',
    name: 'Sắp xếp nổi bọt',
    enName: 'Bubble Sort',
    level: 'Cơ bản',
    levelColor: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
    color: 'orange',
    themeColor: 'from-orange-500 to-red-650',
    accentColor: 'text-orange-400',
    borderColor: 'border-orange-500/30',
    desc: 'So sánh liên tiếp các cặp phần tử cạnh nhau, đổi chỗ nếu chúng sai thứ tự.',
    pseudoCode: [
      "Chức năng SắpXếpNổiBọt(Mảng A):",
      "  Cho i chạy từ 0 đến n - 2:",
      "    Cho j chạy từ 0 đến n - i - 2:",
      "      Nếu A[j] > A[j+1] thì:",
      "        Đổi chỗ A[j] và A[j+1]"
    ],
    complexity: { best: 'O(n)', avg: 'O(n²)', worst: 'O(n²)', desc: 'Thuật toán trực quan dễ học nhưng không hiệu quả khi số lượng phần tử tăng lên lớn.' }
  },
  selection_sort: {
    id: 'selection_sort',
    name: 'Sắp xếp chọn',
    enName: 'Selection Sort',
    level: 'Trung bình',
    levelColor: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    color: 'emerald',
    themeColor: 'from-emerald-650 to-teal-650',
    accentColor: 'text-emerald-400',
    borderColor: 'border-emerald-500/30',
    desc: 'Tìm phần tử nhỏ nhất trong đoạn chưa sắp xếp, đưa về đầu bằng một phép đổi chỗ.',
    pseudoCode: [
      "Chức năng SắpXếpChọn(Mảng A):",
      "  Cho i chạy từ 0 đến n - 2:",
      "    minIndex = i",
      "    Cho j chạy từ i + 1 đến n - 1:",
      "      Nếu A[j] < A[minIndex] thì:",
      "        minIndex = j",
      "    Đổi chỗ A[i] và A[minIndex]"
    ],
    complexity: { best: 'O(n²)', avg: 'O(n²)', worst: 'O(n²)', desc: 'Duyệt tìm giá trị cực đại/cực tiểu một cách bền bỉ. Số lần hoán vị luôn tối đa là n-1.' }
  },
  recursion: {
    id: 'recursion',
    name: 'Thuật toán đệ quy',
    enName: 'Recursion',
    level: 'Nâng cao',
    levelColor: 'bg-pink-500/20 text-pink-400 border-pink-500/30',
    color: 'pink',
    themeColor: 'from-pink-650 to-rose-650',
    accentColor: 'text-pink-400',
    borderColor: 'border-pink-500/30',
    desc: 'Hàm tự gọi lại chính nó với các tham số nhỏ hơn cho đến khi đạt điều kiện dừng.',
    pseudoCode: [
      "Chức năng GiaiThừa(n):",
      "  Nếu n == 1 thì:",
      "    Trả về 1     // Điều kiện dừng",
      "  Ngược lại thì:",
      "    Trả về n * GiaiThừa(n - 1)  // Tự gọi lại"
    ],
    complexity: { best: 'Tùy bài toán', avg: 'Tùy bài toán', worst: 'Tùy bài toán', desc: 'Có cấu trúc rõ ràng, mạch lạc nhưng đòi hỏi phân tích cấu trúc ngăn xếp (Stack) tỉ mỉ.' }
  },
  array_traversal: {
    id: 'array_traversal',
    name: 'Duyệt mảng',
    enName: 'Array Traversal',
    level: 'Cơ bản',
    levelColor: 'bg-teal-500/20 text-teal-400 border-teal-500/30',
    color: 'teal',
    themeColor: 'from-teal-650 to-cyan-650',
    accentColor: 'text-teal-400',
    borderColor: 'border-teal-500/30',
    desc: 'Quá trình đi qua từng phần tử của mảng để thực hiện các phép xử lý toán học hoặc logic.',
    pseudoCode: [
      "Chức năng DuyệtTínhTổng(Mảng A):",
      "  Đặt sum = 0",
      "  Cho i chạy từ 0 đến n - 1:",
      "    sum = sum + A[i]  // Xử lý tích lũy",
      "  Trả về sum"
    ],
    complexity: { best: 'O(n)', avg: 'O(n)', worst: 'O(n)', desc: 'Là nền tảng của mọi bài toán lập trình cấu trúc dữ liệu mảng 1 chiều cơ bản.' }
  }
};
