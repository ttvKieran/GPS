# Energy-Based Task Manager 

## 🔗 Deployed Web URL or APK file
Deployed Web URL: https://web-track-naver-vietnam-ai-hackatho-amber-beta.vercel.app/

## 🚀 Project Setup & Usage
#### 1. Clone repository
```bash
git clone https://github.com/your-username/web-track-naver-vietnam-ai-hackathon-ttvKieran.git
cd web-track-naver-vietnam-ai-hackathon-ttvKieran
```

#### 2. Install dependencies
```bash
npm install
```

#### 3. Environment setup 
Tạo file `.env` trong root directory:
```env
VITE_GEMINI_API_KEY=AIzaSyAw8F41MwXFWnx-PYipuEsMLcvpQL3T7eI
```

#### 4. Run development server
```bash
npm run dev
```

#### 5. Open browser
- Truy cập: `http://localhost:5173`


## 🎥 Demo Video

Link demo video: https://www.youtube.com/watch?v=isAgz-tyuM8

## 💻 Project Introduction

### a. Overview
Ngày nay, sinh viên phải đối mặt với nhiều vấn đề trong việc quản lý công việc hằng ngày: khối lượng bài tập lớn, lịch học dày đặc, hoạt động ngoại khóa, công việc làm thêm, thậm chí là thực tập. Việc phải xử lý nhiều nhiệm vụ cùng lúc thường dẫn đến tình trạng quá tải, trì hoãn và làm giảm hiệu suất học tập cũng như sức khỏe tinh thần.

Giả sử, sau một ngày mệt mỏi, bạn trở về nhà và lịch trình đã sắp xếp trước đó buộc bạn phải thực hiện một công việc nặng, đòi hỏi nhiều sự tập trung. Trong khi đó, trạng thái năng lượng hiện tại của bạn lại không phù hợp để hoàn thành nhiệm vụ đó một cách hiệu quả. Lẽ ra, bạn có thể lựa chọn một công việc nhẹ nhàng hơn, phù hợp hơn với tinh thần lúc này, và dành công việc khó cho thời điểm bạn tràn đầy năng lượng. Đây chính là vấn đề mà **Energy-Based Task Manager** hướng đến giải quyết.

Ứng dụng được thiết kế như một giải pháp thông minh, tích hợp hệ thống theo dõi mức năng lượng cá nhân để gợi ý nhiệm vụ phù hợp với trạng thái tinh thần hiện tại của sinh viên.

Thay vì chỉ đơn thuần là một to-do list, ứng dụng hỗ trợ:

- Quản lý nhiệm vụ dựa trên mức năng lượng cá nhân (thang 1–10).
- Cung cấp gợi ý từ AI nhằm tối ưu hóa thứ tự và cách thức thực hiện công việc.
- Theo dõi và phân tích hiệu suất làm việc theo thời gian.
- Phân loại nhiệm vụ theo các nhóm quan trọng.

### b. Key Features & Function Manual

#### 🎯 **Dashboard - Tổng quan hệ thống**
- Hiển thị thống kê tổng quan: tổng nhiệm vụ, hoàn thành, đang thực hiện, quá hạn
- Danh sách nhiệm vụ hoàn thành gần đây, nhiệm vụ sắp tới

#### ⚡ **Energy Management - Quản lý năng lượng**
- Selector mức năng lượng hiện tại (1-10) với giao diện trực quan
- Quick Energy Actions: Gợi ý các hành động giúp tăng mức năng lượng
- Quick Actions: gợi ý nhiệm vụ phù hợp với mức năng lượng
- Recommended Right Now: Nhận gợi ý từ AI với mức năng lượng và công việc hiện tại

#### 📋 **Task Management - Quản lý nhiệm vụ**
- Thêm nhiệm vụ: Form với validation, chọn priority, energy level, due date
- Chỉnh sửa nhiệm vụ: Inline editing với AI enhancement
- Xóa nhiệm vụ: Confirmation dialog
- Toggle completion: Click để đánh dấu hoàn thành/chưa hoàn thành
- AI Enhancement: Tối ưu nhiệm vụ với Google Gemini AI
- Filtering: Lọc theo trạng thái, loại, mức năng lượng

#### 🎨 **Energy Task Board**
- Hiển thị nhiệm vụ theo 3 mức năng lượng: HIGH (7-10), MEDIUM (4-6), LOW (1-3)
- Mỗi mức năng lượng hiển thị các task trong mức năng lượng đó.
- Làm nổi bật năng lượng với người dùng giúp sắp xếp, lựa chọn công việc hiệu quả 

#### 📅 **Calendar View - Lịch nhiệm vụ**
- Nhiệm vụ được hiển thị trực quan trong lịch tháng.
- Người dùng có thể chuyển đổi tháng để theo dõi kế hoạch dài hạn.
- Khi bấm vào một ngày, hệ thống mở hộp thoại chi tiết hiển thị danh sách nhiệm vụ trong ngày.
- Lịch có thống kê theo tháng (tổng nhiệm vụ, số đã hoàn thành, số đang làm).
- Ngày hôm nay được highlight rõ ràng.

