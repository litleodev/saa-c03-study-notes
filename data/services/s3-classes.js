// S3 Storage Classes & Lifecycle — Amazon S3 Storage Classes. Schema: xem data/README.md
SAA.add("service", {
  "id": "s3-classes",
  "name": "S3 Storage Classes & Lifecycle",
  "fullName": "Amazon S3 Storage Classes",
  "priority": 3,
  "summary": "Chọn lớp lưu trữ phù hợp tần suất truy cập để tối ưu chi phí. Gần như chắc chắn có câu hỏi về phần này.",
  "sections": [
    {
      "title": "Các lớp lưu trữ",
      "items": [
        {"label": "S3 Standard", "text": "truy cập thường xuyên."},
        {
          "label": "S3 Intelligent-Tiering",
          "text": "tự chuyển tầng theo mức truy cập, không phí truy xuất; chỉ có phí giám sát nhỏ. Dùng khi <b>không biết trước</b> pattern truy cập."
        },
        {
          "label": "S3 Standard-IA",
          "text": "ít truy cập nhưng cần lấy ngay; có phí truy xuất, tối thiểu 30 ngày."
        },
        {
          "label": "S3 One Zone-IA",
          "text": "như Standard-IA nhưng chỉ 1 AZ, rẻ hơn; AZ đó hỏng thì <b>mất dữ liệu</b>, nên chỉ dùng cho dữ liệu có thể tạo lại."
        },
        {
          "label": "Glacier Instant Retrieval",
          "list": [
            "Lưu trữ lâu dài, truy cập khoảng mỗi quý, lấy về trong mili giây.",
            "So với Standard-IA: phí lưu trữ rẻ hơn (~$0,004 so với ~$0,0125/GB-tháng) nhưng <b>phí truy xuất cao hơn</b> (~$0,03 so với ~$0,01/GB) và tối thiểu 90 ngày.",
            "Dữ liệu đọc thường xuyên hơn mức mỗi quý thì Standard-IA rẻ hơn."
          ]
        },
        {
          "label": "Glacier Flexible Retrieval",
          "text": "Expedited (1–5 phút), Standard (3–5 giờ), Bulk (5–12 giờ)."
        },
        {
          "label": "Glacier Deep Archive",
          "text": "rẻ nhất; Standard trong 12 giờ, Bulk trong 48 giờ."
        }
      ]
    },
    {
      "title": "Thông số chung và truy xuất từ Glacier",
      "items": [
        {
          "label": "Minimum storage duration",
          "text": "Xóa sớm vẫn bị tính đủ số ngày tối thiểu.",
          "list": [
            "Standard không có, cũng không có phí truy xuất",
            "Standard-IA và One Zone-IA 30 ngày",
            "Glacier Instant và Flexible 90 ngày",
            "Deep Archive 180 ngày"
          ]
        },
        {
          "label": "Availability",
          "text": "Durability đều 11 số 9.",
          "list": [
            "Standard 99.99%",
            "Standard-IA và Intelligent-Tiering 99.9%",
            "One Zone-IA 99.5%"
          ]
        },
        {
          "label": "Glacier Flexible Retrieval và Deep Archive không đọc trực tiếp được",
          "text": "phải <b>restore</b> object (tạo bản sao tạm) rồi mới đọc. Vì vậy Athena không query được object ở hai lớp này khi chưa restore; dữ liệu còn được query phải ở lớp truy cập tức thì (Standard, Standard-IA, One Zone-IA, Glacier Instant Retrieval...)."
        }
      ]
    },
    {
      "title": "Lifecycle",
      "items": [
        {
          "label": "Lifecycle rules",
          "list": [
            "Tự chuyển lớp lưu trữ hoặc xóa object/version cũ sau N ngày.",
            "<b>Lifecycle transition</b>: từ Standard sang Glacier/Deep Archive được ngay sau 0–1 ngày (0 ngày = chuyển ngay sau khi upload); sang Standard-IA/One Zone-IA thì object phải đủ 30 ngày tuổi.",
            "Xóa object theo thời hạn → lifecycle <b>expiration</b>, không cần viết Lambda."
          ]
        },
        {
          "label": "Lifecycle filter",
          "text": "mỗi rule áp dụng cho toàn bucket hoặc lọc theo <b>prefix</b> (ví dụ images/), <b>object tag</b> hoặc kích thước object. Mỗi nhóm dữ liệu có vòng đời khác nhau thì tạo rule riêng theo prefix."
        },
        {
          "type": "table",
          "label": "Lifecycle transition hợp lệ",
          "note": "Chuyển theo kiểu thác nước, chỉ đi xuống lớp lạnh hơn: Standard → Standard-IA → Intelligent-Tiering → One Zone-IA → Glacier Instant → Glacier Flexible → Deep Archive.",
          "columns": ["Từ", "Chuyển được sang", "Không chuyển được sang"],
          "rows": [
            ["Standard", "Mọi lớp khác.", "—"],
            ["Standard-IA", "Intelligent-Tiering, One Zone-IA, các lớp Glacier.", "Standard."],
            ["Intelligent-Tiering", "One Zone-IA, các lớp Glacier.", "Standard, <b>Standard-IA</b>."],
            ["One Zone-IA", "Glacier Flexible, Deep Archive.", "Standard, <b>Standard-IA</b>, <b>Intelligent-Tiering</b>."],
            ["Glacier Flexible", "Deep Archive.", "Mọi lớp phía trên."]
          ]
        },
        {
          "label": "S3 Storage Class Analysis",
          "text": "theo dõi pattern truy cập để gợi ý lúc chuyển từ <b>Standard sang Standard-IA</b> (không gợi ý One Zone-IA hay Glacier). Dùng kết quả để cấu hình Lifecycle rule."
        }
      ]
    }
  ],
  "tips": [
    {"q": "Pattern truy cập không đoán trước được", "a": "<b>Intelligent-Tiering</b>."},
    {
      "q": "Hàng trăm bucket, lifecycle khó cấu hình đúng, IT ít can thiệp nhất",
      "a": "<b>Intelligent-Tiering</b>."
    },
    {"q": "Dữ liệu chỉ giữ vài giờ đến vài ngày, đọc nhiều", "a": "<b>S3 Standard</b>."},
    {
      "q": "Dữ liệu critical, khó tạo lại, ít truy cập nhưng cần lấy ngay",
      "a": "<b>Standard-IA</b>. Loại One Zone-IA, Glacier Flexible."
    },
    {"q": "Dữ liệu tạo lại được (thumbnail...), ít truy cập", "a": "<b>One Zone-IA</b>."},
    {
      "q": "Lưu trữ lâu, khoảng mỗi quý đọc một lần nhưng cần lấy ngay trong mili giây",
      "a": "<b>Glacier Instant Retrieval</b>."
    },
    {
      "q": "Lưu 7–10 năm cho tuân thủ, hiếm khi đọc, chờ 12 giờ được",
      "a": "<b>Glacier Deep Archive</b>."
    },
    {
      "q": "Data lake: raw zone chỉ giữ cho compliance, không ai query",
      "a": "lifecycle sang <b>Deep Archive sau 1 ngày</b>. Zone còn query bằng Athena → giữ ở lớp truy cập tức thì."
    },
    {
      "q": "Cần lấy ngay, sau 30 ngày vẫn thỉnh thoảng đọc, giữ N năm rồi xóa",
      "a": "lifecycle sang <b>Standard-IA</b> + <b>expiration</b> sau N năm. Loại Glacier Instant Retrieval, chuyển sang Deep Archive."
    },
    {
      "q": "Log đọc nhiều trong 30 ngày, sau đó hiếm",
      "a": "lifecycle <b>Standard → Standard-IA → Glacier</b>."
    },
    {
      "q": "Cùng bucket: images/ ít đọc sau 45 ngày, thumbnails/ vẫn hay đọc, sau 180 ngày lưu trữ hết, phải chịu lỗi AZ",
      "a": "rule <b>prefix images/ → Standard-IA</b> sau 45 ngày + rule <b>toàn bucket → Glacier</b> sau 180 ngày. Loại One Zone-IA."
    },
    {
      "q": "Hỏi transition nào không hợp lệ",
      "a": "tìm chiều <b>đi ngược thác nước</b> (từ lớp lạnh lên lớp nóng hơn)."
    }
  ],
  "compare": []
});
