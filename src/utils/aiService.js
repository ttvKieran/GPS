
import axios from 'axios';
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';

const getAPIKey = () => {
  return import.meta.env.VITE_GEMINI_API_KEY;
};
export const isAIAvailable = () => {
  const apiKey = getAPIKey();
  return !!(apiKey && apiKey.length > 10);
}
const callGeminiAPI = async (prompt) => {
  const apiKey = getAPIKey();
  if (!apiKey) {
    throw new Error('Gemini API key not found');
  }

  try {
    const response = await axios.post(
      `${GEMINI_API_URL}?key=${apiKey}`,
      {
        contents: [{
          parts: [{
            text: prompt
          }]
        }]
      },
      {
        headers: {
          'Content-Type': 'application/json',
        },
        timeout: 30000
      }
    );

    if (response.data?.candidates?.[0]?.content?.parts?.[0]?.text) {
      return response.data.candidates[0].content.parts[0].text;
    } else {
      throw new Error('Invalid response format from Gemini API');
    }
  } catch (error) {
    console.error('Gemini API Error:', error);
    throw new Error(`AI API Error: ${error.response?.data?.error?.message || error.message}`);
  }
};
const generateSmartFallback = (task) => {
  const fallbackSuggestions = {
    study: [
      'Chia nhỏ học tập thành phiên 25 phút (Pomodoro)',
      'Tạo mind map để tổ chức kiến thức',
      'Học vào thời điểm năng lượng cao nhất',
      'Chuẩn bị môi trường học tập yên tĩnh'
    ],
    work: [
      'Bắt đầu với phần dễ nhất để tạo momentum',
      'Sử dụng kỹ thuật time-blocking',
      'Loại bỏ các yếu tố gây phân tâm',
      'Đặt deadline nhỏ cho từng bước'
    ],
    personal: [
      'Kết hợp với hoạt động yêu thích',
      'Tìm người đồng hành hoặc accountability partner',
      'Chia sẻ tiến độ với bạn bè',
      'Thưởng cho bản thân khi hoàn thành'
    ]
  };

  const typeSpecificSuggestions = fallbackSuggestions[task.type] || fallbackSuggestions.work
  const breakdown = [];
  if (task.description && task.description.length > 50) {
    breakdown.push('Bước 1: Phân tích yêu cầu và lập kế hoạch');
    breakdown.push('Bước 2: Thực hiện phần chính của nhiệm vụ');
    breakdown.push('Bước 3: Kiểm tra và hoàn thiện kết quả');
  } else {
    breakdown.push('Chuẩn bị công cụ và tài liệu cần thiết');
    breakdown.push('Thực hiện nhiệm vụ theo kế hoạch');
    breakdown.push('Đánh giá kết quả và rút kinh nghiệm');
  }


  

  const estimatedDuration = task.description ? 
    Math.max(15, Math.min(180, task.description.length * 2)) : 45;
  const energyTimeSlots = {
    high: ['6:00-9:00', '9:00-11:00', '19:00-21:00'],
    medium: ['14:00-16:00', '16:00-18:00', '21:00-22:00'],
    low: ['11:00-13:00', '13:00-14:00', '22:00-23:00']
  };

  return {
    success: true,
    enhancedTask: {
      ...task,
      optimizedDescription: `${task.description} (Được tối ưu hóa với hệ thống quản lý năng lượng)`,
      breakdown,
      estimatedDuration,
      bestTimeSlots: energyTimeSlots[task.energyLevel] || energyTimeSlots.medium,
      energyOptimization: task.energyLevel === 'high' ? 
        'Nên thực hiện khi tinh thần tập trung và sảng khoái' :
        task.energyLevel === 'low' ?
        'Phù hợp cho thời điểm nghỉ ngơi, không yêu cầu tập trung cao' :
        'Có thể thực hiện ở mức năng lượng trung bình'
    },
    aiSuggestions: [
      ...typeSpecificSuggestions,
      'Theo dõi mức năng lượng để tối ưu hóa hiệu suất',
      'Ghi chú lại phương pháp hiệu quả để áp dụng cho các task tương tự'
    ]
  };
};


