// Aurora — Amazon Aurora. Schema: xem data/README.md
SAA.add("service", {
  "id": "aurora",
  "name": "Aurora",
  "fullName": "Amazon Aurora",
  "priority": 3,
  "summary": "Database quan hệ của AWS, tương thích MySQL/PostgreSQL, hiệu năng cao, lưu trữ phân tán trên 3 AZ.",
  "sections": [
    {
      "title": "Nền tảng: storage phân tán",
      "items": [
        {
          "label": "Cluster volume",
          "text": "Lưu <b>6 bản sao trên 3 AZ</b>; storage tự tăng tới 128 TB (hiện nay: tới 256 TiB từ Aurora MySQL 3.10 / PostgreSQL 17.5, 16.9, 15.13 trở lên)."
        },
        {
          "type": "table",
          "label": "Cấu hình storage của Aurora",
          "note": "Aurora tự quản lý IOPS, không chọn gp2/io1/Magnetic như RDS.",
          "columns": ["Cấu hình", "Tính phí", "Hợp khi"],
          "rows": [
            ["<b>Aurora Standard</b>", "Trả tiền storage + theo số I/O.", "Tải I/O thấp/vừa."],
            ["<b>Aurora I/O-Optimized</b>", "Không tính phí I/O, giá storage/compute cao hơn, chi phí dễ đoán.", "I/O chiếm trên ~25% hóa đơn: tiết kiệm tới 40%."]
          ]
        }
      ]
    },
    {
      "title": "Aurora Replica, failover và endpoint",
      "items": [
        {
          "label": "Aurora Replica",
          "list": [
            "Tối đa <b>15 Aurora Replicas</b>, failover thường dưới 30 giây.",
            "Aurora <b>không có standby instance</b> như RDS Multi-AZ: Aurora Replica ở AZ khác vừa phục vụ đọc qua reader endpoint vừa là đích failover (theo failover priority tier).",
            "Aurora không có read-through cache sẵn; muốn cache thì thêm ElastiCache."
          ]
        },
        {
          "label": "Replica lag rất thấp",
          "text": "Aurora Replica dùng <b>chung cluster volume</b> với writer (không phải replay binlog), nên lag chỉ khoảng vài chục ms (thường dưới 100 ms). RDS MySQL Read Replica sao chép bất đồng bộ qua binlog, lag có thể vài giây khi tải cao."
        },
        {
          "type": "table",
          "label": "Endpoints",
          "note": "Ứng dụng kết nối qua endpoint thay vì trỏ vào từng instance, nên failover xong không phải đổi cấu hình.",
          "columns": ["Endpoint", "Trỏ tới đâu", "Dùng khi", "Phân biệt"],
          "rows": [
            ["Cluster (writer)", "Instance đang làm primary.", "Ghi dữ liệu.", "Tự trỏ sang primary mới sau failover."],
            ["Reader", "Chia kết nối ra các Aurora Replica.", "Truy vấn đọc thông thường.", "Cân bằng theo <b>kết nối</b>, không theo từng câu truy vấn."],
            ["Custom", "Nhóm instance do bạn chọn.", "Dành riêng vài replica cấu hình lớn cho báo cáo.", "Báo cáo nặng không ảnh hưởng người dùng chính."],
            ["Instance", "Đúng một instance cụ thể.", "Kiểm tra, chẩn đoán lỗi.", "Instance hỏng thì không tự chuyển, không nên dùng cho ứng dụng."]
          ]
        }
      ]
    },
    {
      "title": "Tự scale",
      "items": [
        {
          "label": "Aurora Auto Scaling",
          "text": "(qua Application Auto Scaling) tự thêm hoặc bớt Aurora Replica theo CPU hoặc số kết nối."
        },
        {
          "label": "Aurora Serverless v2",
          "text": "tự scale capacity theo <b>ACU</b> (Aurora Capacity Unit) mà không gián đoạn, hợp với tải không đều hoặc khó đoán. Hỗ trợ Multi-AZ (reader ở AZ khác làm failover target), dùng chung cluster với provisioned instance, có thể scale về 0 ACU."
        }
      ]
    },
    {
      "title": "Backup, khôi phục và bản sao",
      "items": [
        {
          "type": "table",
          "label": "Khôi phục và tạo bản sao",
          "columns": ["Cách", "Cách hoạt động", "Dùng khi", "Phân biệt"],
          "rows": [
            ["<b>Automated backup</b> (point-in-time restore)", "Chạy liên tục và incremental ở storage layer nên <b>không ảnh hưởng hiệu năng</b>; restore tới thời điểm cách hiện tại khoảng 5 phút.", "Khôi phục dữ liệu; tạo DB dev từ prod.", "Restore tạo ra <b>cluster mới</b>."],
            ["Backtrack", "Tua ngược database về thời điểm cũ ngay trên cluster hiện tại, tính bằng phút.", "Quay lại nhanh tại chỗ.", "Chỉ có ở Aurora MySQL. Không tạo cluster mới (khác point-in-time restore)."],
            ["Database Cloning", "Tạo bản sao nhanh vì ban đầu dùng chung dữ liệu với bản gốc, chỉ lưu thêm phần thay đổi (copy-on-write).", "Test với dữ liệu production mà không ảnh hưởng bản gốc.", "Nhanh, ít tốn dung lượng."]
          ]
        }
      ]
    },
    {
      "title": "Multi-region và DR",
      "items": [
        {
          "label": "Aurora Global Database",
          "list": [
            "Sao chép sang tối đa 5 region phụ (hiện nay: tối đa 10; mỗi region phụ thêm vào làm primary bớt 1 Aurora Replica) với độ trễ thường dưới 1 giây; RTO khoảng dưới 1 phút.",
            "<b>Write forwarding:</b> region phụ nhận lệnh ghi nhưng chuyển tiếp về writer ở primary region, nên vẫn chỉ 1 region thật sự ghi (không phải multi-active như DynamoDB Global Tables)."
          ]
        },
        {
          "label": "Chuyển region với Global Database",
          "list": [
            "<b>switchover</b>: chủ động, khi bảo trì/diễn tập, RPO = 0.",
            "<b>failover</b>: region chính sự cố, có thể mất phần dữ liệu chưa kịp sao chép, cỡ vài giây.",
            "Cả hai do Aurora quản lý (managed), không phải tự dựng lại topology. Các cách tự dựng như DMS replicate liên tục (công cụ migration, failover thủ công), cross-Region read replica (phải tự promote) hay Lambda export/import snapshot định kỳ (không gần real-time) đều nhiều vận hành hơn hoặc RPO lớn hơn."
          ]
        },
        {
          "label": "Cross-region read replica",
          "text": "(Aurora MySQL) để scale đọc cho người dùng ở region khác; cần độ trễ thấp nhất hoặc DR thì dùng Global Database."
        }
      ]
    }
  ],
  "tips": [
    {"q": "Aurora tải I/O nặng, muốn hiệu năng cao và chi phí dễ đoán", "a": "<b>Aurora I/O-Optimized</b>. Loại gp2, io1, Magnetic."},
    {"q": "Tách đọc/ghi trên Aurora", "a": "<b>Aurora Replica + reader endpoint</b>. Loại “đọc từ standby”, “read-through cache”."},
    {"q": "Tách truy vấn báo cáo ra replica riêng", "a": "<b>Custom endpoint</b>."},
    {"q": "Aurora CPU/memory cao, lệnh ghi bị mất", "a": "thêm <b>Aurora Replica</b> ở AZ khác + đẩy đọc qua <b>reader endpoint</b>. Loại tăng Lambda concurrency, chuyển sang EC2 sau ALB, standby instance."},
    {"q": "RDS MySQL read replica bị lag khi tải cao, cần lag dưới 1 giây, ít sửa code", "a": "<b>Aurora MySQL + Aurora Replicas + Aurora Auto Scaling</b>. Loại ElastiCache, DynamoDB, MySQL trên EC2."},
    {"q": "Tải khó đoán, cần SQL quan hệ, trả tiền theo mức dùng", "a": "<b>Aurora Serverless v2</b>. Loại DynamoDB on-demand/auto scaling, ElastiCache."},
    {"q": "App MySQL cần tự scale cả tầng app lẫn DB, HA, ít vận hành", "a": "ALB + EC2 trong ASG + <b>Aurora Serverless v2</b>. Loại RDS Multi-AZ."},
    {"q": "Xóa nhầm dữ liệu trên Aurora MySQL, cần quay lại nhanh tại chỗ", "a": "<b>Backtrack</b>."},
    {"q": "Bản sao production để test, nhanh, ít tốn dung lượng", "a": "<b>Aurora cloning</b>."},
    {"q": "Tạo DB dev từ prod hằng ngày mà không làm chậm prod", "a": "<b>restore từ automated backup</b> (hoặc cloning). Loại mysqldump (chạy trên primary nên làm chậm prod), read replica (chỉ đọc nên dev không ghi được), standby."},
    {"q": "Database quan hệ toàn cầu, đọc độ trễ thấp ở nhiều region, DR với RPO/RTO rất thấp", "a": "<b>Aurora Global Database</b>."},
    {"q": "Aurora cần DR sang region khác (vd RPO ≤ 5 phút, RTO ≤ 15 phút), ít cấu hình nhất", "a": "<b>Aurora Global Database</b> + managed failover. Loại DMS, cross-Region read replica, Lambda export/import snapshot."},
    {"text": "Aurora <b>multi-master</b> đã bị ngừng, gặp trong đáp án thì loại."}
  ],
  "compare": [
    {"name": "RDS", "diff": "Hỗ trợ nhiều engine hơn (Oracle, SQL Server...), rẻ hơn với tải nhỏ."}
  ]
});
