/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import { AlgorithmStep, StackFrame, TreeNode } from '../types';

export const generateAlgorithmSteps = (
  selectedAlgoId: string,
  arr: number[],
  target: number,
  recursionNum: number,
  recursionType: string,
  traversalTask: string
): AlgorithmStep[] => {
  if (arr.length === 0) return [];

  const newSteps: AlgorithmStep[] = [];

  if (selectedAlgoId === 'linear_search') {
    const n = arr.length;
    newSteps.push({
      array: [...arr],
      currentIdx: -1,
      status: Array(n).fill('inactive'),
      variables: { i: 'Chưa xét', val: 'N/A', target, stepsCount: 0, compCount: 0 },
      line: 0,
      explanation: `Khởi tạo thuật toán Tìm kiếm tuần tự để tìm x = ${target}.`,
      strugglingHelp: `Chúng ta sẽ lần lượt gõ cửa từng căn nhà (ô số) từ trái qua phải xem nhà nào chứa số ${target} nhé.`,
      advancedAnalysis: "Tìm kiếm tuần tự không yêu cầu mảng phải sắp xếp trước. Thời gian chạy tuyến tính tỷ lệ thuận trực tiếp với kích thước mảng."
    });

    let comps = 0;
    let found = false;

    for (let i = 0; i < n; i++) {
      comps++;
      const status = Array(n).fill('inactive');
      for (let k = 0; k < i; k++) status[k] = 'wrong';
      status[i] = 'comparing';

      newSteps.push({
        array: [...arr],
        currentIdx: i,
        status: [...status],
        variables: { i, val: arr[i], target, stepsCount: newSteps.length, compCount: comps },
        line: 2,
        explanation: `Kiểm tra vị trí i = ${i}. So sánh giá trị A[${i}] = ${arr[i]} với x = ${target}.`,
        strugglingHelp: `Gõ cửa ngôi nhà số ${i}. Ta thấy bên trong là số ${arr[i]}. So sánh xem ${arr[i]} có giống ${target} không nhé.`,
        advancedAnalysis: `Phép so sánh tại vòng lặp thứ ${i}. Chi phí tính toán tăng thêm 1 phép so sánh.`
      });

      if (arr[i] === target) {
        status[i] = 'found';
        newSteps.push({
          array: [...arr],
          currentIdx: i,
          status: [...status],
          variables: { i, val: arr[i], target, stepsCount: newSteps.length, compCount: comps },
          line: 3,
          explanation: `Tìm thấy x = ${target} tại vị trí A[${i}]! Dừng thuật toán.`,
          strugglingHelp: `Tuyệt vời! Chủ nhà số ${i} đúng là mang số ${target} mà chúng ta đang tìm kiếm rồi!`,
          advancedAnalysis: `Trường hợp tốt xảy ra tại vị trí ${i}. Số lượng so sánh thực tế là ${comps}. Độ phức tạp bước này là O(1).`
        });
        found = true;
        break;
      } else {
        status[i] = 'wrong';
        newSteps.push({
          array: [...arr],
          currentIdx: i,
          status: [...status],
          variables: { i, val: arr[i], target, stepsCount: newSteps.length, compCount: comps },
          line: 1,
          explanation: `Vì A[${i}] = ${arr[i]} khác ${target}. Tiếp tục kiểm tra phần tử kế tiếp.`,
          strugglingHelp: `Số ${arr[i]} không khớp với số ${target} rồi. Hãy đóng cửa ngôi nhà này lại và sang nhà bên cạnh.`,
          advancedAnalysis: `Phép so sánh trả về Sai (False). Chỉ số i tăng thêm 1 đơn vị.`
        });
      }
    }

    if (!found) {
      newSteps.push({
        array: [...arr],
        currentIdx: -1,
        status: Array(n).fill('wrong'),
        variables: { i: 'N/A', val: 'N/A', target, stepsCount: newSteps.length, compCount: comps },
        line: 4,
        explanation: `Đã duyệt hết cả mảng mà không tìm thấy giá trị ${target}. Kết quả trả về -1.`,
        strugglingHelp: `Chúng ta đã đi từ đầu đến cuối phố nhưng không tìm thấy nhà nào chứa số ${target} cả. Thuật toán kết thúc không tìm thấy.`,
        advancedAnalysis: `Trường hợp xấu nhất xảy ra (Worst-case). Duyệt qua toàn bộ n phần tử. Tổng số so sánh thực hiện: ${comps}. Độ phức tạp O(n).`
      });
    }
  } 
  else if (selectedAlgoId === 'binary_search') {
    const sortedArr = [...arr].sort((a, b) => a - b);
    const n = sortedArr.length;
    let left = 0;
    let right = n - 1;
    let comps = 0;
    let divisions = 0;
    let found = false;

    newSteps.push({
      array: [...sortedArr],
      status: Array(n).fill('active'),
      left,
      right,
      mid: -1,
      variables: { left, right, mid: 'N/A', target, compCount: 0, divisions },
      line: 1,
      explanation: "Sắp xếp mảng tăng dần. Đặt chốt biên Trái (left = 0) và Phải (right = " + (n - 1) + ").",
      strugglingHelp: "Trước hết mảng phải xếp từ nhỏ đến lớn. Đặt 2 thanh chặn ở đầu hàng và cuối hàng để giới hạn vùng tìm kiếm.",
      advancedAnalysis: "Tìm kiếm nhị phân chia không gian tìm kiếm làm hai nửa mỗi bước. Kích thước ban đầu là n phần tử."
    });

    while (left <= right) {
      divisions++;
      const mid = Math.floor((left + right) / 2);
      
      const status = Array(n).fill('inactive');
      for (let k = left; k <= right; k++) {
        status[k] = 'active';
      }
      status[mid] = 'comparing';

      newSteps.push({
        array: [...sortedArr],
        status: [...status],
        left,
        right,
        mid,
        variables: { left, right, mid, target, compCount: comps, divisions },
        line: 3,
        explanation: `Tìm vị trí giữa: mid = (${left} + ${right}) / 2 = ${mid}. Giá trị A[mid] = ${sortedArr[mid]}.`,
        strugglingHelp: `Chúng ta chọn bạn đứng ở chính giữa khoảng chặn: là bạn thứ ${mid} mang số ${sortedArr[mid]}.`,
        advancedAnalysis: `Công thức chia đôi không gian tìm kiếm: mid = ⌊(left + right) / 2⌋.`
      });

      comps++;
      if (sortedArr[mid] === target) {
        status[mid] = 'found';
        newSteps.push({
          array: [...sortedArr],
          status: [...status],
          left,
          right,
          mid,
          variables: { left, right, mid, target, compCount: comps, divisions },
          line: 4,
          explanation: `Trùng khớp! A[mid] = ${sortedArr[mid]} bằng x = ${target}. Thuật toán kết thúc thành công tại vị trí ${mid}.`,
          strugglingHelp: `Quá chuẩn! Bạn đứng ở chính giữa mang đúng số ${target} ta đang tìm. Thắng lợi rồi!`,
          advancedAnalysis: `Thuật toán kết thúc thắng lợi. Tổng số lần phân đôi mảng: ${divisions}. Số so sánh: ${comps}.`
        });
        found = true;
        break;
      } else if (sortedArr[mid] < target) {
        const prevLeft = left;
        left = mid + 1;
        
        const nextStatus = Array(n).fill('inactive');
        for (let k = left; k <= right; k++) nextStatus[k] = 'active';

        newSteps.push({
          array: [...sortedArr],
          status: [...nextStatus],
          left,
          right,
          mid,
          variables: { left: `${prevLeft} -> ${left}`, right, mid, target, compCount: comps, divisions },
          line: 5,
          explanation: `Vì A[mid] = ${sortedArr[mid]} nhỏ hơn x = ${target}. Số cần tìm chỉ có thể nằm ở nửa bên phải. Cập nhật left = ${left}.`,
          strugglingHelp: `Số ở giữa (${sortedArr[mid]}) bé hơn số ${target} ta tìm. Mà hàng từ bé đến lớn nên ta gạch bỏ luôn nửa bên trái (các số nhỏ hơn). Kéo thanh chặn Trái dịch sang vị trí ${left}.`,
          advancedAnalysis: `Khoảng tìm kiếm mới [left, right] thu hẹp chỉ còn [${left}, ${right}].`
        });
      } else {
        const prevRight = right;
        right = mid - 1;
        
        const nextStatus = Array(n).fill('inactive');
        for (let k = left; k <= right; k++) nextStatus[k] = 'active';

        newSteps.push({
          array: [...sortedArr],
          status: [...nextStatus],
          left,
          right,
          mid,
          variables: { left, right: `${prevRight} -> ${right}`, mid, target, compCount: comps, divisions },
          line: 6,
          explanation: `Vì A[mid] = ${sortedArr[mid]} lớn hơn x = ${target}. Số cần tìm chỉ có thể nằm ở nửa bên trái. Cập nhật right = ${right}.`,
          strugglingHelp: `Số ở giữa (${sortedArr[mid]}) lớn hơn số ${target} ta tìm. Chắc chắn nửa bên phải sẽ còn lớn hơn nữa nên ta gạch bỏ hết chúng. Kéo thanh chặn Phải lùi về vị trí ${right}.`,
          advancedAnalysis: `Khoảng tìm kiếm mới [left, right] thu hẹp chỉ còn [${left}, ${right}].`
        });
      }
    }

    if (!found) {
      newSteps.push({
        array: [...sortedArr],
        status: Array(n).fill('wrong'),
        left,
        right,
        mid: -1,
        variables: { left, right, mid: 'N/A', target, compCount: comps, divisions },
        line: 7,
        explanation: `Khoảng tìm kiếm rỗng (left > right). Không tìm thấy giá trị ${target} trong mảng.`,
        strugglingHelp: `Hai thanh chặn Trái và Phải đã đi vượt chéo qua nhau mà vẫn không có ai khớp. Kết quả là không tìm thấy gì!`,
        advancedAnalysis: `Trường hợp xấu nhất của tìm kiếm nhị phân. Chi phí thời gian tối đa là O(log₂ n) bước chia đôi.`
      });
    }
  } 
  else if (selectedAlgoId === 'bubble_sort') {
    const a = [...arr];
    const n = a.length;
    let comps = 0;
    let swaps = 0;
    let pass = 0;

    newSteps.push({
      array: [...a],
      status: Array(n).fill('active'),
      variables: { i: 'Chưa chạy', j: 'N/A', compCount: 0, swapCount: 0, passCount: 0 },
      line: 0,
      explanation: "Bắt đầu thuật toán Sắp xếp nổi bọt để sắp xếp mảng tăng dần.",
      strugglingHelp: "Chúng ta sẽ so sánh các số đứng sát cạnh nhau. Ai to hơn sẽ tự động di chuyển về phía cuối mảng như bọt khí nổi lên vậy.",
      advancedAnalysis: "Sắp xếp nổi bọt (Bubble Sort) hoạt động dựa trên cơ chế đẩy dần các phần tử nghịch thế lớn về cuối dãy."
    });

    const sorted = Array(n).fill(false);

    for (let i = 0; i < n - 1; i++) {
      pass++;
      for (let j = 0; j < n - i - 1; j++) {
        const status = Array(n).fill('active');
        for (let m = 0; m < n; m++) {
          if (sorted[m]) status[m] = 'found';
        }
        status[j] = 'comparing';
        status[j + 1] = 'comparing';

        newSteps.push({
          array: [...a],
          status: [...status],
          variables: { i, j, compCount: comps + 1, swapCount: swaps, passCount: pass },
          line: 2,
          explanation: `So sánh cặp phần tử kề nhau: A[${j}] = ${a[j]} và A[${j + 1}] = ${a[j + 1]} (Lượt duyệt ${pass}).`,
          strugglingHelp: `Xem xét hai người đứng sát nhau ở vị trí số ${j} và ${j + 1}. Người bên trái mang số ${a[j]}, người bên phải mang số ${a[j + 1]}.`,
          advancedAnalysis: `Vòng lặp trong lần thứ ${j + 1} của lượt ${pass}. Thực hiện phép so sánh so kè phần tử.`
        });

        comps++;

        if (a[j] > a[j + 1]) {
          swaps++;
          const temp = a[j];
          a[j] = a[j + 1];
          a[j + 1] = temp;

          const swapStatus = Array(n).fill('active');
          for (let m = 0; m < n; m++) {
            if (sorted[m]) swapStatus[m] = 'found';
          }
          swapStatus[j] = 'wrong';
          swapStatus[j + 1] = 'wrong';

          newSteps.push({
            array: [...a],
            status: [...swapStatus],
            variables: { i, j, compCount: comps, swapCount: swaps, passCount: pass },
            line: 4,
            explanation: `Vì A[${j}] (${a[j + 1]} cũ) lớn hơn A[${j + 1}] (${a[j]} cũ). Tiến hành đổi chỗ 2 số này.`,
            strugglingHelp: `Ồ! Người bên trái béo hơn người bên phải, đứng thế là lộn xộn rồi. Đổi vị trí ngay cho người lớn hơn đứng lùi về phía sau!`,
            advancedAnalysis: `Xử lý hoán đổi phần tử (Swap). Gây giảm bớt một điểm nghịch thế trong mảng.`
          });
        } else {
          newSteps.push({
            array: [...a],
            status: [...status],
            variables: { i, j, compCount: comps, swapCount: swaps, passCount: pass },
            line: 3,
            explanation: `Vì A[${j}] <= A[${j + 1}]. Hai số đã đúng thứ tự nên không cần đổi chỗ.`,
            strugglingHelp: `Người bên trái đã nhỏ hơn hoặc bằng người bên phải rồi, đúng thứ tự từ nhỏ tới lớn, giữ nguyên vị trí nhé.`,
            advancedAnalysis: `Cặp phần tử không chứa nghịch thế. Bỏ qua thao tác hoán đổi để tối ưu tốc độ.`
          });
        }
      }
      
      sorted[n - i - 1] = true;
      const passEndStatus = Array(n).fill('active');
      for (let m = 0; m < n; m++) {
        if (sorted[m]) passEndStatus[m] = 'found';
      }

      newSteps.push({
        array: [...a],
        status: [...passEndStatus],
        variables: { i, j: 'Xong lượt', compCount: comps, swapCount: swaps, passCount: pass },
        line: 1,
        explanation: `Hoàn thành lượt duyệt thứ ${pass}. Số lớn nhất trong lượt này (${a[n - i - 1]}) đã nổi về vị trí cuối mảng tại chỉ số ${n - i - 1}.`,
        strugglingHelp: `Chúc mừng! Kết thúc lượt thứ ${pass}, số to nhất trong nhóm chưa xếp đã được xếp cố định vững chắc ở cuối mảng (màu xanh lá).`,
        advancedAnalysis: `Rút ngắn không gian chưa sắp xếp từ chỉ số 0 đến ${n - i - 2}. Phần tử A[${n - i - 1}] đã ở đúng vị trí tuyệt đối.`
      });
    }

    newSteps.push({
      array: [...a],
      status: Array(n).fill('found'),
      variables: { i: 'Hoàn tất', j: 'Hoàn tất', compCount: comps, swapCount: swaps, passCount: pass },
      line: 0,
      explanation: `Mảng đã được sắp xếp tăng dần hoàn chỉnh bằng Sắp xếp nổi bọt! Tổng số so sánh: ${comps}, đổi chỗ: ${swaps}.`,
      strugglingHelp: `Xong rồi! Cả hàng đã được xếp ngay ngắn tăm tắp từ bé đến lớn. Toàn bộ mảng đã chuyển sang màu xanh lá chiến thắng!`,
      advancedAnalysis: "Thuật toán dừng. Số phép so sánh tối đa là n*(n-1)/2. Độ phức tạp là O(n²)."
    });
  } 
  else if (selectedAlgoId === 'selection_sort') {
    const a = [...arr];
    const n = a.length;
    let comps = 0;
    let swaps = 0;

    newSteps.push({
      array: [...a],
      status: Array(n).fill('active'),
      variables: { i: 'Chưa chạy', minIdx: 'N/A', j: 'N/A', compCount: 0, swapCount: 0 },
      line: 0,
      explanation: "Bắt đầu thuật toán Sắp xếp chọn. Chúng ta sẽ lặp lại việc chọn phần tử nhỏ nhất xếp về đầu mảng.",
      strugglingHelp: "Chúng ta sẽ đi rà soát cả hàng để chọn ra bạn lùn nhất, rồi bê bạn đó đặt lên đứng đầu hàng.",
      advancedAnalysis: "Sắp xếp chọn (Selection Sort) có ưu điểm là số lần hoán đổi bộ nhớ cực ít (tối đa n-1 lần), nhưng số lần so sánh luôn cố định."
    });

    const sorted = Array(n).fill(false);

    for (let i = 0; i < n - 1; i++) {
      let minIdx = i;
      
      const initStatus = Array(n).fill('active');
      for (let m = 0; m < n; m++) {
        if (sorted[m]) initStatus[m] = 'found';
      }
      initStatus[i] = 'comparing';

      newSteps.push({
        array: [...a],
        status: [...initStatus],
        variables: { i, minIdx, j: i + 1, compCount: comps, swapCount: swaps },
        line: 2,
        explanation: `Bắt đầu lượt ${i + 1}. Giả định tạm thời phần tử nhỏ nhất là A[${i}] = ${a[i]} (minIdx = ${i}).`,
        strugglingHelp: `Bắt đầu từ chỗ thứ ${i + 1}. Tạm coi bạn mang số ${a[i]} là lùn nhất, rồi đi tìm xem có ai lùn hơn bạn ấy không nhé.`,
        advancedAnalysis: `Thiết lập giá trị tối thiểu tạm thời tại index i = ${i}. Duyệt qua các phần tử từ i+1 đến n-1.`
      });

      for (let j = i + 1; j < n; j++) {
        const status = Array(n).fill('active');
        for (let m = 0; m < n; m++) {
          if (sorted[m]) status[m] = 'found';
        }
        status[i] = 'active';
        status[minIdx] = 'comparing';
        status[j] = 'wrong'; // visual trace scanning

        comps++;

        newSteps.push({
          array: [...a],
          status: [...status],
          variables: { i, minIdx, j, compCount: comps, swapCount: swaps },
          line: 4,
          explanation: `So sánh giá trị quét A[${j}] = ${a[j]} với phần tử nhỏ nhất tạm thời A[minIdx] = ${a[minIdx]}.`,
          strugglingHelp: `Đi rà soát thấy bạn đứng ở vị trí số ${j} mang số ${a[j]}. So sánh xem ${a[j]} có thấp hơn số nhỏ nhất hiện tại (${a[minIdx]}) không?`,
          advancedAnalysis: `So sánh phần tử tại index j = ${j} với index minIndex = ${minIdx}.`
        });

        if (a[j] < a[minIdx]) {
          const oldMin = minIdx;
          minIdx = j;

          const nextStatus = Array(n).fill('active');
          for (let m = 0; m < n; m++) {
            if (sorted[m]) nextStatus[m] = 'found';
          }
          nextStatus[minIdx] = 'comparing';

          newSteps.push({
            array: [...a],
            status: [...nextStatus],
            variables: { i, minIdx, j, compCount: comps, swapCount: swaps },
            line: 5,
            explanation: `Tìm thấy A[${j}] = ${a[j]} nhỏ hơn A[${oldMin}] = ${a[oldMin]}. Cập nhật minIdx = ${minIdx}.`,
            strugglingHelp: `A ha! Phát hiện thấy số ${a[j]} bé hơn số ${a[oldMin]}. Ghi nhận bạn ở chỉ số ${j} tạm thời là người nhỏ nhất lúc này!`,
            advancedAnalysis: `Cập nhật minIndex thành công. Giá trị cực tiểu tạm thời hiện tại là ${a[minIdx]} tại index ${minIdx}.`
          });
        }
      }

      if (minIdx !== i) {
        swaps++;
        const temp = a[i];
        a[i] = a[minIdx];
        a[minIdx] = temp;

        const swapStatus = Array(n).fill('active');
        for (let m = 0; m < n; m++) {
          if (sorted[m]) swapStatus[m] = 'found';
        }
        swapStatus[i] = 'wrong';
        swapStatus[minIdx] = 'wrong';

        newSteps.push({
          array: [...a],
          status: [...swapStatus],
          variables: { i, minIdx, j: 'Hết lượt', compCount: comps, swapCount: swaps },
          line: 6,
          explanation: `Hết mảng! Tiến hành đổi chỗ phần tử nhỏ nhất tìm được A[${minIdx}] (${a[i]} cũ) với vị trí đầu đoạn chưa sắp xếp A[${i}] (${a[minIdx]} cũ).`,
          strugglingHelp: `Quét xong cả hàng rồi! Người lùn nhất thật sự là bạn ở vị trí ${minIdx}. Hãy đổi chỗ cho bạn ấy về đầu đoạn chưa xếp tại vị trí ${i + 1}.`,
          advancedAnalysis: `Thực hiện hoán vị một lần duy nhất tại vòng lặp ngoài: Swap(A[${i}], A[${minIdx}]).`
        });
      } else {
        newSteps.push({
          array: [...a],
          status: [...initStatus],
          variables: { i, minIdx, j: 'Hết lượt', compCount: comps, swapCount: swaps },
          line: 6,
          explanation: `Vì phần tử nhỏ nhất nằm ngay tại đầu đoạn A[${i}] = ${a[i]}. Không cần hoán đổi.`,
          strugglingHelp: `Người lùn nhất hóa ra chính là người đứng sẵn ở đầu đoạn rồi! Không cần đổi chỗ đi đâu cả.`,
          advancedAnalysis: `minIndex trùng với i. Bỏ qua hoán đổi để tối ưu hiệu suất bộ nhớ.`
        });
      }

      sorted[i] = true;
    }

    newSteps.push({
      array: [...a],
      status: Array(n).fill('found'),
      variables: { i: 'Hoàn tất', minIdx: 'Hoàn tất', j: 'Hoàn tất', compCount: comps, swapCount: swaps },
      line: 0,
      explanation: `Mảng đã sắp xếp xong hoàn toàn bằng Sắp xếp chọn! Tổng số so sánh: ${comps}, đổi chỗ: ${swaps}.`,
      strugglingHelp: `Quá đẹp! Mọi phần tử đều đã đứng đúng hàng lối của mình từ thấp tới cao. Toàn bộ mảng chuyển xanh.`,
      advancedAnalysis: "Thuật toán dừng. Phép so sánh luôn luôn là n*(n-1)/2 kể cả khi mảng đã được sắp xếp sẵn. Độ phức tạp là O(n²)."
    });
  } 
  else if (selectedAlgoId === 'recursion') {
    const n = recursionNum;
    if (recursionType === 'factorial') {
      const stack: StackFrame[] = [];
      const treeNodes: TreeNode[] = [];
      let callCount = 0;

      const traceFact = (val: number, parentId: string | null = null): number => {
        callCount++;
        const currentId = `fact_${val}`;
        
        stack.push({ name: `fact(${val})`, state: 'calling', val: '?' });
        treeNodes.push({ id: currentId, label: `fact(${val})`, value: '?', status: 'calling', parentId });

        newSteps.push({
          array: [],
          type: 'recursion',
          stack: [...stack],
          treeNodes: JSON.parse(JSON.stringify(treeNodes)),
          variables: { n: val, callCount, activeNode: currentId },
          line: 0,
          explanation: `Gọi hàm đệ quy: tính giai thừa của ${val} -> fact(${val})`,
          strugglingHelp: `Chúng ta cần tính ${val}!. Hãy gọi một chiếc hộp phụ trách tính cho số ${val}. Nhưng chiếc hộp này chưa biết kết quả, cần đi hỏi hộp nhỏ hơn là fact(${val - 1}).`,
          advancedAnalysis: `Một Stack Frame mới được đẩy (Push) vào Ngăn xếp. Hàm fact(${val}) được lưu giữ bộ nhớ tạm thời.`
        });

        if (val === 1) {
          stack[stack.length - 1].val = 1;
          stack[stack.length - 1].state = 'returning';
          
          const nodeIdx = treeNodes.findIndex(n => n.id === currentId);
          if (nodeIdx !== -1) {
            treeNodes[nodeIdx].value = 1;
            treeNodes[nodeIdx].status = 'base';
          }

          newSteps.push({
            array: [],
            type: 'recursion',
            stack: [...stack],
            treeNodes: JSON.parse(JSON.stringify(treeNodes)),
            variables: { n: val, callCount, activeNode: currentId },
            line: 2,
            explanation: `Đạt điều kiện dừng! n = 1. Trả về kết quả 1 ngay lập tức mà không gọi tiếp.`,
            strugglingHelp: `Gặp điều kiện dừng rồi! Hộp fact(1) là hộp đơn giản nhất, nó biết ngay kết quả giai thừa của 1 bằng 1. Nó không cần đi hỏi ai nữa và trả kết quả về.`,
            advancedAnalysis: `Đã chạm điểm cơ sở (Base Case). Chương trình ngắt nhánh đệ quy sâu nhất và bắt đầu quá trình hồi quy (Pop Stack).`
          });

          return 1;
        }

        newSteps.push({
          array: [],
          type: 'recursion',
          stack: [...stack],
          treeNodes: JSON.parse(JSON.stringify(treeNodes)),
          variables: { n: val, callCount, activeNode: currentId },
          line: 4,
          explanation: `Vì n = ${val} > 1, chưa đạt điều kiện dừng. Ta phải tính: ${val} * fact(${val - 1}). Tiến hành gọi đệ quy sâu hơn.`,
          strugglingHelp: `Vì ${val} lớn hơn 1, nên hộp fact(${val}) phải chờ kết quả từ chiếc hộp nhỏ hơn là fact(${val - 1}). Ta tiếp tục gọi chiếc hộp nhỏ hơn đó.`,
          advancedAnalysis: `Phương trình truy hồi: T(val) = val * T(val - 1). Quá trình gọi đệ quy tiếp tục chẻ nhánh.`
        });

        const subVal = traceFact(val - 1, currentId);
        const result = val * subVal;

        stack.pop();
        if (stack.length > 0) {
          stack[stack.length - 1].val = result;
          stack[stack.length - 1].state = 'returning';
        }

        const parentIdx = treeNodes.findIndex(n => n.id === currentId);
        if (parentIdx !== -1) {
          treeNodes[parentIdx].value = result;
          treeNodes[parentIdx].status = 'returned';
        }

        newSteps.push({
          array: [],
          type: 'recursion',
          stack: [...stack],
          treeNodes: JSON.parse(JSON.stringify(treeNodes)),
          variables: { n: val, callCount, activeNode: currentId },
          line: 4,
          explanation: `Hàm fact(${val - 1}) trả về kết quả ${subVal}. Tính toán: fact(${val}) = ${val} * ${subVal} = ${result}.`,
          strugglingHelp: `Chiếc hộp fact(${val - 1}) đã đưa lại câu trả lời là ${subVal} cho chiếc hộp fact(${val}). Hộp fact(${val}) nhân số ${val} của mình với ${subVal} để ra kết quả ${result} rồi trả ngược lên cho hộp phía trên!`,
          advancedAnalysis: `Giải phóng stack frame của hàm con và giải quyết biểu thức tính toán ở tầng hiện tại. Trả kết quả ngược lên trên.`
        });

        return result;
      };

      traceFact(n);

      newSteps.push({
        array: [],
        type: 'recursion',
        stack: [],
        treeNodes: JSON.parse(JSON.stringify(treeNodes)),
        variables: { n, callCount, result: treeNodes[0].value },
        line: 0,
        explanation: `Hoàn tất tính toán đệ quy giai thừa! Kết quả ${n}! = ${treeNodes[0].value}.`,
        strugglingHelp: `Tất cả các hộp đã làm việc xong và dọn dẹp sạch sẽ! Chiếc hộp đầu tiên đưa ra kết quả cuối cùng là ${treeNodes[0].value}.`,
        advancedAnalysis: `Độ phức tạp thời gian là O(n) vì có n lần gọi hàm. Độ phức tạp không gian (Space Complexity) cũng là O(n) do sử dụng Stack chứa bộ nhớ.`
      });
    }
  } 
  else if (selectedAlgoId === 'array_traversal') {
    const n = arr.length;
    let accumulator = 0;

    if (traversalTask === 'sum') {
      accumulator = 0;
      newSteps.push({
        array: [...arr],
        status: Array(n).fill('inactive'),
        variables: { i: 'Chưa chạy', sum: 0 },
        line: 1,
        explanation: "Khởi tạo biến tích lũy: sum = 0. Chuẩn bị duyệt qua mảng từ trái qua phải.",
        strugglingHelp: "Chúng ta sẽ cầm một chiếc giỏ trống rỗng (sum = 0) và đi gom góp điểm của từng ô số dọc đường.",
        advancedAnalysis: "Duyệt mảng (Array Traversal) là thao tác căn bản có độ phức tạp tuyến tính O(n)."
      });

      for (let i = 0; i < n; i++) {
        const status = Array(n).fill('inactive');
        for (let k = 0; k < i; k++) status[k] = 'wrong';
        status[i] = 'comparing';

        const oldSum = accumulator;
        accumulator += arr[i];

        newSteps.push({
          array: [...arr],
          status: [...status],
          variables: { i, sum: accumulator, currentVal: arr[i] },
          line: 3,
          explanation: `Duyệt đến phần tử A[${i}] = ${arr[i]}. Cộng dồn vào biến sum: sum = ${oldSum} + ${arr[i]} = ${accumulator}.`,
          strugglingHelp: `Đến ô số ${i}, thấy có số ${arr[i]}. Bỏ số ${arr[i]} này vào giỏ, chiếc giỏ tăng từ ${oldSum} lên thành ${accumulator}.`,
          advancedAnalysis: `Cập nhật biến trạng thái accumulator sau phép toán cộng dồn số học.`
        });
      }
    } 
    else if (traversalTask === 'even') {
      accumulator = 0;
      newSteps.push({
        array: [...arr],
        status: Array(n).fill('inactive'),
        variables: { i: 'Chưa chạy', count: 0 },
        line: 1,
        explanation: "Khởi tạo biến đếm: count = 0. Chuẩn bị duyệt mảng tìm và đếm số chẵn.",
        strugglingHelp: "Chúng ta sẽ đi tìm các số chẵn (các số chia hết cho 2). Chuẩn bị một chiếc máy đếm bằng 0.",
        advancedAnalysis: "Bộ đếm tăng lên khi phần tử thỏa mãn điều kiện logic A[i] % 2 == 0."
      });

      for (let i = 0; i < n; i++) {
        const status = Array(n).fill('inactive');
        for (let k = 0; k < i; k++) status[k] = 'wrong';
        status[i] = 'comparing';

        const isEven = arr[i] % 2 === 0;
        const oldCount = accumulator;
        if (isEven) accumulator++;

        newSteps.push({
          array: [...arr],
          status: [...status],
          variables: { i, count: accumulator, currentVal: arr[i], check: isEven ? 'Là số chẵn!' : 'Không phải số chẵn' },
          line: 3,
          explanation: `Xét phần tử A[${i}] = ${arr[i]}. Kiểm tra ${arr[i]} % 2 == 0 ? Kết quả: ${isEven ? 'Đúng' : 'Sai'}. Số chẵn hiện tại: ${accumulator}.`,
          strugglingHelp: `Nhìn ô số ${i} thấy số ${arr[i]}. Số ${arr[i]} chia hết cho 2 đúng không? ${isEven ? 'Đúng thế! Bấm nút tăng máy đếm lên một đơn vị thành ' + accumulator : 'Không phải rồi, bỏ qua, máy đếm vẫn là ' + oldCount}.`,
          advancedAnalysis: `Đánh giá biểu thức điều kiện (Predicate Evaluation). Cập nhật biến tích lũy theo điều kiện.`
        });
      }
    } 
    else if (traversalTask === 'max') {
      accumulator = arr[0];
      newSteps.push({
        array: [...arr],
        status: Array(n).fill('inactive'),
        variables: { i: 0, maxVal: arr[0] },
        line: 1,
        explanation: `Khởi tạo: Gán phần tử đầu tiên A[0] = ${arr[0]} là giá trị lớn nhất tạm thời (maxVal = ${arr[0]}).`,
        strugglingHelp: `Ta xem người đầu hàng mang số ${arr[0]} là người cao nhất tạm thời. Giờ ta đi đọ chiều cao với những người còn lại nhé.`,
        advancedAnalysis: "Thuật toán tìm phần tử lớn nhất bằng cách gán lính canh. Cần n-1 phép so sánh ở các bước tiếp theo."
      });

      for (let i = 1; i < n; i++) {
        const status = Array(n).fill('inactive');
        for (let k = 1; k < i; k++) status[k] = 'wrong';
        status[i] = 'comparing';

        const oldMax = accumulator;
        const isNewMax = arr[i] > accumulator;
        if (isNewMax) accumulator = arr[i];

        newSteps.push({
          array: [...arr],
          status: [...status],
          variables: { i, maxVal: accumulator, currentVal: arr[i] },
          line: 3,
          explanation: `So sánh phần tử quét A[${i}] = ${arr[i]} với maxVal cũ = ${oldMax}. ${isNewMax ? 'Vì ' + arr[i] + ' > ' + oldMax + ', cập nhật maxVal = ' + arr[i] : 'Vì ' + arr[i] + ' <= ' + oldMax + ', giữ nguyên maxVal = ' + oldMax}.`,
          strugglingHelp: `Đi rà tới người thứ ${i + 1} mang số ${arr[i]}. So sánh với kỷ lục cao nhất đang giữ là ${oldMax}. ${isNewMax ? 'Ồ! Kỷ lục mới xuất hiện! Người cao nhất bây giờ là ' + arr[i] : 'Vẫn thấp hơn, kỷ lục cũ ' + oldMax + ' tiếp tục được duy trì.'}`,
          advancedAnalysis: `Thực hiện phép so sánh gán biên cực trị: maxVal = max(maxVal, A[i]).`
        });
      }
    }

    newSteps.push({
      array: [...arr],
      status: Array(n).fill('found'),
      variables: { i: 'Hoàn tất', result: accumulator },
      line: 0,
      explanation: `Thuật toán kết thúc tốt đẹp! Kết quả cuối cùng nhận được là: ${accumulator}.`,
      strugglingHelp: `Đã đi đến hết hàng! Chiếc giỏ hoặc máy đếm của chúng ta ghi nhận kết quả cuối cùng tuyệt vời là ${accumulator}.`,
      advancedAnalysis: "Duyệt mảng thành công. Độ phức tạp thời gian đạt mức tối ưu tuyến tính là O(n)."
    });
  }

  return newSteps;
};
