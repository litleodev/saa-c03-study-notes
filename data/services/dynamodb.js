// DynamoDB — Amazon DynamoDB. Schema: xem data/README.md
SAA.add("service", {
  "id": "dynamodb",
  "name": "DynamoDB",
  "fullName": "Amazon DynamoDB",
  "priority": 3,
  "summary": "Database NoSQL dạng key-value và document do AWS quản lý hoàn toàn, serverless (không có server nào để bạn quản lý). DynamoDB lưu và truy xuất dữ liệu theo khóa với độ trễ mili giây một chữ số ở mọi quy mô.",
  "sections": [
    {
      "title": "Mô hình dữ liệu",
      "items": [
        {
          "label": "NoSQL",
          "text": "Nhóm database <b>không dùng mô hình quan hệ</b> (bảng có schema cố định, nối với nhau bằng JOIN) như database SQL. Database NoSQL đánh đổi JOIN và truy vấn tùy ý để lấy khả năng mở rộng theo chiều ngang (thêm máy) và schema linh hoạt. DynamoDB thuộc hai kiểu NoSQL: key-value và document.",
          "children": [
            {
              "label": "Key-value",
              "text": "Kiểu database lưu mỗi bản ghi dưới dạng <b>một khóa (key) đi kèm một giá trị (value)</b>. Ứng dụng đưa khóa vào và nhận lại giá trị, nên tốc độ gần như không đổi dù bảng lớn tới đâu."
            },
            {
              "label": "Document",
              "text": "Kiểu database mà giá trị là một <b>tài liệu có cấu trúc lồng nhau</b> (giống JSON: có map, list). Mỗi bản ghi có thể mang những thuộc tính khác nhau, không cần khai báo schema trước."
            }
          ]
        },
        {
          "label": "Table, item và attribute",
          "text": "Ba đơn vị lưu trữ của DynamoDB: <b>table</b> (bảng) chứa nhiều <b>item</b> (một bản ghi, tương đương một dòng), mỗi item gồm nhiều <b>attribute</b> (thuộc tính, tương đương một cột).",
          "list": [
            "Bảng chỉ bắt buộc khai báo primary key. Các attribute còn lại không cần khai báo trước và mỗi item có thể có attribute khác nhau (schema linh hoạt).",
            "Một item tối đa <b>400 KB</b>.",
            "DynamoDB là dịch vụ cấp Region: không có server, không có cluster để quản lý."
          ]
        },
        {
          "label": "Primary key",
          "text": "Khóa <b>định danh duy nhất mỗi item</b> trong bảng, phải chọn khi tạo bảng. Primary key có hai dạng: chỉ gồm Partition key, hoặc gồm Partition key + Sort key.",
          "children": [
            {
              "label": "Partition key",
              "text": "Thuộc tính mà DynamoDB <b>đưa qua hàm hash để quyết định item nằm ở partition nào</b>. Nếu primary key chỉ có partition key thì giá trị của nó phải duy nhất trong bảng. Muốn đọc một item thì phải biết partition key của item đó."
            },
            {
              "label": "Sort key",
              "text": "Thuộc tính thứ hai (tùy chọn) của primary key, dùng để <b>sắp xếp các item có cùng partition key</b>. Khi có sort key, nhiều item được phép chung partition key, miễn là cặp (partition key, sort key) duy nhất. Nhờ sort key, một lần truy vấn lấy được cả một khoảng item, ví dụ mọi đơn hàng của một khách trong tháng 6."
            }
          ]
        },
        {
          "label": "Query và Scan",
          "text": "Hai cách đọc nhiều item trong một bảng.",
          "children": [
            {
              "label": "Query",
              "text": "Thao tác đọc các item <b>theo một giá trị partition key</b> (có thể lọc thêm theo sort key). Query chỉ đọc đúng phần dữ liệu cần nên nhanh và tốn ít capacity."
            },
            {
              "label": "Scan",
              "text": "Thao tác <b>đọc toàn bộ bảng</b> rồi mới lọc. Scan chậm và tốn capacity theo kích thước cả bảng."
            }
          ]
        },
        {
          "label": "Secondary index",
          "text": "Một <b>bản sắp xếp lại dữ liệu của bảng theo khóa khác</b>, do DynamoDB tự duy trì. Index cho phép truy vấn theo thuộc tính không nằm trong primary key mà không phải quét cả bảng.",
          "children": [
            {
              "label": "LSI (Local Secondary Index)",
              "text": "Index có <b>cùng partition key với bảng nhưng khác sort key</b>. LSI dùng cho trường hợp vẫn là cùng một nhóm dữ liệu nhưng cần sắp xếp hoặc lọc theo kiểu khác.",
              "list": [
                "Phải tạo <b>cùng lúc với bảng</b>, không thêm sau được.",
                "Dùng chung capacity của bảng.",
                "Đọc strongly consistent được."
              ]
            },
            {
              "label": "GSI (Global Secondary Index)",
              "text": "Index có <b>partition key và sort key tùy chọn</b>, khác hẳn primary key của bảng. GSI dùng cho trường hợp truy vấn theo một thuộc tính hoàn toàn khác, ví dụ tìm người dùng theo email.",
              "list": [
                "Tạo <b>lúc nào cũng được</b>, kể cả khi bảng đã có dữ liệu.",
                "Có capacity riêng, tách khỏi capacity của bảng.",
                "Chỉ đọc eventually consistent."
              ]
            },
            {
              "type": "table",
              "label": "So sánh LSI và GSI",
              "columns": ["Tiêu chí", "LSI (Local)", "GSI (Global)"],
              "rows": [
                ["Cấu trúc khóa", "Cùng partition key với bảng, khác sort key", "Partition key và sort key tùy chọn"],
                ["Thường dùng cho", "Cùng một nhóm dữ liệu nhưng cần sắp xếp/lọc kiểu khác", "Truy vấn theo thuộc tính hoàn toàn khác (ví dụ tìm theo email)"],
                ["Thời điểm tạo", "Phải tạo <b>cùng lúc với bảng</b>", "Tạo <b>lúc nào cũng được</b>"],
                ["Capacity", "Dùng chung capacity của bảng", "Có capacity riêng"],
                ["Kiểu đọc", "Eventually consistent hoặc strongly consistent", "Chỉ eventually consistent"]
              ]
            }
          ]
        },
        {
          "label": "TTL (Time to Live)",
          "text": "Tính năng <b>tự xóa item đã hết hạn</b>: bạn chọn một attribute chứa thời điểm hết hạn, DynamoDB tự xóa item khi qua thời điểm đó. TTL thường dùng cho dữ liệu chỉ có giá trị trong một thời gian, ví dụ session."
        }
      ]
    },
    {
      "title": "Capacity và kiểu đọc",
      "items": [
        {
          "label": "Capacity mode",
          "text": "Cách bạn <b>trả tiền và cấp năng lực đọc ghi</b> cho một bảng. Có hai chế độ: On-Demand và Provisioned.",
          "children": [
            {
              "label": "On-Demand",
              "text": "Chế độ <b>trả tiền theo số request thực tế</b>: bảng tự co giãn theo tải, không cần đặt trước capacity. On-Demand hợp với tải khó đoán, tăng đột biến, hoặc ứng dụng mới chưa biết tải. Đây là chế độ ít vận hành nhất, nhưng thường đắt hơn Provisioned nếu tải đều và mức sử dụng cao."
            },
            {
              "label": "Provisioned",
              "text": "Chế độ <b>đặt trước số RCU và WCU mỗi giây</b> cho bảng. Provisioned hợp với tải đều hoặc dự đoán được.",
              "list": [
                "Request vượt mức đã đặt thì bị <b>throttle</b> (DynamoDB từ chối request, ứng dụng phải thử lại).",
                "Có thể bật <b>auto scaling</b> để tự tăng giảm RCU/WCU. Auto scaling dựa trên CloudWatch alarm nên phản ứng chậm (vài phút): tải tăng vọt đột ngột (spike) vẫn bị throttle.",
                "Mua được <b>reserved capacity</b> (cam kết trước để được giảm giá)."
              ]
            },
            {
              "type": "table",
              "label": "So sánh On-Demand và Provisioned",
              "columns": ["Tiêu chí", "On-Demand", "Provisioned"],
              "rows": [
                ["Cách hoạt động", "Trả theo số request thực tế, tự co giãn, không cần đặt trước", "Đặt trước số RCU/WCU mỗi giây, có thể bật auto scaling"],
                ["Thiết kế cho", "Tải khó đoán, tăng đột biến, ứng dụng mới", "Tải đều hoặc dự đoán được"],
                ["Khi tải vượt mức", "Tự co giãn theo tải", "Bị throttle; auto scaling phản ứng chậm (vài phút) nên spike đột ngột vẫn bị throttle"],
                ["Chi phí", "Thường đắt hơn nếu tải đều và sử dụng cao", "Rẻ hơn khi tải đều; mua được reserved capacity để giảm giá"],
                ["Vận hành", "Ít vận hành nhất", "Phải tính và theo dõi capacity"]
              ]
            }
          ]
        },
        {
          "label": "Capacity unit",
          "text": "Đơn vị đo <b>năng lực đọc và ghi mỗi giây</b> của bảng ở chế độ Provisioned. Kích thước item được làm tròn lên theo bội số của đơn vị trước khi tính. Đọc hoặc ghi kiểu <b>transaction</b> (nhiều thao tác cùng thành công hoặc cùng thất bại) tốn gấp đôi.",
          "children": [
            {
              "label": "RCU (Read Capacity Unit)",
              "text": "Đơn vị năng lực đọc: <b>1 RCU</b> = mỗi giây 1 lần đọc strongly consistent, hoặc 2 lần đọc eventually consistent, cho item tới <b>4 KB</b>. Ví dụ đọc 10 item 6 KB mỗi giây: 6 KB làm tròn thành 8 KB = 2 đơn vị, nên cần 20 RCU (strongly) hoặc 10 RCU (eventually)."
            },
            {
              "label": "WCU (Write Capacity Unit)",
              "text": "Đơn vị năng lực ghi: <b>1 WCU</b> = mỗi giây 1 lần ghi item tới <b>1 KB</b>. Ví dụ ghi 10 item 2,5 KB mỗi giây: 2,5 KB làm tròn thành 3 KB, nên cần 30 WCU."
            }
          ]
        },
        {
          "label": "Read consistency",
          "text": "Mức độ <b>mới của dữ liệu mà một lần đọc trả về</b>. DynamoDB lưu mỗi item thành nhiều bản sao, và bản sao cần một khoảng thời gian ngắn để nhận dữ liệu vừa ghi, nên có hai kiểu đọc.",
          "children": [
            {
              "label": "Eventually consistent read",
              "text": "Kiểu đọc <b>có thể chưa thấy dữ liệu vừa ghi</b> (thường trễ dưới 1 giây). Đây là kiểu mặc định và rẻ bằng một nửa kiểu strongly consistent. Kiểu này hợp với dữ liệu chấp nhận cũ trong chốc lát như feed, danh sách sản phẩm."
            },
            {
              "label": "Strongly consistent read",
              "text": "Kiểu đọc <b>luôn trả về dữ liệu mới nhất đã ghi thành công</b>. Kiểu này tốn gấp đôi RCU và không dùng được trên GSI. Kiểu này hợp với dữ liệu phải đúng ngay như số dư, tồn kho."
            },
            {
              "type": "table",
              "label": "So sánh eventually consistent và strongly consistent",
              "columns": ["Tiêu chí", "Eventually consistent", "Strongly consistent"],
              "rows": [
                ["Dữ liệu trả về", "Có thể chưa thấy dữ liệu vừa ghi (thường trễ dưới 1 giây)", "Luôn là dữ liệu mới nhất đã ghi thành công"],
                ["Mặc định", "Có", "Không, phải yêu cầu trong request"],
                ["Chi phí RCU", "Bằng một nửa", "Gấp đôi"],
                ["Dùng trên index", "LSI và GSI", "Chỉ LSI, không dùng được trên GSI"],
                ["Thiết kế cho", "Chấp nhận dữ liệu cũ trong chốc lát: feed, danh sách sản phẩm", "Phải đúng ngay: số dư, tồn kho"]
              ]
            }
          ]
        }
      ]
    },
    {
      "title": "Partition và cache",
      "items": [
        {
          "label": "Partition",
          "text": "Một <b>phần lưu trữ vật lý</b> của bảng. DynamoDB tự chia dữ liệu của bảng ra nhiều partition dựa trên hash của partition key, và capacity của bảng cũng được chia cho các partition.",
          "children": [
            {
              "label": "Hot partition / hot key",
              "text": "Hiện tượng <b>một giá trị partition key bị đọc hoặc ghi quá nhiều</b>, khiến tải dồn vào một partition trong khi các partition khác nhàn rỗi.",
              "list": [
                "Tăng RCU của cả bảng không giải quyết được, vì tải vẫn dồn vào đúng một partition.",
                "Với tải đọc nóng, DAX cache các item hay đọc nên giảm tải cho partition đó mà không phải sửa mô hình dữ liệu.",
                "Cách xử lý gốc rễ là chọn partition key phân tán đều."
              ]
            }
          ]
        },
        {
          "label": "DAX (DynamoDB Accelerator)",
          "text": "<b>Cache in-memory (lưu trong RAM) dành riêng cho DynamoDB</b>, đứng trước bảng và trả kết quả đọc với độ trễ ở mức micro giây.",
          "list": [
            "API tương thích DynamoDB nên ứng dụng gần như không phải sửa code.",
            "ElastiCache (dịch vụ cache in-memory đa dụng) cũng đặt trước DynamoDB được, nhưng ứng dụng phải tự viết logic cache.",
            "DAX cluster nằm trong một Region, không replicate sang Region khác."
          ]
        }
      ]
    },
    {
      "title": "Streams, Global Tables và tích hợp",
      "items": [
        {
          "label": "DynamoDB Streams",
          "text": "Luồng <b>ghi lại theo thứ tự mọi thay đổi của item</b> trong bảng (thêm, sửa, xóa). Streams có thể kích hoạt Lambda để xử lý ngay mỗi thay đổi. Streams chỉ giữ thay đổi trong <b>24 giờ</b>."
        },
        {
          "label": "Global Tables",
          "text": "Một bảng DynamoDB <b>có bản sao (replica) ở nhiều Region</b> và là multi-active: Region nào cũng đọc và ghi được.",
          "list": [
            "Replicate bất đồng bộ, độ trễ thường <b>dưới 1 giây</b>; khi hai Region cùng ghi một item thì xung đột được xử lý theo last-writer-wins (lần ghi sau cùng thắng). (Hiện có thêm chế độ multi-Region strong consistency.)",
            "Global Tables nhân bản mọi thay đổi sang các replica, nên ghi nhầm ở một Region thì dữ liệu hỏng cũng có ở mọi Region."
          ]
        },
        {
          "label": "Export sang S3",
          "text": "Tính năng <b>xuất dữ liệu của bảng ra S3</b>. Dữ liệu sau khi xuất có thể phân tích bằng Athena (dịch vụ chạy SQL trực tiếp trên file ở S3)."
        }
      ]
    },
    {
      "title": "Backup và bảo vệ dữ liệu",
      "items": [
        {
          "label": "Backup và restore",
          "text": "DynamoDB có hai cách sao lưu: PITR và on-demand backup. Restore (từ backup hay PITR) luôn tạo ra <b>bảng mới</b>, không ghi đè bảng cũ.",
          "children": [
            {
              "label": "PITR (Point-in-Time Recovery)",
              "text": "Tính năng <b>sao lưu liên tục</b>, cho phép khôi phục bảng về bất kỳ thời điểm nào trong 35 ngày gần nhất (hiện nay: cấu hình được từ 1 đến 35 ngày)."
            },
            {
              "label": "On-demand backup",
              "text": "Bản <b>sao lưu toàn bộ bảng tại một thời điểm</b>, tạo thủ công hoặc qua AWS Backup (dịch vụ quản lý backup tập trung). Bản backup được giữ đến khi bạn xóa, và việc tạo backup không ảnh hưởng hiệu năng của bảng."
            }
          ]
        },
        {
          "label": "Deletion protection",
          "text": "Thuộc tính bật trên từng bảng để <b>chặn mọi lệnh DeleteTable</b> cho đến khi tắt thuộc tính này. Đây là biện pháp phòng ngừa, khác với PITR và backup chỉ khôi phục sau khi đã mất. RDS/Aurora cũng có Deletion protection tương tự."
        },
        {
          "type": "table",
          "label": "So sánh PITR, On-demand backup và Deletion protection",
          "note": "Restore (từ backup hay PITR) luôn tạo ra <b>bảng mới</b>.",
          "columns": ["Tính năng", "Cách hoạt động", "Vai trò"],
          "rows": [
            ["<b>PITR</b>", "Khôi phục tới bất kỳ thời điểm nào trong 35 ngày gần nhất (hiện nay: cấu hình được từ 1 đến 35 ngày).", "Khôi phục sau khi đã mất."],
            ["On-demand backup", "Tạo thủ công (hoặc qua AWS Backup), giữ đến khi xóa, không ảnh hưởng hiệu năng.", "Khôi phục sau khi đã mất."],
            ["Deletion protection", "Bật trên từng bảng để chặn mọi lệnh DeleteTable cho đến khi tắt thuộc tính này.", "<b>Phòng ngừa</b> việc xóa bảng; không khôi phục được dữ liệu đã mất."]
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
