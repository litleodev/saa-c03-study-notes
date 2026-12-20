// ElastiCache — Amazon ElastiCache (Redis OSS / Valkey / Memcached). Schema: xem data/README.md
SAA.add("service", {
  "id": "elasticache",
  "name": "ElastiCache",
  "fullName": "Amazon ElastiCache (Redis OSS / Valkey / Memcached)",
  "priority": 2,
  "summary": "Dịch vụ cache in-memory được quản lý, chạy engine Redis OSS, Valkey hoặc Memcached. ElastiCache đặt cạnh database để trả lại nhanh những dữ liệu được đọc lặp lại, giảm tải cho database, và làm nơi lưu session của ứng dụng.",
  "sections": [
    {
      "title": "Cache và ElastiCache",
      "items": [
        {
          "label": "Cache",
          "text": "Một <b>lớp lưu trữ tạm</b> giữ bản sao của những dữ liệu hay được dùng, để lần sau lấy ra nhanh mà không phải truy vấn lại database hay tính toán lại.",
          "children": [
            {
              "label": "In-memory",
              "text": "Cách lưu dữ liệu <b>trong RAM</b> thay vì trên đĩa. Đọc ghi rất nhanh (độ trễ dưới mili giây), đổi lại dung lượng giới hạn theo RAM và dữ liệu mất khi node hỏng nếu không có cơ chế lưu xuống đĩa hoặc sao chép."
            },
            {
              "label": "Cache hit và cache miss",
              "text": "<b>Cache hit</b> là khi dữ liệu cần đọc đã có trong cache và được trả về ngay. <b>Cache miss</b> là khi cache không có dữ liệu đó, ứng dụng phải đọc từ database."
            },
            {
              "label": "Dữ liệu cũ (stale)",
              "text": "Tình trạng dữ liệu trong cache <b>không còn khớp với database</b> vì database đã thay đổi sau khi dữ liệu được đưa vào cache."
            }
          ]
        },
        {
          "label": "ElastiCache",
          "text": "Dịch vụ <b>cache in-memory được AWS quản lý</b>: AWS dựng và vận hành các node cache chạy Redis OSS, Valkey hoặc Memcached; ứng dụng đọc ghi cache qua endpoint.",
          "list": [
            "Dùng ElastiCache thường đòi hỏi <b>sửa code ứng dụng</b>: ứng dụng phải tự đọc cache trước, tự ghi vào cache và tự xử lý khi dữ liệu thay đổi."
          ],
          "children": [
            {
              "label": "Loại tải phù hợp",
              "list": [
                "Workload <b>read-heavy</b> (đọc nhiều hơn ghi rất nhiều): social, gaming, leaderboard (bảng xếp hạng), Q&A.",
                "Workload <b>compute-intensive</b> (tính toán nặng): lưu lại kết quả tính toán tốn kém, ví dụ recommendation engine.",
                "Lưu session để ứng dụng trở nên stateless."
              ]
            },
            {
              "label": "Loại tải không phù hợp",
              "list": [
                "Workload <b>write-heavy</b> (ghi nhiều): dữ liệu trong cache bị cũ nhanh.",
                "ETL (trích xuất, biến đổi, nạp dữ liệu): đây là việc của Glue hoặc EMR.",
                "Truy vấn JOIN hoặc SQL phức tạp: đây là việc của <a href=\"#rds\">RDS</a> / <a href=\"#aurora\">Aurora</a>."
              ]
            }
          ]
        },
        {
          "label": "Session store",
          "text": "Nơi lưu <b>dữ liệu phiên làm việc của người dùng</b> (trạng thái đăng nhập, giỏ hàng...) <b>bên ngoài máy chủ ứng dụng</b>. Khi session nằm ở ElastiCache, máy chủ ứng dụng trở thành <b>stateless</b> (không giữ trạng thái): request của người dùng vào máy chủ nào cũng được, nên thêm bớt máy chủ dễ dàng."
        }
      ]
    },
    {
      "title": "Engine",
      "items": [
        {
          "label": "Engine",
          "text": "Phần mềm cache chạy trên các node của ElastiCache. Có hai nhóm: Redis OSS / Valkey và Memcached.",
          "children": [
            {
              "label": "Redis OSS / Valkey",
              "text": "Engine cache in-memory <b>nhiều tính năng</b>; Valkey là bản mã nguồn mở tách ra từ Redis OSS và tương thích với nó.",
              "list": [
                "Có <b>replication</b>, <b>Multi-AZ với automatic failover</b>, lưu dữ liệu xuống đĩa và backup.",
                "Hỗ trợ nhiều cấu trúc dữ liệu: sorted set, list, hash.",
                "Thường dùng khi cần HA, cần giữ dữ liệu, làm leaderboard, pub/sub, lưu session."
              ]
            },
            {
              "label": "Memcached",
              "text": "Engine cache <b>key-value đơn giản</b>, chạy đa luồng (multi-threaded), chia dữ liệu ra nhiều node (sharding).",
              "list": [
                "<b>Không replication, không lưu xuống đĩa</b>: node hỏng là mất phần cache nằm trên node đó.",
                "Thường dùng khi chỉ cần cache đơn giản, dữ liệu mất cũng không sao."
              ]
            },
            {
              "type": "table",
              "label": "So sánh Redis / Valkey và Memcached",
              "columns": ["Tiêu chí", "Redis / Valkey", "Memcached"],
              "rows": [
                ["Kiểu dữ liệu", "Nhiều cấu trúc dữ liệu (sorted set, list, hash), geospatial", "Key-value đơn giản"],
                ["Replication, Multi-AZ với auto failover", "<b>Có</b>", "<b>Không</b>"],
                ["Lưu xuống đĩa, backup", "<b>Có</b>", "<b>Không</b>: node hỏng là mất phần cache đó"],
                ["Kiến trúc", "Primary và read replica", "Đa luồng, chia dữ liệu ra nhiều node (sharding)"],
                ["Thường dùng cho", "Cần HA, giữ dữ liệu, leaderboard, pub/sub, lưu session", "Cache đơn giản, mất cũng không sao"]
              ]
            }
          ]
        },
        {
          "label": "Tính năng dữ liệu của Redis / Valkey",
          "children": [
            {
              "label": "Sorted set",
              "text": "Cấu trúc dữ liệu giữ các phần tử <b>luôn được sắp xếp theo điểm số</b> (score). Đây là cấu trúc dùng để làm leaderboard: cập nhật điểm và lấy thứ hạng đều nhanh."
            },
            {
              "label": "Pub/sub",
              "text": "Cơ chế nhắn tin <b>publish/subscribe</b>: bên gửi đẩy message vào một channel, mọi bên đang đăng ký channel đó nhận được ngay."
            },
            {
              "label": "Geospatial",
              "text": "Nhóm <b>lệnh địa lý có sẵn</b> (GEOADD, GEOSEARCH, GEODIST) để lưu tọa độ lat/long và tìm các điểm trong một bán kính với độ trễ dưới mili giây. Kết hợp với TTL để vị trí cũ tự hết hạn."
            }
          ]
        }
      ]
    },
    {
      "title": "HA và độ bền dữ liệu của Redis / Valkey",
      "items": [
        {
          "label": "Replication",
          "text": "Việc sao chép dữ liệu từ <b>node primary</b> (nhận lệnh ghi) sang các <b>read replica</b> (node chỉ đọc). Khái niệm replication và failover xem thêm ở <a href=\"#rds\">RDS</a>.",
          "list": [
            "Chỉ thêm read replica mà không bật automatic failover thì chủ yếu để <b>scale đọc</b>, không phải để HA."
          ]
        },
        {
          "label": "Multi-AZ với automatic failover",
          "text": "Kiểu triển khai đặt read replica ở <b>AZ khác</b> và để ElastiCache <b>tự đưa replica lên làm primary</b> khi primary hỏng. Đây là cách cho downtime và lượng dữ liệu mất ít nhất."
        },
        {
          "label": "AOF (Append Only File)",
          "text": "Tính năng <b>ghi log mọi lệnh ghi xuống đĩa của chính node</b>, để khi node khởi động lại thì chạy lại log và dựng lại dữ liệu.",
          "list": [
            "Vì log nằm trên đĩa của chính node nên AOF <b>không chống được hỏng phần cứng node</b>, và khôi phục chậm."
          ]
        },
        {
          "label": "Backup",
          "text": "Bản chụp (snapshot) dữ liệu của cluster Redis / Valkey tại một thời điểm, chụp tự động hằng ngày hoặc thủ công, dùng để khôi phục vào cluster mới.",
          "list": [
            "Khôi phục từ backup chậm, và dữ liệu ghi sau bản backup gần nhất bị mất: với daily backup có thể mất tới khoảng <b>24 giờ</b> dữ liệu."
          ]
        }
      ]
    },
    {
      "title": "Chiến lược cache",
      "items": [
        {
          "label": "Chiến lược cache",
          "text": "Cách ứng dụng quyết định <b>khi nào đưa dữ liệu vào cache</b>. Có hai chiến lược chính, thường được dùng kết hợp.",
          "children": [
            {
              "label": "Lazy loading (cache-aside)",
              "text": "Chiến lược <b>chỉ nạp cache khi có người đọc</b>: ứng dụng đọc cache trước; nếu không có (cache miss) thì đọc database rồi ghi kết quả vào cache.",
              "list": [
                "Ưu điểm: chỉ cache dữ liệu thật sự được đọc. Cache hỏng thì ứng dụng vẫn chạy, chỉ chậm hơn.",
                "Nhược điểm: lần đọc đầu chậm. Dữ liệu trong cache có thể bị <b>cũ</b> khi database thay đổi."
              ]
            },
            {
              "label": "Write-through",
              "text": "Chiến lược <b>nạp cache ngay khi ghi</b>: mỗi lần ghi database thì ứng dụng ghi luôn vào cache.",
              "list": [
                "Ưu điểm: dữ liệu trong cache luôn mới.",
                "Nhược điểm: lệnh ghi chậm hơn, và cache chứa cả dữ liệu không ai đọc. Node mới thì trống cho đến khi có lượt ghi."
              ]
            },
            {
              "type": "table",
              "label": "So sánh Lazy loading và Write-through",
              "note": "Hai cách này thường được dùng kết hợp.",
              "columns": ["Tiêu chí", "Lazy loading (cache-aside)", "Write-through"],
              "rows": [
                ["Nạp cache lúc nào", "Khi đọc mà cache miss", "Mỗi lần ghi database"],
                ["Độ mới của dữ liệu", "Có thể bị <b>cũ</b> khi database thay đổi", "Luôn mới"],
                ["Dữ liệu trong cache", "Chỉ dữ liệu thật sự được đọc", "Cả dữ liệu không ai đọc"],
                ["Tốc độ", "Lần đọc đầu chậm", "Lệnh ghi chậm hơn"],
                ["Node mới hoặc cache hỏng", "Ứng dụng vẫn chạy, chỉ chậm hơn", "Node mới trống cho đến khi có lượt ghi"]
              ]
            }
          ]
        },
        {
          "label": "TTL (Time To Live)",
          "text": "<b>Thời gian sống</b> đặt cho một mục dữ liệu trong cache; hết thời gian đó thì mục tự bị xóa.",
          "list": [
            "Với Lazy loading: TTL giới hạn thời gian dữ liệu bị cũ.",
            "Với Write-through: TTL dọn những dữ liệu không ai dùng."
          ]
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
