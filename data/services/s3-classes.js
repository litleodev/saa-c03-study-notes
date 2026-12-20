// S3 Storage Classes & Lifecycle — Amazon S3 Storage Classes. Schema: xem data/README.md
SAA.add("service", {
  "id": "s3-classes",
  "name": "S3 Storage Classes & Lifecycle",
  "fullName": "Amazon S3 Storage Classes",
  "priority": 3,
  "summary": "Các storage class (lớp lưu trữ) của S3 lưu cùng một loại object nhưng khác nhau về giá lưu trữ, phí truy xuất và tốc độ lấy dữ liệu, để chi phí khớp với tần suất truy cập. Lifecycle tự động chuyển object sang lớp rẻ hơn hoặc xóa object theo tuổi của nó.",
  "sections": [
    {
      "title": "Storage class và các thông số",
      "items": [
        {
          "label": "Storage class",
          "text": "<b>Lớp lưu trữ</b> của một object trong <a href=\"#s3\">S3</a>, quyết định giá lưu trữ, phí truy xuất, tốc độ lấy dữ liệu và availability của object đó.",
          "list": [
            "Storage class đặt cho <b>từng object</b>, nên một bucket chứa được object thuộc nhiều lớp khác nhau.",
            "Quy luật chung: lớp càng “lạnh” (dành cho dữ liệu càng ít truy cập) thì phí lưu trữ càng rẻ, đổi lại phí truy xuất cao hơn, thời gian lưu tối thiểu dài hơn hoặc lấy dữ liệu chậm hơn."
          ]
        },
        {
          "label": "Thông số của storage class",
          "text": "Các chỉ số dùng để mô tả và so sánh các storage class.",
          "children": [
            {
              "label": "Durability",
              "text": "<b>Độ bền</b>: xác suất dữ liệu không bị mất. Mọi storage class đều có durability <b>11 số 9</b>."
            },
            {
              "label": "Availability",
              "text": "<b>Độ sẵn sàng</b>: tỷ lệ thời gian truy cập được dữ liệu.",
              "list": [
                "Standard: 99.99%.",
                "Standard-IA và Intelligent-Tiering: 99.9%.",
                "One Zone-IA: 99.5%."
              ]
            },
            {
              "label": "Minimum storage duration",
              "text": "<b>Thời gian lưu tối thiểu bị tính phí</b>: xóa object (hoặc chuyển lớp) sớm hơn vẫn bị tính đủ số ngày tối thiểu.",
              "list": [
                "Standard: không có.",
                "Standard-IA và One Zone-IA: 30 ngày.",
                "Glacier Instant Retrieval và Glacier Flexible Retrieval: 90 ngày.",
                "Glacier Deep Archive: 180 ngày."
              ]
            },
            {
              "label": "Phí truy xuất (retrieval fee)",
              "text": "<b>Phí tính theo GB mỗi lần đọc dữ liệu</b>, cộng thêm vào phí lưu trữ. Standard không có phí truy xuất; Intelligent-Tiering cũng không có; các lớp IA và Glacier thì có."
            }
          ]
        }
      ]
    },
    {
      "title": "Các storage class",
      "items": [
        {
          "label": "S3 Standard",
          "text": "Storage class <b>mặc định</b>, thiết kế cho dữ liệu <b>truy cập thường xuyên</b>. Không có phí truy xuất và không có thời gian lưu tối thiểu."
        },
        {
          "label": "S3 Intelligent-Tiering",
          "text": "Storage class <b>tự chuyển object giữa các tầng</b> (access tier) theo mức truy cập thực tế của từng object, để bạn không phải tự chọn lớp.",
          "list": [
            "Không có phí truy xuất; chỉ có một khoản <b>phí giám sát</b> nhỏ.",
            "Thiết kế cho dữ liệu có pattern truy cập (kiểu truy cập theo thời gian) <b>không biết trước</b> hoặc hay thay đổi."
          ]
        },
        {
          "label": "Infrequent Access (IA)",
          "text": "Nhóm storage class cho dữ liệu <b>ít truy cập nhưng khi cần phải lấy được ngay</b>: phí lưu trữ rẻ hơn Standard, đổi lại có phí truy xuất và thời gian lưu tối thiểu 30 ngày.",
          "children": [
            {
              "label": "S3 Standard-IA",
              "text": "Lớp IA lưu dữ liệu trên <b>nhiều AZ</b> như Standard. Dành cho dữ liệu ít truy cập nhưng cần lấy ngay; có phí truy xuất, tối thiểu 30 ngày."
            },
            {
              "label": "S3 One Zone-IA",
              "text": "Lớp IA giống Standard-IA nhưng chỉ lưu trong <b>1 AZ</b>, nên rẻ hơn. AZ đó hỏng thì <b>mất dữ liệu</b>, vì vậy chỉ phù hợp với dữ liệu có thể tạo lại."
            },
            {
              "type": "table",
              "label": "So sánh Standard-IA và One Zone-IA",
              "columns": ["Tiêu chí", "Standard-IA", "One Zone-IA"],
              "rows": [
                ["Số AZ lưu dữ liệu", "Nhiều AZ", "<b>1 AZ</b>"],
                ["Khi một AZ hỏng", "Dữ liệu vẫn còn", "<b>Mất dữ liệu</b> nếu đó là AZ chứa dữ liệu"],
                ["Availability", "99.9%", "99.5%"],
                ["Giá lưu trữ", "Rẻ hơn Standard", "Rẻ hơn Standard-IA"],
                ["Minimum storage duration", "30 ngày", "30 ngày"],
                ["Phù hợp với", "Dữ liệu ít truy cập, khó tạo lại", "Dữ liệu ít truy cập, tạo lại được"]
              ]
            }
          ]
        },
        {
          "label": "Glacier",
          "text": "Nhóm storage class cho <b>lưu trữ lâu dài (archive)</b>: phí lưu trữ rẻ nhất, đổi lại thời gian lưu tối thiểu dài và, trừ Glacier Instant Retrieval, phải chờ mới lấy được dữ liệu.",
          "children": [
            {
              "label": "Glacier Instant Retrieval",
              "text": "Lớp archive vẫn <b>lấy dữ liệu về trong mili giây</b>, dành cho dữ liệu lưu lâu dài và truy cập khoảng <b>mỗi quý một lần</b>.",
              "list": [
                "So với Standard-IA: phí lưu trữ rẻ hơn (~$0,004 so với ~$0,0125/GB-tháng) nhưng <b>phí truy xuất cao hơn</b> (~$0,03 so với ~$0,01/GB) và thời gian lưu tối thiểu là 90 ngày.",
                "Dữ liệu đọc thường xuyên hơn mức mỗi quý thì Standard-IA rẻ hơn."
              ]
            },
            {
              "label": "Glacier Flexible Retrieval",
              "text": "Lớp archive <b>không đọc trực tiếp được</b>: phải restore và chờ từ vài phút đến vài giờ, tùy theo tùy chọn truy xuất (retrieval option) được chọn.",
              "list": [
                "<b>Expedited</b>: 1–5 phút.",
                "<b>Standard</b>: 3–5 giờ.",
                "<b>Bulk</b>: 5–12 giờ."
              ]
            },
            {
              "label": "Glacier Deep Archive",
              "text": "Lớp archive <b>rẻ nhất</b> của S3, dành cho dữ liệu hầu như không bao giờ đọc lại. Cũng phải restore mới đọc được.",
              "list": [
                "<b>Standard</b>: trong 12 giờ.",
                "<b>Bulk</b>: trong 48 giờ."
              ]
            },
            {
              "label": "Restore",
              "text": "Thao tác <b>tạo một bản sao tạm thời</b> của object đang nằm ở Glacier Flexible Retrieval hoặc Glacier Deep Archive để đọc được nó. Object ở hai lớp này không đọc trực tiếp được; phải restore xong mới đọc.",
              "list": [
                "Athena (dịch vụ query dữ liệu trên S3 bằng SQL) <b>không query được</b> object ở hai lớp này khi chưa restore.",
                "Dữ liệu còn được query phải nằm ở lớp truy cập tức thì: Standard, Standard-IA, One Zone-IA, Glacier Instant Retrieval..."
              ]
            },
            {
              "type": "table",
              "label": "So sánh các lớp Glacier",
              "columns": ["Tiêu chí", "Glacier Instant Retrieval", "Glacier Flexible Retrieval", "Glacier Deep Archive"],
              "rows": [
                ["Thời gian lấy dữ liệu", "Mili giây", "Expedited 1–5 phút, Standard 3–5 giờ, Bulk 5–12 giờ", "Standard trong 12 giờ, Bulk trong 48 giờ"],
                ["Đọc trực tiếp", "<b>Được</b>", "<b>Không</b>, phải restore", "<b>Không</b>, phải restore"],
                ["Minimum storage duration", "90 ngày", "90 ngày", "180 ngày"],
                ["Thiết kế cho", "Lưu lâu dài, đọc khoảng mỗi quý, cần lấy ngay", "Lưu trữ lâu dài, chờ được vài phút đến vài giờ", "Lưu trữ rất lâu, hiếm khi đọc, chờ được 12–48 giờ; rẻ nhất"]
              ]
            }
          ]
        }
      ]
    },
    {
      "title": "Lifecycle",
      "items": [
        {
          "label": "Lifecycle rule",
          "text": "Quy tắc đặt trên bucket để S3 <b>tự động chuyển storage class hoặc xóa</b> object (và các version cũ) sau N ngày kể từ khi tạo.",
          "children": [
            {
              "label": "Transition",
              "text": "Hành động <b>chuyển object sang storage class khác</b> khi object đủ tuổi.",
              "list": [
                "Từ Standard sang Glacier/Deep Archive: được ngay sau <b>0–1 ngày</b> (0 ngày = chuyển ngay sau khi upload).",
                "Từ Standard sang Standard-IA/One Zone-IA: object phải đủ <b>30 ngày tuổi</b>.",
                "Chỉ chuyển được theo chiều xuống lớp lạnh hơn (xem bảng bên dưới)."
              ]
            },
            {
              "label": "Expiration",
              "text": "Hành động <b>xóa object theo thời hạn</b>: object (hoặc version cũ) đủ N ngày tuổi thì S3 tự xóa, không cần viết code."
            },
            {
              "label": "Filter",
              "text": "Phần xác định <b>rule áp dụng cho object nào</b>: toàn bucket, hoặc lọc theo <b>prefix</b> (ví dụ images/), <b>object tag</b> hoặc kích thước object. Các nhóm dữ liệu có vòng đời khác nhau trong cùng bucket dùng các rule riêng theo prefix."
            },
            {
              "type": "table",
              "label": "Transition hợp lệ",
              "note": "Chuyển theo kiểu thác nước, chỉ đi xuống lớp lạnh hơn: Standard → Standard-IA → Intelligent-Tiering → One Zone-IA → Glacier Instant → Glacier Flexible → Deep Archive. Đây là thứ tự nóng → lạnh; không phải lớp nào cũng chuyển được sang lớp ngay dưới nó (xem từng dòng của bảng).",
              "columns": ["Từ", "Chuyển được sang", "Không chuyển được sang"],
              "rows": [
                ["Standard", "Mọi lớp khác.", "—"],
                ["Standard-IA", "Intelligent-Tiering, One Zone-IA, các lớp Glacier.", "Standard."],
                ["Intelligent-Tiering", "One Zone-IA, các lớp Glacier.", "Standard, <b>Standard-IA</b>."],
                ["One Zone-IA", "Glacier Flexible, Deep Archive.", "Standard, <b>Standard-IA</b>, <b>Intelligent-Tiering</b>."],
                ["Glacier Flexible", "Deep Archive.", "Mọi lớp phía trên."]
              ]
            }
          ]
        },
        {
          "label": "S3 Storage Class Analysis",
          "text": "Công cụ <b>theo dõi pattern truy cập</b> của một bucket/prefix để gợi ý lúc nào nên chuyển object từ <b>Standard sang Standard-IA</b>.",
          "list": [
            "Không gợi ý One Zone-IA hay Glacier.",
            "Kết quả dùng để cấu hình Lifecycle rule."
          ]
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
    },
    {
      "q": "Tự động xóa object sau N ngày, ít vận hành nhất",
      "a": "lifecycle <b>expiration</b>. Loại viết Lambda chạy theo lịch để xóa."
    }
  ],
  "compare": []
});
