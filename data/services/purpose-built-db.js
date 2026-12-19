// Neptune, DocumentDB, Keyspaces... — Amazon Neptune / DocumentDB / Keyspaces / Timestream / MemoryDB. Schema: xem data/README.md
SAA.add("service", {
  "id": "purpose-built-db",
  "name": "Neptune, DocumentDB, Keyspaces...",
  "fullName": "Amazon Neptune / DocumentDB / Keyspaces / Timestream / MemoryDB",
  "priority": 2,
  "summary": "Các database chuyên cho một kiểu dữ liệu. Đề thường chỉ cần bạn nhận ra từ khóa và chọn đúng tên.",
  "sections": [
    {
      "title": "Database chuyên dụng",
      "items": [
        {
          "type": "table",
          "label": "Database chuyên dụng",
          "columns": ["Dịch vụ", "Kiểu dữ liệu", "Dùng khi", "Từ khóa trong đề"],
          "rows": [
            ["Neptune", "<b>Đồ thị</b>: các điểm và mối quan hệ giữa chúng.", "Mạng xã hội, gợi ý kết bạn, phát hiện gian lận, knowledge graph. Truy vấn đi qua nhiều tầng quan hệ (bạn của bạn bè) là duyệt đồ thị, kể cả khi có đếm/thống kê: SQL phải JOIN nhiều lần, không phải bài toán OLAP.", "graph, relationships, Gremlin, SPARQL, openCypher"],
            ["DocumentDB", "<b>Document JSON</b>, tương thích API của MongoDB.", "Chuyển ứng dụng MongoDB lên AWS; catalog, hồ sơ người dùng.", "MongoDB"],
            ["Keyspaces", "<b>Wide-column</b>, tương thích Apache Cassandra, serverless.", "Chuyển ứng dụng Cassandra lên AWS mà không quản lý cluster.", "Cassandra, CQL"],
            ["Timestream", "<b>Chuỗi thời gian</b>: giá trị gắn với mốc thời gian.", "Dữ liệu cảm biến IoT, metric vận hành.", "time series. Hiện nay: bản LiveAnalytics không nhận khách mới từ 20/06/2025, AWS hướng sang Timestream for InfluxDB."],
            ["MemoryDB", "In-memory tương thích Redis/Valkey, <b>lưu bền</b> trên nhiều AZ.", "Muốn dùng Redis làm database chính, không chỉ làm cache.", "Redis-compatible, durable"]
          ]
        },
        {
          "label": "QLDB",
          "text": "(sổ cái không sửa được) đã ngừng hoạt động từ 07/2025. Tài liệu ôn cũ có thể vẫn nhắc tới."
        }
      ]
    },
    {
      "title": "Chọn database theo nhu cầu",
      "items": [
        {
          "type": "table",
          "label": "Chọn database theo nhu cầu",
          "note": "Bảng tổng hợp cả những database ở các mục khác.",
          "columns": ["Nhu cầu", "Chọn"],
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
