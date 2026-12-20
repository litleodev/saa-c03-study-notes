// Disaster Recovery — Chiến lược DR: RPO & RTO. Schema: xem data/README.md
SAA.add("service", {
  "id": "dr",
  "name": "Disaster Recovery",
  "fullName": "Chiến lược DR: RPO & RTO",
  "priority": 3,
  "summary": "Disaster Recovery (DR) là việc chuẩn bị để khôi phục hệ thống và dữ liệu sau một sự cố lớn. Hai chỉ số RPO và RTO đo mức mất mát chấp nhận được, và bốn chiến lược DR là bốn mức đánh đổi giữa chi phí và tốc độ khôi phục.",
  "sections": [
    {
      "title": "Disaster Recovery, RPO và RTO",
      "items": [
        {
          "label": "Disaster Recovery (DR)",
          "text": "Việc <b>chuẩn bị và thực hiện khôi phục hệ thống sau một sự cố lớn</b>, ví dụ mất cả một data center hay cả một Region, dữ liệu bị xóa hoặc bị mã hóa. DR khác với high availability: high availability giữ cho hệ thống chạy tiếp khi một thành phần hỏng, còn DR là đưa hệ thống trở lại sau khi môi trường chính không còn dùng được, thường bằng một môi trường ở Region khác."
        },
        {
          "label": "Mục tiêu khôi phục",
          "text": "Hai chỉ số do doanh nghiệp đặt ra, dùng để chọn chiến lược DR. Cả hai càng nhỏ thì giải pháp càng đắt.",
          "children": [
            {
              "label": "RPO (Recovery Point Objective)",
              "text": "<b>Lượng dữ liệu tối đa chấp nhận mất</b>, tính theo thời gian. RPO tính ngược về trước thời điểm sự cố: RPO 1 giờ nghĩa là sau khi khôi phục, được phép mất tối đa dữ liệu của 1 giờ cuối. RPO quyết định tần suất backup hoặc cách replicate (sao chép) dữ liệu."
            },
            {
              "label": "RTO (Recovery Time Objective)",
              "text": "<b>Thời gian tối đa chấp nhận hệ thống ngừng hoạt động</b>. RTO tính từ thời điểm sự cố trở về sau: RTO 4 giờ nghĩa là hệ thống phải chạy lại trong vòng 4 giờ. RTO quyết định bao nhiêu phần hạ tầng phải chạy sẵn."
            },
            {
              "type": "table",
              "label": "So sánh RPO và RTO",
              "columns": ["Tiêu chí", "RPO", "RTO"],
              "rows": [
                ["Đo cái gì", "Dữ liệu bị mất", "Thời gian ngừng hoạt động"],
                ["Tính từ", "Bản backup hoặc bản sao gần nhất tới lúc sự cố", "Lúc sự cố tới lúc hệ thống chạy lại"],
                ["Giảm bằng cách", "Backup thường xuyên hơn, replicate liên tục", "Để sẵn nhiều hạ tầng hơn ở môi trường DR"]
              ]
            }
          ]
        }
      ]
    },
    {
      "title": "Chiến lược DR",
      "items": [
        {
          "label": "Bốn chiến lược DR",
          "text": "Bốn cách chuẩn bị môi trường DR, xếp từ rẻ và chậm tới đắt và nhanh. Điểm khác nhau chính là <b>bao nhiêu phần của hệ thống đã chạy sẵn</b> ở môi trường DR trước khi có sự cố.",
          "children": [
            {
              "label": "Backup & Restore",
              "text": "Chỉ <b>lưu bản backup</b> dữ liệu (và cấu hình) ở nơi khác; không có hạ tầng nào chạy sẵn. Khi có sự cố mới dựng lại hạ tầng và restore dữ liệu từ backup. Đây là chiến lược rẻ nhất; RPO và RTO tính bằng giờ."
            },
            {
              "label": "Pilot Light",
              "text": "<b>Phần lõi</b> của hệ thống (database) luôn chạy và đồng bộ dữ liệu ở môi trường DR; phần còn lại (app server...) chỉ khởi động khi có sự cố. RPO và RTO cỡ hàng chục phút."
            },
            {
              "label": "Warm Standby",
              "text": "<b>Một bản thu nhỏ của toàn bộ hệ thống</b> luôn chạy ở môi trường DR và sẵn sàng nhận traffic. Khi có sự cố thì scale bản này lên kích thước đầy đủ. RTO cỡ phút."
            },
            {
              "label": "Multi-Site Active-Active",
              "text": "Hệ thống <b>chạy đầy đủ ở nhiều Region cùng lúc</b>, tất cả cùng phục vụ traffic. Khi một Region gặp sự cố, traffic chuyển sang các Region còn lại. Đây là chiến lược đắt nhất; RPO và RTO gần bằng 0."
            },
            {
              "type": "table",
              "label": "So sánh 4 chiến lược DR",
              "note": "Từ trên xuống dưới: chi phí tăng dần, RPO và RTO giảm dần.",
              "columns": ["Chiến lược", "Cách hoạt động", "RPO/RTO"],
              "rows": [
                ["Backup & Restore", "Chỉ có backup, dựng lại hạ tầng khi có sự cố. Rẻ nhất.", "Tính bằng giờ."],
                ["Pilot Light", "Phần lõi (database) luôn chạy và đồng bộ, phần còn lại khởi động khi có sự cố.", "Cỡ hàng chục phút."],
                ["Warm Standby", "Bản thu nhỏ của toàn hệ thống luôn chạy, scale lên khi có sự cố.", "RTO cỡ phút."],
                ["Multi-Site Active-Active", "Chạy đầy đủ ở nhiều region; đắt nhất.", "Gần bằng 0."]
              ]
            }
          ]
        },
        {
          "label": "Hạ tầng chạy sẵn và hạ tầng dựng khi có sự cố",
          "text": "Hai cách có hạ tầng ở môi trường DR, khác nhau ở RTO.",
          "list": [
            "<b>Dựng khi có sự cố</b>: hạ tầng được tạo bằng CloudFormation (dịch vụ dựng hạ tầng từ template) lúc sự cố xảy ra. Phải chờ provision (cấp phát tài nguyên) xong thì hệ thống mới chạy, nên RTO dài.",
            "<b>Chạy sẵn</b>: hạ tầng (ALB + Auto Scaling Group) đã tồn tại và chạy từ trước, chỉ cần chuyển traffic sang, nên downtime thấp nhất."
          ]
        }
      ]
    },
    {
      "title": "Công cụ DR",
      "items": [
        {
          "label": "AWS Backup",
          "text": "Dịch vụ <b>quản lý backup tập trung</b> cho nhiều dịch vụ AWS (EBS, RDS, DynamoDB, EFS...) từ một nơi, theo lịch và thời gian giữ do bạn đặt. Copy được bản backup sang <b>Region khác</b> hoặc <b>account khác</b>.",
          "children": [
            {
              "label": "Backup vault và recovery point",
              "text": "<b>Backup vault</b> là nơi chứa các bản backup trong AWS Backup. Mỗi bản backup trong vault gọi là một <b>recovery point</b>."
            },
            {
              "label": "AWS Backup Vault Lock",
              "text": "Tính năng <b>khóa backup vault kiểu WORM</b> (Write Once Read Many: ghi một lần, không sửa, không xóa), chống xóa hoặc rút ngắn thời gian giữ recovery point. Vault Lock chỉ áp dụng cho recovery point nằm trong vault của AWS Backup (do AWS Backup tạo hoặc copy vào); nó không bảo vệ snapshot tạo bằng script hay Data Lifecycle Manager."
            }
          ]
        },
        {
          "label": "AWS Elastic Disaster Recovery",
          "text": "Dịch vụ <b>replicate liên tục các server</b> (on-premises hoặc trên cloud) sang AWS. Khi có sự cố, dịch vụ khởi chạy các server đó thành EC2 từ dữ liệu đã replicate."
        },
        {
          "label": "Nhân bản dữ liệu sang Region khác",
          "text": "Các tính năng giữ một bản sao dữ liệu luôn cập nhật ở Region khác, để môi trường DR có sẵn dữ liệu.",
          "children": [
            {
              "label": "Aurora Global Database",
              "text": "Một database <a href=\"#aurora\">Aurora</a> trải nhiều Region: một Region chính nhận ghi, các Region phụ nhận bản sao để đọc và có thể được promote (nâng lên) thành Region chính khi có sự cố."
            },
            {
              "label": "DynamoDB Global Tables",
              "text": "Bảng <a href=\"#dynamodb\">DynamoDB</a> được replicate giữa nhiều Region, <b>Region nào cũng đọc và ghi được</b>."
            },
            {
              "label": "S3 CRR (Cross-Region Replication)",
              "text": "Tính năng của <a href=\"#s3\">S3</a> tự động sao chép object sang một bucket ở Region khác."
            }
          ]
        },
        {
          "label": "Route 53 failover",
          "text": "Routing policy của <a href=\"#route53\">Route 53</a> (dịch vụ DNS) dùng <b>health check</b> để theo dõi endpoint chính (primary); khi primary không còn khỏe, Route 53 trả về endpoint phụ (secondary), nhờ đó traffic chuyển sang môi trường DR."
        }
      ]
    }
  ],
  "tips": [
    {"q": "Chi phí thấp nhất, chấp nhận vài giờ", "a": "<b>Backup & Restore</b>."},
    {"q": "Database luôn đồng bộ, phần còn lại chỉ bật khi có sự cố", "a": "<b>Pilot Light</b>."},
    {"q": "RTO vài phút, có hệ thống chạy sẵn ở mức nhỏ", "a": "<b>Warm Standby</b>."},
    {"q": "RTO/RPO gần như bằng 0", "a": "<b>Multi-Site Active-Active</b>."},
    {
      "q": "Từ khóa “scaled-down version of a fully functional environment, always running”",
      "a": "<b>Warm Standby</b>; “minimal version / core elements” → <b>Pilot Light</b>; “active-active” → <b>Multi-Site</b>."
    },
    {
      "q": "Đề hỏi LEAST downtime",
      "a": "hạ tầng <b>chạy sẵn</b> (ALB + ASG). Loại dựng hạ tầng bằng CloudFormation khi có sự cố."
    },
    {"q": "Quản lý backup tập trung cho nhiều dịch vụ và account", "a": "<b>AWS Backup</b>."},
    {
      "q": "DR từ on-premises sang AWS",
      "a": "<b>Route 53 failover</b> (primary on-premises, secondary ALB trên AWS) + <b>Storage Gateway Volume Stored</b>."
    }
  ],
  "compare": []
});
