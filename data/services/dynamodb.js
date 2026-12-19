// DynamoDB — Amazon DynamoDB. Schema: xem data/README.md
SAA.add("service", {
  "id": "dynamodb",
  "name": "DynamoDB",
  "fullName": "Amazon DynamoDB",
  "priority": 3,
  "summary": "NoSQL key-value/document, serverless, độ trễ mili giây một chữ số ở mọi quy mô.",
  "sections": [
    {
      "title": "Mô hình dữ liệu và index",
      "items": [
        {
          "label": "Primary key và item",
          "text": "Primary key: Partition key, hoặc Partition key + Sort key. Item tối đa <b>400 KB</b>."
        },
        {
          "type": "table",
          "label": "Index",
          "note": "Dùng để truy vấn theo thuộc tính không nằm trong primary key mà không phải quét cả bảng.",
          "columns": ["Loại", "Cấu trúc", "Dùng khi", "Phân biệt"],
          "rows": [
            ["LSI (Local)", "Cùng partition key với bảng, khác sort key.", "Cùng một nhóm dữ liệu nhưng cần sắp xếp/lọc kiểu khác.", "Phải tạo <b>cùng lúc với bảng</b>. Dùng chung capacity của bảng, đọc strongly consistent được."],
            ["GSI (Global)", "Partition key và sort key tùy chọn.", "Truy vấn theo thuộc tính hoàn toàn khác (ví dụ tìm theo email).", "Tạo <b>lúc nào cũng được</b>. Có capacity riêng, chỉ đọc eventually consistent."]
          ]
        },
        {"label": "TTL", "text": "tự xóa item hết hạn (session...)."}
      ]
    },
    {
      "title": "Capacity và kiểu đọc",
      "items": [
        {
          "type": "table",
          "label": "Capacity mode",
          "columns": ["Chế độ", "Cách hoạt động", "Dùng khi", "Phân biệt"],
          "rows": [
            ["On-Demand", "Trả theo số request thực tế, tự co giãn, không cần đặt trước.", "Tải khó đoán, tăng đột biến, ứng dụng mới.", "Ít vận hành nhất, nhưng thường đắt hơn nếu tải đều và sử dụng cao."],
            ["Provisioned", "Đặt trước số RCU/WCU mỗi giây, có thể bật auto scaling.", "Tải đều hoặc dự đoán được.", "Vượt mức đã đặt thì bị throttle. Auto scaling dựa trên CloudWatch alarm nên phản ứng chậm (vài phút): spike đột ngột vẫn bị throttle. Mua được reserved capacity để giảm giá."]
          ]
        },
        {
          "label": "RCU (đọc)",
          "text": "1 RCU = mỗi giây 1 lần đọc strongly consistent, hoặc 2 lần đọc eventually consistent, cho item tới <b>4 KB</b>. Ví dụ đọc 10 item 6 KB mỗi giây: 6 KB làm tròn thành 8 KB = 2 đơn vị, nên cần 20 RCU (strongly) hoặc 10 RCU (eventually)."
        },
        {
          "label": "WCU (ghi)",
          "text": "1 WCU = mỗi giây 1 lần ghi item tới <b>1 KB</b>. Ví dụ ghi 10 item 2,5 KB mỗi giây: làm tròn thành 3 KB, nên cần 30 WCU. Đọc/ghi kiểu transaction tốn gấp đôi."
        },
        {
          "type": "table",
          "label": "Kiểu đọc",
          "columns": ["Kiểu", "Cách hoạt động", "Dùng khi", "Phân biệt"],
          "rows": [
            ["Eventually consistent", "Có thể chưa thấy dữ liệu vừa ghi (thường trễ dưới 1 giây). Là mặc định.", "Chấp nhận dữ liệu cũ trong chốc lát: feed, danh sách sản phẩm.", "Rẻ bằng một nửa."],
            ["Strongly consistent", "Luôn trả về dữ liệu mới nhất đã ghi thành công.", "Phải đúng ngay: số dư, tồn kho.", "Tốn gấp đôi RCU, không dùng được trên GSI."]
          ]
        }
      ]
    },
    {
      "title": "Cache và hot partition",
      "items": [
        {
          "label": "DAX",
          "text": "cache in-memory cho DynamoDB, độ trễ đọc ở mức micro giây. API tương thích DynamoDB nên gần như không sửa code (ElastiCache cũng đặt trước DynamoDB được nhưng app phải tự viết logic cache). DAX cluster nằm trong một region, không replicate sang region khác."
        },
        {
          "label": "Hot partition / hot key",
          "text": "một partition key bị đọc quá nhiều dồn tải vào một partition; tăng RCU của cả bảng không giải quyết được. Đọc nóng → DAX cache item hay đọc, không cần refactor. Cách gốc rễ là chọn partition key phân tán đều."
        }
      ]
    },
    {
      "title": "Streams, Global Tables và tích hợp",
      "items": [
        {
          "label": "DynamoDB Streams",
          "text": "ghi lại thay đổi item, kích hoạt Lambda. Chỉ giữ thay đổi trong <b>24 giờ</b>."
        },
        {
          "label": "Global Tables",
          "list": [
            "Bảng multi-region, multi-active (đọc ghi ở mọi region).",
            "Replicate bất đồng bộ, độ trễ thường <b>dưới 1 giây</b>; xung đột xử lý theo last-writer-wins. (Hiện có thêm chế độ multi-Region strong consistency.)",
            "Nhân bản mọi thay đổi sang các replica, nên ghi nhầm ở một region thì dữ liệu hỏng cũng có ở mọi region."
          ]
        },
        {"label": "Export sang S3", "text": "Export sang S3 để phân tích bằng Athena."}
      ]
    },
    {
      "title": "Backup và bảo vệ dữ liệu",
      "items": [
        {
          "type": "table",
          "label": "PITR, On-demand backup và Deletion protection",
          "note": "Restore (từ backup hay PITR) luôn tạo ra <b>bảng mới</b>.",
          "columns": ["Tính năng", "Cách hoạt động", "Phân biệt"],
          "rows": [
            ["<b>PITR</b>", "Khôi phục tới bất kỳ thời điểm nào trong 35 ngày gần nhất (hiện nay: cấu hình được từ 1 đến 35 ngày).", "Khôi phục sau khi đã mất."],
            ["On-demand backup", "Tạo thủ công (hoặc qua AWS Backup), giữ đến khi xóa, không ảnh hưởng hiệu năng.", "Khôi phục sau khi đã mất."],
            ["Deletion protection", "Bật trên từng bảng để chặn mọi lệnh DeleteTable cho đến khi tắt thuộc tính này.", "Đây là biện pháp <b>phòng ngừa</b>; PITR và backup chỉ <b>khôi phục sau khi đã mất</b> (restore ra bảng mới). RDS/Aurora cũng có Deletion protection tương tự."]
          ]
        }
      ]
    }
  ],
  "tips": [
    {"q": "Session, giỏ hàng, game leaderboard, IoT, schema linh hoạt", "a": "<b>DynamoDB</b>."},
    {"q": "Bản ghi lớn hơn 400 KB (vd file 20 MB)", "a": "lưu ở <b>S3</b> hoặc EFS, DynamoDB chỉ giữ metadata + đường dẫn."},
    {"q": "Bảng đã có sẵn, cần truy vấn theo thuộc tính khác", "a": "thêm <b>GSI</b>."},
    {"q": "Tải thất thường, spike tăng <b>rất nhanh</b>, ban đêm không dùng, không muốn tính capacity", "a": "<b>On-Demand</b>. Loại Provisioned + auto scaling."},
    {"q": "Phải đọc được ngay dữ liệu vừa ghi", "a": "<b>strongly consistent read</b>."},
    {"q": "Cần đọc ở mức micro giây cho DynamoDB", "a": "<b>DAX</b>."},
    {"q": "<b>Hot partition/hot key</b> khi đọc: đã tăng RCU vẫn chậm, không muốn refactor", "a": "<b>DAX</b>. Loại Global Tables, Streams, ElastiCache."},
    {"q": "Câu <b>chọn 2</b> về lớp cache cho DynamoDB", "a": "<b>DAX + ElastiCache</b>. Loại RDS, Redshift, OpenSearch."},
    {"q": "Xử lý ngay khi có item mới được ghi", "a": "<b>DynamoDB Streams + Lambda</b>."},
    {"q": "App ở nhiều region, <b>mỗi region phải ghi tại chỗ</b>, đồng bộ toàn cầu dưới 1 giây", "a": "<b>DynamoDB Global Tables</b>. Loại Aurora Global Database, RDS cross-Region replica, Neptune + Lambda/SQS, DAX."},
    {"q": "Dữ liệu bị ghi/xóa nhầm, cần quay về đúng trước thời điểm lỗi", "a": "<b>PITR</b>. Loại on-demand backup, Streams, Global Tables."},
    {"q": "Ngăn xóa nhầm bảng production, ít vận hành nhất", "a": "<b>Deletion protection</b>. Loại PITR, export S3 thủ công, CloudTrail + EventBridge + Lambda."}
  ],
  "compare": [
    {"name": "RDS / Aurora", "diff": "SQL quan hệ, hỗ trợ join và transaction phức tạp."},
    {"name": "ElastiCache", "diff": "Cache in-memory đa dụng, không phải database chính."},
    {"name": "Aurora Global Database", "diff": "Aurora: chỉ 1 region ghi, các region khác chỉ đọc (lag dưới 1 giây). DynamoDB Global Tables: multi-active, ghi ở mọi region."}
  ]
});
