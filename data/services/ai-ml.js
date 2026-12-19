// AI/ML Services — Amazon Comprehend / Textract / Rekognition / Transcribe / Translate / Polly / Lex / Kendra / SageMaker AI. Schema: xem data/README.md
SAA.add("service", {
  "id": "ai-ml",
  "name": "AI/ML Services",
  "fullName": "Amazon Comprehend / Textract / Rekognition / Transcribe / Translate / Polly / Lex / Kendra / SageMaker AI",
  "priority": 2,
  "summary": "Các dịch vụ AI có sẵn model, gọi qua API là dùng được, không cần biết ML. Đề thường chỉ cần nhận ra loại dữ liệu đầu vào (text, ảnh, giọng nói) và việc cần làm để chọn đúng tên.",
  "sections": [
    {
      "title": "Chọn dịch vụ AI",
      "items": [
        {
          "type": "table",
          "label": "Chọn dịch vụ theo việc cần làm",
          "note": "Hỏi trước: dữ liệu đầu vào là gì (text, tài liệu, ảnh/video, âm thanh), cần ra kết quả gì?",
          "columns": ["Dịch vụ", "Đầu vào → đầu ra", "Dùng khi", "Từ khóa trong đề"],
          "rows": [
            ["Comprehend", "<b>Text</b> → sentiment, entity, key phrase, ngôn ngữ, topic, PII.", "Phân tích cảm xúc review, bài báo, ticket hỗ trợ; tìm chủ đề; phát hiện thông tin cá nhân.", "sentiment, tone, entities, key phrases, topics, NLP"],
            ["Textract", "<b>Tài liệu</b> (PDF, ảnh scan) → text, form (key-value), bảng.", "Số hóa hóa đơn, hồ sơ, giấy tờ tùy thân, PDF scan.", "extract text, scanned documents, forms, tables, OCR"],
            ["Rekognition", "<b>Ảnh/video</b> → vật thể, khuôn mặt, người nổi tiếng, chữ trong ảnh, nội dung không phù hợp.", "Nhận diện khuôn mặt, kiểm duyệt ảnh do người dùng upload, phân tích video.", "image, video, face, object detection, content moderation"],
            ["Transcribe", "<b>Giọng nói</b> → text.", "Phụ đề, ghi biên bản cuộc gọi, có thể tự che PII trong bản ghi.", "speech-to-text, transcript, call center audio"],
            ["Polly", "<b>Text</b> → giọng nói.", "Đọc bài viết thành audio, trợ lý giọng nói.", "text-to-speech, lifelike voice"],
            ["Translate", "<b>Text</b> → text ngôn ngữ khác.", "Dịch nội dung website, tài liệu, chat đa ngôn ngữ.", "translate, localization, multilingual"],
            ["Lex", "Hội thoại (text/giọng nói) → chatbot hiểu ý định.", "Chatbot, voice bot cho call center (kết hợp Amazon Connect).", "chatbot, conversational interface, intents"],
            ["Kendra", "Câu hỏi bằng ngôn ngữ tự nhiên → câu trả lời tìm trong tài liệu nội bộ.", "Tìm kiếm thông minh trên kho tài liệu doanh nghiệp (S3, SharePoint, wiki...).", "intelligent search, enterprise documents, natural language questions"],
            ["Personalize", "Lịch sử tương tác → gợi ý cá nhân hóa.", "Gợi ý sản phẩm, phim, bài viết.", "recommendations, personalized"],
            ["SageMaker AI", "Dữ liệu của bạn → model <b>tự build/train</b> và deploy.", "Không có dịch vụ AI sẵn nào làm được, cần model riêng.", "custom model, train, data scientists"]
          ]
        },
        {
          "label": "Dịch vụ AI có sẵn",
          "text": "(Comprehend, Textract, Rekognition...) là fully managed, trả tiền theo lượng gọi API, không cần chuẩn bị dữ liệu train."
        }
      ]
    },
    {
      "title": "Chi tiết dịch vụ có sẵn",
      "items": [
        {
          "label": "Comprehend",
          "list": [
            "Gọi realtime cho từng đoạn text hoặc chạy <b>async job</b> trên cả thư mục file ở S3, kết quả ghi lại vào S3.",
            "<b>Custom Classification / Custom Entity Recognition</b> khi cần nhãn riêng mà vẫn không phải tự quản lý model.",
            "<b>Comprehend Medical</b> chuyên cho văn bản y tế."
          ]
        },
        {
          "label": "Textract",
          "text": "khác OCR thông thường: giữ được cấu trúc form và bảng. Có API riêng cho hóa đơn (AnalyzeExpense) và giấy tờ tùy thân (AnalyzeID)."
        },
        {
          "label": "Augmented AI (A2I)",
          "text": "gửi kết quả có độ tin cậy thấp (ví dụ từ Textract, Rekognition) cho người kiểm tra lại."
        }
      ]
    },
    {
      "title": "Model riêng và generative AI",
      "items": [
        {
          "label": "SageMaker AI",
          "text": "<b>SageMaker AI</b> (tên mới của SageMaker từ 12/2024): nền tảng đầy đủ để chuẩn bị dữ liệu, train, tune, deploy model. Đề viết \"SageMaker\" là cùng một dịch vụ."
        },
        {
          "label": "Bedrock",
          "text": "gọi các foundation model (LLM) qua API, serverless. Dùng khi đề nói tới generative AI, tóm tắt, sinh nội dung, chatbot dùng LLM."
        }
      ]
    }
  ],
  "tips": [
    {
      "q": "Đề hỏi <b>least operational overhead</b> mà có dịch vụ AI sẵn làm được",
      "a": "chọn <b>dịch vụ đó</b>, không chọn SageMaker."
    },
    {
      "q": "Phân tích sentiment/tone, chủ đề của text, ít vận hành nhất",
      "a": "<b>Comprehend</b>."
    },
    {"q": "Trích xuất text, form, bảng từ PDF hoặc tài liệu scan", "a": "<b>Textract</b>."},
    {
      "q": "Tài liệu scan cần phân tích cảm xúc",
      "a": "<b>Textract → Comprehend</b>, kết quả lưu S3."
    },
    {
      "q": "Kiểm duyệt ảnh/video người dùng upload, nhận diện khuôn mặt",
      "a": "<b>Rekognition</b>."
    },
    {
      "q": "Ghi âm cuộc gọi cần chuyển thành text rồi phân tích",
      "a": "<b>Transcribe + Comprehend</b>."
    },
    {
      "q": "File ghi âm cuộc gọi cần phân tích bằng ad-hoc SQL",
      "a": "<b>Transcribe (text vào S3) + Athena</b>. Loại QuickSight, Kinesis Data Streams."
    },
    {
      "q": "Tìm PII trong text",
      "a": "<b>Comprehend</b>; trong file âm thanh → <b>Transcribe</b> (PII redaction)."
    },
    {"q": "Nhân viên hỏi bằng ngôn ngữ tự nhiên trên kho tài liệu nội bộ", "a": "<b>Kendra</b>."},
    {
      "q": "Đề nói “custom model”, “data scientists”, “train” và không có dịch vụ sẵn phù hợp",
      "a": "<b>SageMaker AI</b>."
    }
  ],
  "compare": [
    {
      "name": "Rekognition vs Comprehend",
      "diff": "Rekognition xử lý <b>ảnh/video</b>, không phân tích được cảm xúc của văn bản. Thấy đáp án dùng Rekognition để phân tích tone của text là sai."
    },
    {
      "name": "Textract vs Comprehend",
      "diff": "Textract <b>lấy text ra</b> khỏi tài liệu; Comprehend <b>hiểu nội dung</b> text. Hay đi cùng nhau thành pipeline."
    },
    {
      "name": "SageMaker AI vs dịch vụ AI sẵn",
      "diff": "SageMaker tự train và vận hành model, operational overhead cao. Chỉ chọn khi dịch vụ sẵn không đáp ứng được."
    },
    {
      "name": "Athena / QuickSight",
      "diff": "Query và vẽ dashboard, không tự phân tích sentiment. Có thể dùng sau Comprehend để xem kết quả lưu trên S3."
    }
  ]
});
