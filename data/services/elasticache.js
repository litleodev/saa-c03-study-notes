// ElastiCache — Amazon ElastiCache (Redis OSS / Valkey / Memcached). Schema: xem data/README.md
SAA.add("service", {
  "id": "elasticache",
  "name": "ElastiCache",
  "fullName": "Amazon ElastiCache (Redis OSS / Valkey / Memcached)",
  "priority": 2,
  "summary": "Cache in-memory được quản lý, giảm tải cho database và lưu session.",
  "sections": [
    {
      "title": "Khi nào dùng ElastiCache",
      "items": [
        {
          "label": "Phù hợp",
          "list": [
            "Workload <b>read-heavy</b> (social, gaming, leaderboard, Q&A).",
            "Workload <b>compute-intensive</b> (lưu kết quả tính toán tốn kém, ví dụ recommendation engine).",
            "Lưu session để ứng dụng trở nên stateless."
          ]
        },
        {
          "label": "Không phù hợp",
          "text": "write-heavy (cache bị cũ nhanh), ETL (dùng Glue/EMR), JOIN/SQL phức tạp (dùng RDS/Aurora)."
        },
        {"label": "Chi phí tích hợp", "text": "Thường đòi hỏi <b>sửa code ứng dụng</b> để dùng cache."}
      ]
    },
    {
      "title": "Chọn engine",
      "items": [
        {
          "type": "table",
          "label": "Chọn engine",
          "columns": ["Engine", "Đặc điểm", "Dùng khi", "Phân biệt"],
          "rows": [
            ["Redis / Valkey", "Có replication, Multi-AZ với auto failover, lưu xuống đĩa, backup; nhiều cấu trúc dữ liệu (sorted set, list, hash).", "Cần HA, giữ dữ liệu, leaderboard, pub/sub, lưu session.", "Đề nhắc tới HA, backup hoặc leaderboard thì chọn loại này."],
            ["Memcached", "Key-value đơn giản, đa luồng, chia dữ liệu ra nhiều node (sharding).", "Chỉ cần cache đơn giản, mất cũng không sao.", "Không replication, không lưu xuống đĩa: node hỏng là mất phần cache đó."]
          ]
        },
        {
          "label": "Redis geospatial",
          "text": "lệnh địa lý có sẵn (GEOADD, GEOSEARCH, GEODIST) để lưu lat/long và tìm điểm trong bán kính với độ trễ dưới mili giây; kết hợp TTL để vị trí cũ tự hết hạn."
        },
        {
          "label": "HA và DR cho Redis",
          "list": [
            "<b>Multi-AZ + automatic failover</b> (replica ở AZ khác tự lên primary) cho downtime và mất dữ liệu ít nhất.",
            "<b>AOF</b> (Append Only File: ghi log mọi lệnh ghi xuống đĩa của chính node) và backup không chống được hỏng phần cứng node, khôi phục chậm; daily backup có thể mất tới ~24 giờ dữ liệu.",
            "Chỉ thêm read replica mà không bật failover thì chủ yếu để scale đọc."
          ]
        }
      ]
    },
    {
      "title": "Chiến lược cache",
      "items": [
        {
          "type": "table",
          "label": "Chiến lược cache",
          "note": "Hai cách này thường được dùng kết hợp.",
          "columns": ["Chiến lược", "Cách hoạt động", "Ưu điểm", "Nhược điểm"],
          "rows": [
            ["Lazy loading (cache-aside)", "Đọc cache trước. Không có (cache miss) thì đọc database rồi ghi vào cache.", "Chỉ cache dữ liệu thật sự được đọc. Cache hỏng thì ứng dụng vẫn chạy, chỉ chậm hơn.", "Lần đọc đầu chậm. Dữ liệu trong cache có thể bị <b>cũ</b> khi database thay đổi."],
            ["Write-through", "Mỗi lần ghi database thì ghi luôn vào cache.", "Dữ liệu trong cache luôn mới.", "Ghi chậm hơn, và cache chứa cả dữ liệu không ai đọc. Node mới thì trống cho đến khi có lượt ghi."]
          ]
        },
        {
          "label": "TTL",
          "text": "thời gian sống của dữ liệu trong cache, hết hạn thì tự xóa. Giới hạn thời gian dữ liệu bị cũ (Lazy loading) và dọn dữ liệu không dùng (Write-through)."
        }
      ]
    }
  ],
  "tips": [
    {"q": "Giảm tải đọc cho RDS với truy vấn lặp lại", "a": "<b>ElastiCache</b>."},
    {"q": "Câu hỏi “trường hợp nào nên dùng ElastiCache”", "a": "<b>read-heavy</b> và <b>compute-intensive</b>. Loại write-heavy, ETL, JOIN phức tạp."},
    {"q": "Ứng dụng stateless, lưu session bên ngoài", "a": "<b>ElastiCache</b> hoặc <b>DynamoDB</b>."},
    {"q": "Cache cần HA, backup hoặc leaderboard", "a": "<b>Redis / Valkey</b>."},
    {"q": "Cache đơn giản, đa luồng, mất cũng không sao", "a": "<b>Memcached</b>."},
    {"q": "Vị trí GPS (tài xế/hành khách) ghi và đọc liên tục, độ trễ thấp", "a": "<b>ElastiCache for Redis</b> (geospatial + TTL) đặt trước RDS. Loại Read Replica + RDS Proxy, Multi-AZ, OpenSearch."},
    {"q": "Cache cho <b>DB quan hệ</b> cần <b>geospatial</b>", "a": "<b>ElastiCache for Redis</b>. Loại Memcached, DAX, Global Accelerator."},
    {"q": "Cache Redis cần DR với <b>ít downtime và ít mất dữ liệu nhất</b>", "a": "<b>Multi-AZ + automatic failover</b>. Loại daily backup, manual backup/AOF, chỉ thêm read replica."},
    {"q": "Cache phải luôn khớp dữ liệu mới ghi vào database", "a": "<b>Write-through</b>."},
    {"q": "Chỉ cache dữ liệu được đọc, chấp nhận cũ trong thời gian ngắn", "a": "<b>Lazy loading + TTL</b>."}
  ],
  "compare": [
    {"name": "DAX", "diff": "Chỉ dùng cho DynamoDB, gần như không cần sửa code."},
    {"name": "Read Replica", "diff": "Giảm tải đọc ở mức database, không cần sửa logic cache."}
  ]
});
