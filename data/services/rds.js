// RDS — Amazon Relational Database Service. Schema: xem data/README.md
SAA.add("service", {
  "id": "rds",
  "name": "RDS",
  "fullName": "Amazon Relational Database Service",
  "priority": 3,
  "summary": "Database quan hệ được quản lý: MySQL, PostgreSQL, MariaDB, Oracle, SQL Server, Db2.",
  "sections": [
    {
      "title": "Nền tảng: storage và quyền quản trị",
      "items": [
        {
          "label": "Storage RDS",
          "text": "gp2/gp3 (General Purpose SSD), io1/io2 (Provisioned IOPS). <b>Magnetic</b> chỉ còn để tương thích ngược, không bao giờ là đáp án tăng hiệu năng."
        },
        {
          "label": "Storage Auto Scaling",
          "text": "tự tăng dung lượng ổ khi dung lượng trống <b>dưới 10%</b>, kéo dài ít nhất 5 phút và đã qua 6 giờ kể từ lần thay đổi trước. Giới hạn trên do <b>Maximum storage threshold</b> quyết định."
        },
        {
          "label": "RDS Custom",
          "text": "cho phép truy cập OS (Oracle, SQL Server). RDS thường là managed: không SSH, không truy cập OS được, nên chặn SSH bằng SG/NACL không liên quan tới bảo mật RDS."
        }
      ]
    },
    {
      "title": "High availability, scale đọc và kết nối",
      "items": [
        {
          "type": "table",
          "label": "Multi-AZ và Read Replica",
          "note": "Multi-AZ để không bị gián đoạn. Read Replica để đọc nhanh hơn. Đề rất hay đánh tráo hai thứ này.",
          "columns": ["Kiểu", "Cách hoạt động", "Dùng khi", "Phân biệt"],
          "rows": [
            ["Multi-AZ DB instance", "1 standby ở AZ khác, sao chép <b>đồng bộ</b>. Lỗi thì tự failover bằng cách đổi DNS, endpoint giữ nguyên, thường mất 1–2 phút.", "High availability cho mọi engine.", "Standby <b>không phục vụ đọc</b>. Dữ liệu sao chép giữa primary và standby <b>không tính phí data transfer</b>."],
            ["Multi-AZ DB cluster", "1 writer và <b>2 standby đọc được</b> ở 3 AZ, sao chép bán đồng bộ. Failover thường dưới 35 giây.", "Cần vừa HA, vừa failover nhanh, vừa thêm khả năng đọc.", "Chỉ cho MySQL và PostgreSQL."],
            ["Read Replica", "Bản sao <b>bất đồng bộ</b>, có endpoint riêng, đặt được ở region khác.", "Tách truy vấn đọc, báo cáo; DR sang region khác.", "Không tự failover, phải promote thủ công. Dữ liệu có thể trễ. Ứng dụng phải tự trỏ truy vấn đọc tới replica. Phí data transfer: <b>cùng region thì miễn phí</b> (kể cả cùng AZ hay khác AZ), <b>khác region thì mất phí</b>."]
          ]
        },
        {
          "label": "Multi-AZ",
          "text": "<b>Multi-AZ standby</b> luôn ở AZ khác trong <b>cùng region</b>. Multi-AZ chỉ để HA, không tự scale compute; muốn DB tự scale theo tải → Aurora Serverless v2."
        },
        {
          "label": "Read Replica",
          "list": [
            "Được tính tiền như một DB instance thường, cùng mức giá.",
            "Nên dùng <b>cùng instance class và storage</b> với DB nguồn: replica nhỏ hơn không theo kịp lượng ghi, <b>replication lag</b> tăng.",
            "RDS MySQL, MariaDB, PostgreSQL tạo được tối đa <b>15</b> read replica cho mỗi DB nguồn (tài liệu/đề cũ ghi 5)."
          ]
        },
        {
          "type": "table",
          "label": "Bảo trì khi có Multi-AZ",
          "columns": ["Thao tác", "Cách hoạt động", "Downtime"],
          "rows": [
            ["Nâng cấp DB engine (major/minor version)", "Primary và standby được nâng cấp <b>cùng lúc</b>.", "<b>Vẫn có downtime</b> tới khi nâng cấp xong. Multi-AZ không giúp tránh."],
            ["OS patching, đổi instance class", "Làm trên standby trước → failover → rồi làm primary cũ.", "Chỉ bằng thời gian failover."],
            ["Automated backup / snapshot", "Lấy từ <b>standby</b>, không lấy từ primary.", "<b>Không treo I/O</b> trên primary trong backup window (Single-AZ có thể bị treo I/O ngắn)."]
          ]
        },
        {
          "label": "RDS Proxy",
          "text": "gom kết nối (connection pooling), giảm thời gian failover, hữu ích với Lambda và cả EC2/ASG khi số kết nối tăng đột biến. Dùng được cho Aurora."
        }
      ]
    },
    {
      "title": "Backup, snapshot và DR",
      "items": [
        {
          "label": "Automated backup",
          "list": [
            "Giữ 1–35 ngày, hỗ trợ point-in-time restore.",
            "Manual snapshot giữ tới khi tự xóa, cũng copy được sang region khác.",
            "<b>Cross-Region Automated Backups:</b> sao chép automated backup (snapshot + transaction log) sang region khác, PITR được ở đó → dùng cho DR."
          ]
        },
        {
          "label": "Chia sẻ DB cho account khác",
          "text": "share manual snapshot. Snapshot mã hóa phải dùng <b>customer managed key</b> và thêm account kia vào key policy; snapshot mã hóa bằng AWS managed key (aws/rds) thì không share được. Snapshot nằm trong S3 do AWS quản lý, không truy cập trực tiếp như bucket của mình."
        }
      ]
    },
    {
      "title": "Bảo mật: mã hóa và xác thực",
      "items": [
        {
          "label": "Mã hóa at rest",
          "list": [
            "Chỉ bật được khi tạo.",
            "Muốn mã hóa DB có sẵn: snapshot → copy có mã hóa → restore.",
            "<b>Không tạo được encrypted read replica từ DB chưa mã hóa</b> (replica phải cùng trạng thái mã hóa với DB nguồn)."
          ]
        },
        {
          "label": "Mã hóa in transit",
          "text": "RDS có sẵn chứng chỉ SSL/TLS; client kết nối bằng SSL/TLS. Bắt buộc mọi kết nối dùng SSL: PostgreSQL đặt <b>rds.force_ssl = 1</b>, MySQL đặt <b>require_secure_transport</b> trong parameter group. KMS chỉ mã hóa at rest. IAM DB Authentication chỉ thay cách xác thực, không phải cách bảo vệ data in transit."
        },
        {
          "label": "IAM Database Authentication",
          "text": "(MySQL/PostgreSQL): không dùng password mà dùng <b>authentication token</b> (ký bằng SigV4, sống <b>15 phút</b>) → credential ngắn hạn, quản lý quyền tập trung qua IAM, kết nối bắt buộc SSL. Lambda/EC2 cần <b>IAM role</b> có quyền rds-db:connect. Muốn dùng password thì lưu trong Secrets Manager."
        }
      ]
    }
  ],
  "tips": [
    {"q": "RDS sắp hết storage, ít công nhất", "a": "<b>Storage Auto Scaling</b>. Loại migrate sang Aurora/DynamoDB, read replica."},
    {"q": "Cần truy cập hệ điều hành của DB", "a": "<b>RDS Custom</b> hoặc tự cài trên EC2."},
    {"q": "Cần chịu lỗi AZ, tự failover", "a": "<b>Multi-AZ</b>."},
    {"q": "“minimize data loss”, “mỗi transaction lưu trên ít nhất 2 node”, “synchronous”", "a": "<b>Multi-AZ</b>. Đáp án “read replica replicate đồng bộ” → sai."},
    {"text": "Câu chọn nhiều đáp án về Multi-AZ: đúng = tự failover, bảo trì OS trên standby trước rồi failover, backup lấy từ standby. Sai = “replicate bất đồng bộ”, “standby phục vụ đọc”."},
    {"q": "MySQL/PostgreSQL cần failover nhanh và standby đọc được", "a": "<b>Multi-AZ DB cluster</b>."},
    {"q": "Nâng cấp engine version khi đang Multi-AZ", "a": "<b>vẫn có downtime</b>."},
    {"q": "DB quá tải do truy vấn đọc (báo cáo)", "a": "<b>Read Replica</b>."},
    {"q": "Chạy báo cáo không ảnh hưởng production", "a": "<b>Read Replica</b>. Loại đọc từ standby Multi-AZ, tăng cỡ instance, Magnetic."},
    {"q": "Đáp án “read replica bằng một nửa compute/storage cho rẻ”", "a": "sai. RDS MySQL tối đa <b>15</b> read replica (đề cũ ghi 5)."},
    {"q": "Phí data transfer khi replicate: cùng region (Read Replica hay Multi-AZ)", "a": "<b>miễn phí</b>; khác region → <b>mất phí</b>."},
    {"q": "App EC2/ASG timeout khi tải đột biến vì quá nhiều kết nối DB", "a": "<b>RDS Proxy</b> (+ SQS đệm request ghi). Loại Read Replica, cross-region replica."},
    {"q": "SQL Server quá tải đọc, được phép đổi engine", "a": "<b>Aurora</b>."},
    {"q": "DR sang region khác cho RDS", "a": "<b>Cross-Region Read Replica</b> và/hoặc <b>Cross-Region Automated Backups</b> (Aurora → Global Database). Loại Provisioned IOPS, Database Cloning, “automated backup chỉ trong 1 region”."},
    {"q": "Auditor ở account khác cần bản copy riêng của DB", "a": "<b>share snapshot</b> (mã hóa → customer managed key + key policy). Loại cấp quyền S3 bucket chứa snapshot."},
    {"q": "Mã hóa DB đang chạy chưa mã hóa", "a": "<b>snapshot → copy có mã hóa → restore</b>. Loại “modify DB để bật mã hóa”, “tạo encrypted read replica”."},
    {"q": "Bảo mật data in transit tới RDS", "a": "bật/bắt buộc <b>SSL/TLS</b>. Loại IAM DB Authentication, chặn SSH bằng SG/NACL."},
    {"q": "Lambda/EC2 kết nối RDS bằng <b>credential ngắn hạn</b>", "a": "<b>IAM DB Authentication</b> + IAM role. Loại tự viết rotation lấy từ SSM, đặt Lambda trong VPC, siết SG."}
  ],
  "compare": [
    {"name": "Aurora", "diff": "Hiệu năng cao hơn, lưu trữ tự co giãn, failover nhanh hơn; chỉ tương thích MySQL/PostgreSQL."},
    {"name": "DynamoDB", "diff": "NoSQL, serverless, scale gần như không giới hạn, không hỗ trợ join như SQL."}
  ]
});
