// AI/ML Services — Amazon Comprehend / Textract / Rekognition / Transcribe / Translate / Polly / Lex / Kendra / SageMaker AI. Schema: xem data/README.md
SAA.add("service", {
  "id": "ai-ml",
  "name": "AI/ML Services",
  "fullName": "Amazon Comprehend / Textract / Rekognition / Transcribe / Translate / Polly / Lex / Kendra / SageMaker AI",
  "priority": 2,
  "summary": "Nhóm dịch vụ AI có sẵn model, gọi qua API là dùng được mà không cần biết machine learning; mỗi dịch vụ xử lý một loại dữ liệu (text, tài liệu, ảnh/video, giọng nói). Đi kèm là SageMaker AI để tự xây model riêng và Bedrock để dùng foundation model cho generative AI.",
  "sections": [
    {
      "title": "Khái niệm nền",
      "items": [
        {
          "label": "Machine learning model",
          "text": "Một <b>chương trình học quy luật từ dữ liệu mẫu</b> thay vì được lập trình sẵn từng quy tắc, rồi dùng quy luật đó để đưa ra kết quả cho dữ liệu mới (ví dụ nhận ra khuôn mặt trong ảnh, đoán cảm xúc của một câu).",
          "children": [
            {
              "label": "Training",
              "text": "Giai đoạn <b>cho model học</b> từ một tập dữ liệu mẫu. Việc này cần dữ liệu đã chuẩn bị, tài nguyên tính toán và người có chuyên môn ML."
            },
            {
              "label": "Inference",
              "text": "Giai đoạn <b>dùng model đã train</b> để đưa ra kết quả cho dữ liệu mới, ví dụ gửi một bức ảnh và nhận về danh sách vật thể trong ảnh."
            }
          ]
        },
        {
          "label": "Dịch vụ AI có sẵn",
          "text": "Các dịch vụ mà <b>AWS đã train sẵn model</b> cho một việc cụ thể (Comprehend, Textract, Rekognition...), bạn chỉ gọi API và nhận kết quả.",
          "list": [
            "Fully managed (AWS vận hành toàn bộ), không có server hay model nào phải quản lý.",
            "Trả tiền theo lượng gọi API.",
            "Không cần chuẩn bị dữ liệu train, không cần biết ML."
          ],
          "children": [
            {
              "type": "table",
              "label": "Dịch vụ nào làm việc gì",
              "columns": ["Dịch vụ", "Đầu vào → đầu ra", "Thường dùng cho"],
              "rows": [
                ["Comprehend", "<b>Text</b> → sentiment, entity, key phrase, ngôn ngữ, topic, PII.", "Phân tích cảm xúc review, bài báo, ticket hỗ trợ; tìm chủ đề; phát hiện thông tin cá nhân."],
                ["Textract", "<b>Tài liệu</b> (PDF, ảnh scan) → text, form (key-value), bảng.", "Số hóa hóa đơn, hồ sơ, giấy tờ tùy thân, PDF scan."],
                ["Rekognition", "<b>Ảnh/video</b> → vật thể, khuôn mặt, người nổi tiếng, chữ trong ảnh, nội dung không phù hợp.", "Nhận diện khuôn mặt, kiểm duyệt ảnh do người dùng upload, phân tích video."],
                ["Transcribe", "<b>Giọng nói</b> → text.", "Phụ đề, ghi biên bản cuộc gọi, có thể tự che PII trong bản ghi."],
                ["Polly", "<b>Text</b> → giọng nói.", "Đọc bài viết thành audio, trợ lý giọng nói."],
                ["Translate", "<b>Text</b> → text ngôn ngữ khác.", "Dịch nội dung website, tài liệu, chat đa ngôn ngữ."],
                ["Lex", "Hội thoại (text/giọng nói) → chatbot hiểu ý định.", "Chatbot, voice bot cho call center (kết hợp Amazon Connect)."],
                ["Kendra", "Câu hỏi bằng ngôn ngữ tự nhiên → câu trả lời tìm trong tài liệu nội bộ.", "Tìm kiếm thông minh trên kho tài liệu doanh nghiệp (S3, SharePoint, wiki...)."],
                ["Personalize", "Lịch sử tương tác → gợi ý cá nhân hóa.", "Gợi ý sản phẩm, phim, bài viết."],
                ["SageMaker AI", "Dữ liệu của bạn → model <b>tự build/train</b> và deploy.", "Bài toán cần model riêng mà không dịch vụ AI có sẵn nào làm được."]
              ]
            }
          ]
        }
      ]
    },
    {
      "title": "Text và tài liệu",
      "items": [
        {
          "label": "Comprehend",
          "text": "Dịch vụ <b>NLP</b> (natural language processing, xử lý ngôn ngữ tự nhiên): nhận <b>text</b> và trả về những gì nó hiểu được từ nội dung.",
          "list": [
            "Kết quả gồm <b>sentiment</b> (cảm xúc tích cực, tiêu cực, trung tính), <b>entity</b> (tên người, tổ chức, địa điểm, ngày tháng...), <b>key phrase</b> (cụm từ chính), ngôn ngữ của văn bản, <b>topic</b> (chủ đề) và <b>PII</b> (personally identifiable information, thông tin định danh cá nhân).",
            "Gọi realtime cho từng đoạn text hoặc chạy <b>async job</b> (job chạy nền) trên cả thư mục file ở S3, kết quả ghi lại vào S3."
          ],
          "children": [
            {
              "label": "Custom Classification và Custom Entity Recognition",
              "text": "Hai tính năng cho phép <b>dạy Comprehend nhãn phân loại hoặc loại entity của riêng bạn</b> bằng dữ liệu mẫu, trong khi vẫn không phải tự quản lý model."
            },
            {
              "label": "Comprehend Medical",
              "text": "Phiên bản Comprehend <b>chuyên cho văn bản y tế</b>."
            }
          ]
        },
        {
          "label": "Textract",
          "text": "Dịch vụ <b>trích xuất nội dung từ tài liệu</b> (PDF, ảnh scan): trả về text, form dạng key-value và bảng.",
          "list": [
            "Khác OCR thông thường (optical character recognition, nhận dạng ký tự trong ảnh, chỉ trả về chuỗi chữ): Textract <b>giữ được cấu trúc</b> form và bảng.",
            "Có API riêng cho hóa đơn (<b>AnalyzeExpense</b>) và giấy tờ tùy thân (<b>AnalyzeID</b>)."
          ]
        },
        {
          "label": "Translate",
          "text": "Dịch vụ <b>dịch máy</b>: nhận text ở một ngôn ngữ và trả về text ở ngôn ngữ khác. Thường dùng để dịch nội dung website, tài liệu, chat đa ngôn ngữ."
        },
        {
          "label": "Kendra",
          "text": "Dịch vụ <b>tìm kiếm thông minh cho doanh nghiệp</b>: người dùng hỏi bằng ngôn ngữ tự nhiên, Kendra tìm câu trả lời trong kho tài liệu nội bộ (S3, SharePoint, wiki...) thay vì chỉ so khớp từ khóa."
        }
      ]
    },
    {
      "title": "Ảnh, video, giọng nói và hội thoại",
      "items": [
        {
          "label": "Rekognition",
          "text": "Dịch vụ <b>phân tích ảnh và video</b>: nhận diện vật thể, khuôn mặt, người nổi tiếng, chữ trong ảnh và nội dung không phù hợp. Thường dùng để nhận diện khuôn mặt, kiểm duyệt (content moderation) ảnh do người dùng upload, phân tích video."
        },
        {
          "label": "Transcribe",
          "text": "Dịch vụ <b>speech-to-text</b>: chuyển giọng nói trong file âm thanh hoặc luồng audio thành text. Thường dùng để làm phụ đề, ghi biên bản cuộc gọi; có thể tự che PII trong bản ghi (PII redaction)."
        },
        {
          "label": "Polly",
          "text": "Dịch vụ <b>text-to-speech</b>: chuyển text thành giọng nói tự nhiên. Thường dùng để đọc bài viết thành audio, làm trợ lý giọng nói."
        },
        {
          "label": "Lex",
          "text": "Dịch vụ <b>xây chatbot hội thoại</b> bằng text hoặc giọng nói: Lex hiểu <b>intent</b> (ý định của người dùng, ví dụ \"đặt phòng\") từ câu nói tự nhiên. Thường dùng làm chatbot, voice bot cho call center, kết hợp với Amazon Connect (dịch vụ tổng đài contact center trên cloud)."
        }
      ]
    },
    {
      "title": "Gợi ý và kiểm tra bởi con người",
      "items": [
        {
          "label": "Personalize",
          "text": "Dịch vụ <b>tạo gợi ý cá nhân hóa</b> (recommendation): dựa trên lịch sử tương tác của người dùng để gợi ý sản phẩm, phim, bài viết phù hợp với từng người."
        },
        {
          "label": "Augmented AI (A2I)",
          "text": "Dịch vụ <b>đưa con người vào kiểm tra kết quả của model</b>: những kết quả có độ tin cậy thấp (ví dụ từ Textract, Rekognition) được gửi cho người kiểm tra lại."
        }
      ]
    },
    {
      "title": "Model riêng và generative AI",
      "items": [
        {
          "label": "SageMaker AI",
          "text": "<b>Nền tảng đầy đủ để tự làm model riêng</b>: chuẩn bị dữ liệu, train, tune (tinh chỉnh), deploy model. Khác các dịch vụ AI có sẵn, ở đây bạn tự build, train và vận hành model của mình.",
          "list": [
            "SageMaker AI là tên mới của SageMaker từ 12/2024; \"SageMaker\" và \"SageMaker AI\" là cùng một dịch vụ.",
            "Dành cho bài toán cần model riêng mà không dịch vụ AI có sẵn nào làm được, thường do data scientist sử dụng."
          ]
        },
        {
          "label": "Generative AI",
          "text": "Loại AI <b>tạo ra nội dung mới</b> (văn bản, hình ảnh, code...) từ yêu cầu của người dùng, thay vì chỉ phân loại hay trích xuất thông tin từ dữ liệu có sẵn.",
          "children": [
            {
              "label": "Foundation model",
              "text": "Một <b>model rất lớn đã được train sẵn trên lượng dữ liệu khổng lồ</b>, dùng được cho nhiều việc khác nhau mà không phải train lại từ đầu. <b>LLM</b> (large language model, model ngôn ngữ lớn) là foundation model chuyên về văn bản."
            },
            {
              "label": "Bedrock",
              "text": "Dịch vụ <b>gọi các foundation model qua API</b>, serverless (không có hạ tầng nào phải quản lý). Thường dùng cho tóm tắt, sinh nội dung, chatbot dùng LLM."
            }
          ]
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
    },
    {
      "text": "Cách chọn dịch vụ AI: hỏi trước dữ liệu đầu vào là gì (text, tài liệu, ảnh/video, âm thanh) và cần ra kết quả gì; đề thường chỉ cần nhận ra hai điều này là chọn đúng tên dịch vụ."
    },
    {"q": "Từ khóa: sentiment, tone, entities, key phrases, topics, NLP", "a": "<b>Comprehend</b>."},
    {"q": "Từ khóa: extract text, scanned documents, forms, tables, OCR", "a": "<b>Textract</b>."},
    {"q": "Từ khóa: image, video, face, object detection, content moderation", "a": "<b>Rekognition</b>."},
    {"q": "Từ khóa: speech-to-text, transcript, call center audio", "a": "<b>Transcribe</b>."},
    {"q": "Từ khóa: text-to-speech, lifelike voice", "a": "<b>Polly</b>."},
    {"q": "Từ khóa: translate, localization, multilingual", "a": "<b>Translate</b>."},
    {"q": "Từ khóa: chatbot, conversational interface, intents", "a": "<b>Lex</b>."},
    {
      "q": "Từ khóa: intelligent search, enterprise documents, natural language questions",
      "a": "<b>Kendra</b>."
    },
    {"q": "Từ khóa: recommendations, personalized", "a": "<b>Personalize</b>."},
    {"q": "Từ khóa: custom model, train, data scientists", "a": "<b>SageMaker AI</b>."},
    {
      "q": "Đề nói tới generative AI, foundation model, tóm tắt, sinh nội dung, chatbot dùng LLM",
      "a": "<b>Bedrock</b>."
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
