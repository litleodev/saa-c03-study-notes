// Neptune, DocumentDB, Keyspaces... — Amazon Neptune / DocumentDB / Keyspaces / Timestream / MemoryDB. Schema: xem data/README.md
SAA.add("service", {
  "id": "purpose-built-db",
  "name": "Neptune, DocumentDB, Keyspaces...",
  "fullName": "Amazon Neptune / DocumentDB / Keyspaces / Timestream / MemoryDB",
  "priority": 2,
  "summary": "Nhóm database được quản lý của AWS, mỗi dịch vụ chuyên cho một mô hình dữ liệu: đồ thị (Neptune), document (DocumentDB), wide-column (Keyspaces), chuỗi thời gian (Timestream) và in-memory lưu bền (MemoryDB). Mỗi dịch vụ giải quyết một kiểu truy vấn mà database quan hệ làm kém hoặc làm rất tốn công.",
  "sections": [
    {
      "title": "Database chuyên dụng",
      "items": [
        {
          "label": "Purpose-built database",
          "text": "Database <b>được thiết kế cho một mô hình dữ liệu và một kiểu truy vấn cụ thể</b>, thay vì một database quan hệ đa dụng cho mọi việc. Các dịch vụ dưới đây đều do AWS quản lý (AWS lo server, patch, backup), và phần lớn tương thích với một database mã nguồn mở phổ biến, nên ứng dụng đang dùng database đó chuyển lên AWS mà sửa code rất ít."
        },
        {
          "label": "Neptune",
          "text": "Dịch vụ <b>graph database</b> (database đồ thị) được quản lý. Neptune thường dùng cho mạng xã hội, gợi ý kết bạn, phát hiện gian lận, knowledge graph (đồ thị tri thức).",
          "children": [
            {
              "label": "Graph database",
              "text": "Kiểu database lưu dữ liệu dưới dạng <b>các điểm (node) và mối quan hệ (edge) giữa chúng</b>, ví dụ người A là bạn của người B. Truy vấn đi qua nhiều tầng quan hệ (bạn của bạn bè) gọi là duyệt đồ thị, và graph database làm việc này trực tiếp. Database SQL phải JOIN nhiều lần cho cùng câu hỏi đó. Truy vấn nhiều tầng quan hệ vẫn là duyệt đồ thị kể cả khi có đếm hoặc thống kê; nó không phải bài toán OLAP (phân tích tổng hợp trên dữ liệu lớn)."
            },
            {
              "label": "Gremlin, SPARQL và openCypher",
              "text": "Ba <b>ngôn ngữ truy vấn đồ thị</b> mà Neptune hỗ trợ."
            }
          ]
        },
        {
          "label": "DocumentDB",
          "text": "Dịch vụ <b>document database</b> được quản lý, <b>tương thích API của MongoDB</b>. DocumentDB thường dùng để chuyển ứng dụng MongoDB lên AWS, và cho dữ liệu như catalog, hồ sơ người dùng.",
          "children": [
            {
              "label": "Document database",
              "text": "Kiểu database lưu mỗi bản ghi thành một <b>document JSON</b>: cấu trúc lồng nhau, mỗi document có thể có các trường khác nhau, không cần schema cố định."
            },
            {
              "label": "MongoDB",
              "text": "Một document database mã nguồn mở rất phổ biến. Ứng dụng viết cho MongoDB dùng được với DocumentDB vì hai bên cùng API."
            }
          ]
        },
        {
          "label": "Keyspaces",
          "text": "Dịch vụ <b>wide-column database</b> được quản lý, <b>tương thích Apache Cassandra</b> và serverless. Keyspaces thường dùng để chuyển ứng dụng Cassandra lên AWS mà không phải quản lý cluster.",
          "children": [
            {
              "label": "Wide-column database",
              "text": "Kiểu database NoSQL tổ chức dữ liệu theo <b>dòng và cột, nhưng mỗi dòng có thể có tập cột khác nhau</b>. Kiểu này được thiết kế cho lượng ghi rất lớn, phân tán trên nhiều máy."
            },
            {
              "label": "Apache Cassandra và CQL",
              "text": "Cassandra là một wide-column database mã nguồn mở. <b>CQL</b> (Cassandra Query Language) là ngôn ngữ truy vấn của Cassandra, cú pháp gần giống SQL; Keyspaces dùng chính CQL."
            }
          ]
        },
        {
          "label": "Timestream",
          "text": "Dịch vụ <b>time series database</b> được quản lý. Timestream thường dùng cho dữ liệu cảm biến IoT và metric vận hành.",
          "list": [
            "Hiện nay: bản Timestream for LiveAnalytics không nhận khách mới từ 20/06/2025, AWS hướng sang Timestream for InfluxDB."
          ],
          "children": [
            {
              "label": "Time series",
              "text": "Dữ liệu <b>chuỗi thời gian</b>: các giá trị gắn với mốc thời gian và được ghi nối tiếp theo thời gian, ví dụ nhiệt độ của một cảm biến đo mỗi giây."
            }
          ]
        },
        {
          "label": "MemoryDB",
          "text": "Dịch vụ <b>in-memory database tương thích Redis/Valkey và lưu bền (durable)</b> trên nhiều AZ. Vì không mất dữ liệu đã ghi, MemoryDB dùng được làm database chính chứ không chỉ làm cache.",
          "children": [
            {
              "label": "In-memory database",
              "text": "Kiểu database <b>giữ dữ liệu trong RAM</b> thay vì trên đĩa, nên đọc ghi rất nhanh. Nếu dữ liệu chỉ nằm trong RAM thì có thể mất khi node hỏng, đó là lý do in-memory thường chỉ được dùng làm cache."
            },
            {
              "label": "Redis và Valkey",
              "text": "Redis là kho dữ liệu in-memory mã nguồn mở phổ biến; Valkey là bản mã nguồn mở tách ra (fork) từ Redis. MemoryDB dùng cùng API với hai phần mềm này."
            }
          ]
        },
        {
          "label": "QLDB",
          "text": "Dịch vụ <b>ledger database</b> (sổ cái: lịch sử thay đổi không sửa được). QLDB đã ngừng hoạt động từ 07/2025; tài liệu ôn cũ có thể vẫn nhắc tới."
        }
      ]
    },
    {
      "title": "So sánh các database",
      "items": [
        {
          "type": "table",
          "label": "So sánh các database chuyên dụng",
          "columns": ["Dịch vụ", "Kiểu dữ liệu", "Thường dùng cho", "Từ khóa liên quan"],
          "rows": [
            ["Neptune", "<b>Đồ thị</b>: các điểm và mối quan hệ giữa chúng.", "Mạng xã hội, gợi ý kết bạn, phát hiện gian lận, knowledge graph; truy vấn đi qua nhiều tầng quan hệ.", "graph, relationships, Gremlin, SPARQL, openCypher"],
            ["DocumentDB", "<b>Document JSON</b>, tương thích API của MongoDB.", "Chuyển ứng dụng MongoDB lên AWS; catalog, hồ sơ người dùng.", "MongoDB"],
            ["Keyspaces", "<b>Wide-column</b>, tương thích Apache Cassandra, serverless.", "Chuyển ứng dụng Cassandra lên AWS mà không quản lý cluster.", "Cassandra, CQL"],
            ["Timestream", "<b>Chuỗi thời gian</b>: giá trị gắn với mốc thời gian.", "Dữ liệu cảm biến IoT, metric vận hành.", "time series"],
            ["MemoryDB", "In-memory tương thích Redis/Valkey, <b>lưu bền</b> trên nhiều AZ.", "Dùng Redis làm database chính, không chỉ làm cache.", "Redis-compatible, durable"]
          ]
        },
        {
          "type": "table",
          "label": "So sánh các loại database trên AWS",
          "note": "Bảng tổng hợp cả những database ở các mục khác.",
          "columns": ["Thiết kế cho", "Dịch vụ"],
          "rows": [
            ["SQL, transaction, join", "RDS / Aurora"],
            ["Key-value, scale rất lớn, serverless", "DynamoDB"],
            ["Cache, độ trễ dưới mili giây", "ElastiCache (riêng DynamoDB thì DAX)"],
            ["Phân tích, báo cáo trên dữ liệu lớn (OLAP)", "Redshift"],
            ["Truy vấn SQL trực tiếp trên file ở S3", "Athena"],
            ["Tìm kiếm full-text, phân tích log", "OpenSearch"]
          ]
        }
      ]
    }
  ],
  "tips": [
    {"q": "Tìm bạn của bạn bè, gợi ý dựa trên quan hệ", "a": "<b>Neptune</b>."},
    {"q": "Truy vấn đi qua nhiều tầng quan hệ (vd số like trên video do <b>bạn bè của user A</b> đăng)", "a": "<b>Neptune</b>, kể cả khi đề có chữ “đếm/thống kê”. Loại Redshift, Aurora, OpenSearch."},
    {"q": "Chuyển ứng dụng MongoDB lên AWS, sửa code ít nhất", "a": "<b>DocumentDB</b>."},
    {"q": "Chuyển cluster Cassandra sang dịch vụ managed", "a": "<b>Keyspaces</b>."},
    {"q": "Lưu và phân tích dữ liệu cảm biến theo thời gian", "a": "<b>Timestream</b>."},
    {"q": "Cần API Redis nhưng không được mất dữ liệu", "a": "<b>MemoryDB</b>."}
  ],
  "compare": [
    {"name": "DynamoDB", "diff": "Cũng lưu document và key-value, nhưng API riêng của AWS. Đề nói ứng dụng đang dùng MongoDB hoặc Cassandra thì chọn DocumentDB hoặc Keyspaces."},
    {"name": "ElastiCache", "diff": "Dùng làm cache, có thể mất dữ liệu mới ghi. MemoryDB lưu bền nên làm được database chính."}
  ]
});