export const enhanceTaskWithAI = async (task) => {
  if (!isAIAvailable()) {
    return generateSmartFallback(task);
  }
  try {
    const contextInfo = task.currentContext ? `
THÔNG TIN BỔ SUNG:
- Mức năng lượng hiện tại: ${task.currentContext.currentEnergy}/5
- Số task hôm nay: ${task.currentContext.todayTasks}
- Đã hoàn thành: ${task.currentContext.completedToday}
` : '';
    const prompt = `
Bạn là chuyên gia tối ưu hóa năng suất làm việc cho sinh viên Việt Nam. Hãy phân tích và đưa ra gợi ý tối ưu cho nhiệm vụ sau:

THÔNG TIN NHIỆM VỤ:
- Tiêu đề: ${task.title}
- Mô tả: ${task.description || 'Chưa có mô tả chi tiết'}
- Loại công việc: ${task.type}
- Mức ưu tiên: ${task.priority}
- Mức năng lượng yêu cầu: ${task.energyLevel}

${contextInfo}

Hãy đưa ra gợi ý theo format JSON sau (chỉ trả JSON, không text thêm):
{
  "optimizedDescription": "Mô tả được tối ưu hóa của nhiệm vụ",
  "breakdown": ["Bước 1: ...", "Bước 2: ...", "Bước 3: ..."],
  "estimatedDuration": 45,
  "bestTimeSlots": ["9:00-11:00", "14:00-16:00"],
  "energyOptimization": "Lời khuyên về tối ưu năng lượng",
  "specificTips": ["Gợi ý cụ thể 1", "Gợi ý cụ thể 2", "Gợi ý cụ thể 3"]
}

Trả lời bằng tiếng Việt, tập trung vào thực tế và khả thi cho sinh viên.
`;
    const response = await callGeminiAPI(prompt);
    try {
      const cleanResponse = response.replace(/```json\n?|\n?```/g, '').trim();
      const aiResult = JSON.parse(cleanResponse);
      
      return {
        success: true,
        enhancedTask: {
          ...task,
          description: aiResult.optimizedDescription || task.description,
          breakdown: aiResult.breakdown || [],
          estimatedTime: aiResult.estimatedDuration || 45,
          bestTimeSlots: aiResult.bestTimeSlots || ['9:00-11:00'],
          energyOptimization: aiResult.energyOptimization || ''
        },
        aiSuggestions: aiResult.specificTips || [
          'Gợi ý được tạo bởi AI',
          'Thực hiện theo kế hoạch đã lập',
          'Theo dõi tiến độ thường xuyên'
        ]
      };
    } catch (parseError) {
      console.warn('Could not parse AI JSON response, using fallback');
      return {
        success: true,
        enhancedTask: {
          ...task,
          description: `${task.description} (Được tối ưu với AI)`,
          aiInsight: response.substring(0, 200) + '...'
        },
        aiSuggestions: [
          'Gợi ý từ AI: ' + response.substring(0, 100) + '...',
          'Thực hiện từng bước một cách có hệ thống',
          'Theo dõi và điều chỉnh theo tình hình thực tế'
        ]
      };
    }
  } catch (error) {
    console.warn('AI API failed, using smart fallback:', error.message);
    return generateSmartFallback(task);
  }
}
export const getTaskSuggestions = async (currentEnergy, availableTasks) => {
  if (!isAIAvailable()) {
    const energyBasedSuggestions = {
      1: ['Nghỉ ngơi', 'Nghe nhạc thư giãn', 'Đi dạo nhẹ nhàng'],
      2: ['Sắp xếp tài liệu', 'Trả lời email đơn giản', 'Làm việc nhà nhẹ'],
      3: ['Đọc sách', 'Làm bài tập cơ bản', 'Lên kế hoạch công việc'],
      4: ['Học bài mới', 'Viết báo cáo', 'Thực hiện dự án'],
      5: ['Làm việc phức tạp', 'Sáng tạo content', 'Giải quyết vấn đề khó']
    };
    
    return {
      success: true,
      suggestions: energyBasedSuggestions[currentEnergy] || energyBasedSuggestions[3]
    };
  }

  try {
    const tasksList = availableTasks.map(task => 
      `- ${task.title} (${task.type}, ưu tiên: ${task.priority}, năng lượng: ${task.energyLevel})`
    ).join('\n');

    const prompt = `
Dựa vào mức năng lượng hiện tại (${currentEnergy}/5) và danh sách công việc sau:
${tasksList}

Hãy gợi ý 3-5 nhiệm vụ phù hợp nhất để thực hiện ngay bây giờ.
Trả về JSON format: {"suggestions": ["Gợi ý 1", "Gợi ý 2", "Gợi ý 3"]}

Trả lời bằng tiếng Việt.
`;

    const response = await callGeminiAPI(prompt);
    const cleanResponse = response.replace(/```json\n?|\n?```/g, '').trim();
    const result = JSON.parse(cleanResponse);
    
    return {
      success: true,
      suggestions: result.suggestions || ['Không có gợi ý phù hợp']
    };
  } catch (error) {
    console.warn('AI suggestion failed, using fallback');
    return {
      success: false,
      suggestions: ['Làm việc phù hợp với mức năng lượng hiện tại', 'Nghỉ ngơi nếu cần thiết']
    };
  }
};