#### 🤖 **AI Integration**
- Khi người dùng thêm một nhiệm vụ mới, hệ thống gửi thông tin nhiệm vụ đến Gemini AI để phân tích.
- AI sẽ tối ưu hóa mô tả, đề xuất cách chia nhỏ nhiệm vụ (breakdown) và đưa ra ước lượng thời gian thực hiện.
- Dựa trên mức năng lượng hiện tại, AI có thể gợi ý công việc phù hợp nhất thay vì buộc làm việc quá sức.
- Nếu API AI gặp lỗi hoặc không khả dụng, hệ thống sẽ kích hoạt fallback để tự sinh ra gợi ý cơ bản dựa trên quy tắc sẵn có.
- Cơ chế retry và xử lý lỗi (error handling) được tích hợp, đảm bảo ứng dụng không bị gián đoạn và luôn có kết quả hiển thị cho người dùng.

### c. Unique Features (What's special about this app?)

#### 🎯 **Energy-Based Task Management**
- Độc đáo: Ứng dụng quản lý công việc dựa trên mức năng lượng (cao, trung bình, thấp).
- Thông minh: Hệ thống gợi ý công việc phù hợp với trạng thái năng lượng của người dùng.
- Thực tế: Giúp phân bổ công việc hợp lý, tránh làm việc quá sức.

#### 🤖 **Smart AI Integration**
- **Google Gemini Integration**: Tối ưu nhiệm vụ thông minh
- **Fallback System**: Graceful degradation khi AI không khả dụng

#### 📊 **Multiple View Modes**
- **Traditional List**: View danh sách cổ điển
- **Energy board**: Board theo mức năng lượng  
- **Calendar View**: Lịch tháng với task visualization
- **Dashboard**: Tổng quan và analytics

### d. Technology Stack and Implementation Methods

#### **Frontend Framework**
- **React 18**: với JSX và Hooks
- **Vite**: Build tool và development server
- **React Router**: Client-side routing

#### **UI/UX Libraries**
- **Material UI**: Component library và theming system
- **Material Icons**: Icon set hoàn chỉnh
- **Google Fonts**: Inter font family integration

#### **State Management**
- **React Context API**: Global state management
- **LocalStorage**: Persistent data storage
- **Custom Hooks**: Reusable state logic

#### **AI Integration**
- **Google Gemini API**: Free tier với API key
- **Fetch API**: HTTP requests với error handling
- **Async/Await**: Modern JavaScript patterns

#### **Development Tools**
- **Git**: Version control
- **VS Code**: Development environment

### e. Service Architecture & Database structure (when used)

#### **Client-Side Architecture**
```
src/
├── assets/                # Static assets (images, icons, etc.)
├── components/            # Reusable UI components
│   ├── AITestPanel.jsx        # AI testing panel
│   ├── EnergySelector.jsx     # Energy level picker
│   ├── EnhancedEnergyDashboard.jsx # Advanced energy dashboard
│   ├── ErrorBoundary.jsx      # Error handling wrapper
│   ├── QuickActions.jsx       # Shortcut action buttons
│   ├── TaskForm.jsx           # Task creation/editing form
│   └── TaskItem.jsx           # Individual task display
├── contexts/              # State management
│   └── TaskContext.jsx        # Global task-related context
├── layouts/               # App layout templates
│   └── AppLayout.jsx          # Main layout wrapper
├── pages/                 # Route-based pages
│   ├── AITestPage.jsx         # Page for AI test
│   ├── CalendarView.jsx       # Calendar interface
│   ├── Dashboard.jsx          # Main overview
│   ├── EnergyManagement.jsx   # Energy management dashboard
│   ├── EnergyTaskBoard.jsx    # Kanban view for tasks
│   └── TaskList.jsx           # Task management page
├── routes/                # Application routing
│   └── routes.jsx             # Route definitions
├── theme/                 # Material UI theming & customization
│   └── theme.js               # Theme configuration
├── utils/                 # Utility/helper functions
│   ├── aiService.js           # AI-related services
│   └── dateUtils.js           # Date/time helper functions
├── App.css                # Global styles
├── App.jsx                # Root application component
├── index.css              # Base CSS styles
├── main.jsx               # Application entry point
└── vite-env.d.ts          # TypeScript declarations for Vite
```

#### **Storage Strategy**
- **LocalStorage**: Primary data persistence
- **Memory State**: Runtime state management
- **No Backend**: Fully client-side application

## 🧠 Reflection

### a. If you had more time, what would you expand?

#### **Backend Integration**
- **Database**: tạo backend sử dụng Node.js(ExpressJS) với MongoDB
- **User Authentication**: Đăng ký/đăng nhập với JWT tokens

#### **Advanced Analytics**
- **Energy Forecasting**: Traning mô hình AI đề dự đoán mức năng lượng tối ưu dựa trên lịch sử hoàn thành công việc
- **Goal Setting**: Đặt và theo dõi mục tiêu dài hạn


#### **Social Features**
- **Study Groups**: Tạo nhóm học tập và chia sẻ progress
- **Leaderboards**: Bảng xếp hạng motivation

### b. If you integrate AI APIs more for your app, what would you do?

- Smart Scheduling with AI APIs
  - AI tự động sắp xếp lại task khi có xung đột.
  - Kết hợp API để dự đoán deadline realistic, giúp sinh viên tránh bị quá tải.

- Personalized Recommendations with AI APIs
  - Tích hợp AI APIs để phân tích dữ liệu hành vi.
  - Đưa ra gợi ý phương pháp học phù hợp từng cá nhân, thay vì chung chung.
  - AI APIs có thể đề xuất thời điểm nghỉ ngơi hợp lý theo tần suất làm việc của cá nhân, giúp duy trì năng suất dài hạn.

## ✅ Checklist
- ✅ Code runs without errors
- ✅ All required features implemented (add/edit/delete/complete tasks)
- ✅ All ✍️ sections are filled