export const rankTasksByEnergy = async (tasks, currentEnergy) => {
  const band = currentEnergy >= 7 ? 'high' : currentEnergy >= 4 ? 'medium' : 'low';

  const priorityScore = { high: 3, medium: 2, low: 1 };
  const energyOrder = { high: 3, medium: 2, low: 1 };

  const heuristic = (list) => {
    const scored = list.map(t => {
      const statusScore = t.status === 'pending' ? 2 : -5; // de-prioritize completed
      const req = (t.energyRequired || 'medium').toLowerCase();
      let energyScore = 0;
      if (req === band) energyScore = 5;
      else if (Math.abs(energyOrder[req] - energyOrder[band]) === 1) energyScore = 2;

      // ưu tiên score
      const pScore = priorityScore[(t.priority || 'medium').toLowerCase()] || 1;

      let dueScore = 1;
      if (t.dueDate) {
        const now = new Date();
        const due = new Date(t.dueDate);
        const days = Math.floor((due - now) / (1000 * 60 * 60 * 24));
        if (isNaN(days)) {
          dueScore = 1;
        } else if (days < 0) {
          dueScore = 5; // overdue
        } else if (days <= 1) {
          dueScore = 4;
        } else if (days <= 3) {
          dueScore = 3;
        } else if (days <= 7) {
          dueScore = 2;
        } else {
          dueScore = 1;
        }
      }

      const aiScore = t.aiEnhanced ? 1 : 0;

      const total = statusScore + energyScore + pScore + dueScore + aiScore;
      return { id: t.id, total, dueDate: t.dueDate, priority: t.priority || 'medium' };
    });

    scored.sort((a, b) => {
      if (b.total !== a.total) return b.total - a.total;
      const ad = a.dueDate ? new Date(a.dueDate).getTime() : Infinity;
      const bd = b.dueDate ? new Date(b.dueDate).getTime() : Infinity;
      if (ad !== bd) return ad - bd;
      const pr = { high: 3, medium: 2, low: 1 };
      return (pr[b.priority] || 1) - (pr[a.priority] || 1);
    });

    return scored.map(s => s.id);
  };
  if (isAIAvailable()) {
    try {
      const lines = tasks.map(t => {
        const dueStr = t.dueDate ? new Date(t.dueDate).toISOString().split('T')[0] : 'none';
        return `{"id":"${t.id}","title":"${(t.title||'').replace(/"/g,'\"')}","type":"${t.type}","priority":"${t.priority}","energy":"${t.energyRequired}","due":"${dueStr}","status":"${t.status}"}`;
      }).join(',\n');
      const prompt = `Hãy sắp xếp danh sách nhiệm vụ (JSON) dưới đây theo mức phù hợp với mức năng lượng hiện tại của sinh viên là "${band}".
Trả về JSON đơn giản: {"order": ["id1","id2", ...]} với id theo thứ tự nên làm trước.
Danh sách: [${lines}]`;

      const raw = await callGeminiAPI(prompt);
      const clean = raw.replace(/```json\n?|```/g, '').trim();
      const parsed = JSON.parse(clean);
      if (parsed && Array.isArray(parsed.order) && parsed.order.length) {
        return { success: true, order: parsed.order };
      }
    } catch (e) {
      console.warn('AI ranking failed, using heuristic fallback', e.message);
    }
  }

  return { success: true, order: heuristic(tasks) };
};