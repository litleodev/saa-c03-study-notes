// RDS — Amazon Relational Database Service. Schema: xem data/README.md
SAA.add("service", {
  "id": "rds",
  "name": "RDS",
  "fullName": "Amazon Relational Database Service",
  "priority": 3,
  "summary": "Dịch vụ chạy database quan hệ được quản lý (managed) cho các engine MySQL, PostgreSQL, MariaDB, Oracle, SQL Server, Db2. AWS lo phần máy chủ, hệ điều hành, vá lỗi, backup và failover; bạn chỉ làm việc với dữ liệu và câu truy vấn.",
  "sections": [
    {
      "title": "Database quan hệ và DB instance",
      "items": [
        {
          "label": "Relational database",
          "text": "Database quan hệ: loại database lưu dữ liệu thành các <b>bảng</b> gồm hàng và cột, có cấu trúc (schema) định trước, các bảng liên kết với nhau bằng khóa.",
          "list": [
            "Truy vấn bằng ngôn ngữ <b>SQL</b>, ghép được dữ liệu từ nhiều bảng bằng phép <b>JOIN</b>.",
            "Hỗ trợ <b>transaction</b> (giao dịch): một nhóm thao tác hoặc thành công toàn bộ, hoặc không thay đổi gì."
          ]
        },
        {
          "label": "DB engine",
          "text": "Phần mềm database chạy bên trong RDS. RDS hỗ trợ 6 engine: <b>MySQL, PostgreSQL, MariaDB, Oracle, SQL Server, Db2</b>."
        },
        {
          "label": "Managed database",
          "text": "Database mà AWS vận hành thay bạn: AWS dựng máy chủ, cài engine, vá hệ điều hành, backup và xử lý failover.",
          "list": [
            "Vì AWS quản lý hệ điều hành nên với RDS thông thường bạn <b>không SSH được và không truy cập được hệ điều hành (OS)</b> của máy chủ database. Do đó việc chặn SSH bằng Security Group hay NACL không liên quan tới bảo mật RDS."
          ],
          "children": [
            {
              "label": "RDS Custom",
              "text": "Biến thể của RDS <b>cho phép truy cập hệ điều hành</b> và tùy chỉnh database bên dưới. Chỉ có cho <b>Oracle và SQL Server</b>."
            }
          ]
        },
        {
          "label": "DB instance",
          "text": "Một <b>máy chủ database</b> do RDS tạo và quản lý, là đơn vị cơ bản của RDS. Mỗi DB instance chạy một engine, nằm trong <a href=\"#vpc\">VPC</a> và được bảo vệ bằng Security Group.",
          "children": [
            {
              "label": "DB instance class",
              "text": "Cấu hình <b>compute</b> (CPU và RAM) của DB instance, tương tự instance type của EC2. Đổi instance class là cách scale compute theo chiều dọc."
            },
            {
              "label": "Parameter group",
              "text": "Tập hợp các <b>tham số cấu hình của engine</b> gắn vào DB instance. Vì không truy cập được file cấu hình trên máy chủ, bạn chỉnh tham số của engine (ví dụ bắt buộc SSL) thông qua parameter group."
            }
          ]
        }
      ]
    },
    {
      "title": "Storage",
      "items": [
        {
          "label": "Loại storage",
          "text": "Loại ổ đĩa lưu dữ liệu của DB instance, chọn khi tạo. RDS dùng các loại ổ của EBS (dịch vụ ổ đĩa của AWS).",
          "children": [
            {
              "label": "General Purpose SSD (gp2/gp3)",
              "text": "Ổ SSD đa dụng, cân bằng giữa giá và hiệu năng, dùng cho phần lớn workload."
            },
            {
              "label": "Provisioned IOPS (io1/io2)",
              "text": "Ổ SSD cho phép <b>đặt trước số IOPS</b> (số thao tác đọc/ghi mỗi giây), dành cho workload cần I/O cao và ổn định."
            },
            {
              "label": "Magnetic",
              "text": "Ổ đĩa từ thế hệ cũ, hiệu năng thấp nhất. Chỉ còn được giữ lại để <b>tương thích ngược</b>, không phải lựa chọn để tăng hiệu năng."
            }
          ]
        },
        {
          "label": "Storage Auto Scaling",
          "text": "Tính năng <b>tự tăng dung lượng ổ đĩa</b> của DB instance khi sắp đầy, không cần thao tác tay.",
          "list": [
            "RDS tăng dung lượng khi dung lượng trống <b>dưới 10%</b>, tình trạng đó kéo dài ít nhất 5 phút và đã qua 6 giờ kể từ lần thay đổi storage trước.",
            "Giới hạn trên do tham số <b>Maximum storage threshold</b> quyết định."
          ]
        }
      ]
    },
    {
      "title": "Replication và failover",
      "items": [
        {
          "label": "Replication",
          "text": "Việc <b>sao chép liên tục</b> mọi thay đổi dữ liệu từ một database nguồn (primary) sang một hoặc nhiều bản sao.",
          "children": [
            {
              "label": "Replication đồng bộ (synchronous)",
              "text": "Kiểu sao chép mà primary <b>chờ bản sao ghi xong</b> rồi mới báo thành công cho ứng dụng. Mỗi transaction đã xác nhận luôn nằm trên ít nhất 2 node nên không mất dữ liệu khi primary hỏng; đổi lại lệnh ghi chậm hơn một chút."
            },
            {
              "label": "Replication bất đồng bộ (asynchronous)",
              "text": "Kiểu sao chép mà primary <b>báo thành công ngay</b>, thay đổi được gửi sang bản sao sau đó. Lệnh ghi không bị chậm, nhưng bản sao có thể trễ so với primary và phần chưa kịp sao chép sẽ mất nếu primary hỏng."
            },
            {
              "label": "Replication bán đồng bộ (semi-synchronous)",
              "text": "Kiểu sao chép ở giữa hai kiểu trên: primary chỉ chờ <b>ít nhất một</b> bản sao xác nhận đã nhận thay đổi, không chờ tất cả."
            },
            {
              "label": "Replication lag",
              "text": "<b>Độ trễ</b> giữa thời điểm dữ liệu được ghi trên primary và thời điểm nó xuất hiện trên bản sao. Chỉ có ở replication bất đồng bộ; lag càng lớn thì dữ liệu đọc từ bản sao càng cũ."
            }
          ]
        },
        {
          "label": "Failover",
          "text": "Việc <b>chuyển vai trò primary sang một bản sao</b> khi primary gặp sự cố, để database tiếp tục phục vụ."
        },
        {
          "label": "High availability (HA)",
          "text": "Tính sẵn sàng cao: khả năng hệ thống <b>tiếp tục hoạt động khi một thành phần hỏng</b> (một máy chủ hoặc cả một AZ), nhờ có bản dự phòng và failover tự động."
        }
      ]
    },
    {
      "title": "Multi-AZ và Read Replica",
      "items": [
        {
          "label": "Multi-AZ",
          "text": "Kiểu triển khai giữ thêm <b>bản dự phòng (standby) ở AZ khác</b> và tự failover sang đó khi primary hoặc AZ của primary gặp sự cố. Mục đích là high availability.",
          "list": [
            "Standby luôn nằm ở AZ khác trong <b>cùng Region</b>.",
            "Multi-AZ chỉ tăng tính sẵn sàng, <b>không tự scale compute</b> theo tải."
          ],
          "children": [
            {
              "label": "Multi-AZ DB instance",
              "text": "Kiểu Multi-AZ gồm 1 primary và <b>1 standby</b> ở AZ khác, sao chép <b>đồng bộ</b>. Có cho mọi engine.",
              "list": [
                "Khi primary lỗi, RDS tự failover bằng cách <b>đổi DNS</b> của endpoint sang standby. Endpoint giữ nguyên nên ứng dụng không phải đổi cấu hình; failover thường mất 1–2 phút.",
                "Standby <b>không phục vụ đọc</b>, chỉ chờ để thay thế primary.",
                "Dữ liệu sao chép giữa primary và standby <b>không tính phí data transfer</b>."
              ]
            },
            {
              "label": "Multi-AZ DB cluster",
              "text": "Kiểu Multi-AZ gồm 1 writer và <b>2 standby đọc được</b>, đặt ở 3 AZ, sao chép <b>bán đồng bộ</b>. Chỉ có cho <b>MySQL và PostgreSQL</b>.",
              "list": [
                "Failover thường <b>dưới 35 giây</b>.",
                "Hai standby nhận được truy vấn đọc, nên kiểu này vừa cho HA, vừa failover nhanh, vừa thêm khả năng đọc."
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
            }
          ]
        },
        {
          "label": "Read Replica",
          "text": "Một <b>bản sao chỉ đọc</b> của DB instance, nhận dữ liệu từ DB nguồn bằng replication <b>bất đồng bộ</b>. Mục đích là chia bớt truy vấn đọc (ví dụ báo cáo) khỏi DB nguồn.",
          "list": [
            "Mỗi replica có <b>endpoint riêng</b>; ứng dụng phải tự trỏ truy vấn đọc tới replica. Dữ liệu trên replica có thể trễ so với DB nguồn.",
            "Đặt được ở <b>Region khác</b> (Cross-Region Read Replica), nên còn dùng để DR (disaster recovery, khôi phục sau thảm họa) sang Region khác.",
            "<b>Không tự failover</b>: muốn replica thành database độc lập ghi được thì phải <b>promote thủ công</b>.",
            "RDS MySQL, MariaDB, PostgreSQL tạo được tối đa <b>15</b> read replica cho mỗi DB nguồn (tài liệu và đề cũ ghi 5).",
            "Replica được tính tiền như một DB instance thường, cùng mức giá.",
            "Nên dùng <b>cùng instance class và storage</b> với DB nguồn: replica nhỏ hơn không theo kịp lượng ghi, làm <b>replication lag</b> tăng.",
            "Phí data transfer khi sao chép: <b>cùng Region thì miễn phí</b> (kể cả cùng AZ hay khác AZ), <b>khác Region thì mất phí</b>."
          ]
        },
        {
          "type": "table",
          "label": "So sánh Multi-AZ và Read Replica",
          "note": "Multi-AZ để không bị gián đoạn. Read Replica để đọc nhanh hơn.",
          "columns": ["Tiêu chí", "Multi-AZ DB instance", "Multi-AZ DB cluster", "Read Replica"],
          "rows": [
            ["Mục đích", "High availability", "High availability, failover nhanh và thêm khả năng đọc", "Tách truy vấn đọc, báo cáo; DR sang Region khác"],
            ["Bản sao", "1 standby ở AZ khác", "2 standby ở 2 AZ khác (tổng 3 AZ)", "Tối đa 15 replica, cùng AZ, khác AZ hoặc khác Region"],
            ["Replication", "<b>Đồng bộ</b>", "Bán đồng bộ", "<b>Bất đồng bộ</b>, dữ liệu có thể trễ"],
            ["Bản sao phục vụ đọc", "<b>Không</b>", "<b>Có</b>", "<b>Có</b>, qua endpoint riêng"],
            ["Failover", "Tự động, đổi DNS, endpoint giữ nguyên, thường 1–2 phút", "Tự động, thường dưới 35 giây", "Không tự động, phải promote thủ công"],
            ["Engine", "Mọi engine", "Chỉ MySQL và PostgreSQL", "Tối đa 15 replica với MySQL, MariaDB, PostgreSQL"],
            ["Phí data transfer khi sao chép", "Không tính phí", "Không tính phí", "Cùng Region miễn phí, khác Region mất phí"]
          ]
        }
      ]
    },
    {
      "title": "Kết nối",
      "items": [
        {
          "label": "Endpoint",
          "text": "<b>Tên DNS</b> (kèm port) mà ứng dụng dùng để kết nối tới database, thay cho địa chỉ IP. Khi RDS failover, endpoint được trỏ sang instance mới nên ứng dụng không phải đổi cấu hình."
        },
        {
          "label": "RDS Proxy",
          "text": "Dịch vụ <b>proxy được quản lý</b> đứng giữa ứng dụng và database: ứng dụng kết nối tới proxy, proxy giữ và dùng chung các kết nối tới database.",
          "list": [
            "Hữu ích khi số kết nối tăng đột biến, ví dụ với Lambda (mỗi lần chạy mở kết nối mới) và cả EC2 trong Auto Scaling Group.",
            "<b>Giảm thời gian failover</b>: proxy giữ kết nối của ứng dụng và tự chuyển sang instance mới.",
            "Dùng được cho cả RDS và <a href=\"#aurora\">Aurora</a>."
          ],
          "children": [
            {
              "label": "Connection pooling",
              "text": "Kỹ thuật <b>gom kết nối</b>: giữ sẵn một nhóm kết nối tới database và cho nhiều request của ứng dụng dùng lại, thay vì mỗi request mở một kết nối mới. Database chỉ chịu được một số kết nối đồng thời nhất định, nên gom kết nối giúp database không bị quá tải vì số kết nối."
            }
          ]
        }
      ]
    },
    {
      "title": "Backup và snapshot",
      "items": [
        {
          "label": "Automated backup",
          "text": "Bản sao lưu <b>RDS tự chụp hằng ngày</b> trong backup window (khung giờ backup), kèm theo <b>transaction log</b> (nhật ký các thay đổi) được lưu liên tục.",
          "list": [
            "Thời gian giữ (retention) từ <b>1 đến 35 ngày</b>."
          ],
          "children": [
            {
              "label": "Point-in-time restore (PITR)",
              "text": "Khả năng <b>khôi phục database về một thời điểm bất kỳ</b> trong thời gian giữ backup, bằng cách lấy bản backup gần nhất rồi chạy lại transaction log tới thời điểm đó. Kết quả là một <b>DB instance mới</b>, không ghi đè instance đang chạy."
            },
            {
              "label": "Cross-Region Automated Backups",
              "text": "Tính năng <b>sao chép automated backup</b> (snapshot và transaction log) <b>sang Region khác</b>. Tại Region đó vẫn point-in-time restore được, nên dùng cho DR."
            }
          ]
        },
        {
          "label": "Manual snapshot",
          "text": "Bản chụp toàn bộ DB instance <b>do bạn chủ động tạo</b>. Snapshot được giữ tới khi bạn tự xóa, không bị giới hạn 35 ngày.",
          "list": [
            "Copy được sang Region khác.",
            "Snapshot nằm trong S3 <b>do AWS quản lý</b>, không truy cập trực tiếp được như bucket của mình."
          ],
          "children": [
            {
              "label": "Chia sẻ snapshot cho account khác",
              "text": "Manual snapshot <b>share được cho account AWS khác</b>; account đó restore snapshot thành một bản database riêng của họ.",
              "list": [
                "Snapshot mã hóa phải dùng <b>customer managed key</b> (khóa KMS do bạn tạo và quản lý) và phải thêm account kia vào key policy.",
                "Snapshot mã hóa bằng AWS managed key (aws/rds) thì <b>không share được</b>."
              ]
            }
          ]
        }
      ]
    },
    {
      "title": "Bảo mật",
      "items": [
        {
          "label": "Mã hóa at rest",
          "text": "Mã hóa <b>dữ liệu nằm trên đĩa</b> (storage, backup, snapshot) bằng khóa của <a href=\"#kms\">KMS</a> (dịch vụ quản lý khóa mã hóa).",
          "list": [
            "<b>Chỉ bật được khi tạo</b> DB instance.",
            "Cách mã hóa một DB có sẵn chưa mã hóa: tạo snapshot → copy snapshot có bật mã hóa → restore từ bản copy.",
            "<b>Không tạo được encrypted read replica từ DB chưa mã hóa</b>: replica phải cùng trạng thái mã hóa với DB nguồn.",
            "KMS chỉ mã hóa at rest, không bảo vệ dữ liệu trên đường truyền."
          ]
        },
        {
          "label": "Mã hóa in transit",
          "text": "Mã hóa <b>dữ liệu trên đường truyền</b> giữa client và database bằng SSL/TLS. RDS có sẵn chứng chỉ SSL/TLS trên mỗi DB instance; client chỉ cần kết nối bằng SSL/TLS.",
          "list": [
            "Bắt buộc mọi kết nối dùng SSL bằng tham số trong parameter group: PostgreSQL đặt <b>rds.force_ssl = 1</b>, MySQL đặt <b>require_secure_transport</b>."
          ]
        },
        {
          "label": "IAM Database Authentication",
          "text": "Cách <b>đăng nhập database bằng danh tính IAM</b> thay cho password. Có cho MySQL và PostgreSQL.",
          "list": [
            "Thay password bằng <b>authentication token</b>: một chuỗi được ký bằng SigV4 (cách ký request của AWS), chỉ sống <b>15 phút</b>. Nhờ vậy credential là ngắn hạn và quyền được quản lý tập trung qua IAM.",
            "Kết nối bắt buộc dùng SSL.",
            "Lambda hoặc EC2 cần <b>IAM role</b> có quyền <b>rds-db:connect</b>.",
            "Tính năng này chỉ thay cách xác thực, không phải cách bảo vệ data in transit.",
            "Nếu vẫn dùng password thì lưu password trong Secrets Manager (dịch vụ lưu và xoay vòng secret)."
          ]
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
    {"q": "Lambda/EC2 kết nối RDS bằng <b>credential ngắn hạn</b>", "a": "<b>IAM DB Authentication</b> + IAM role. Loại tự viết rotation lấy từ SSM, đặt Lambda trong VPC, siết SG."},
    {"q": "Đáp án đổi storage RDS sang <b>Magnetic</b> để tăng hiệu năng", "a": "sai. Magnetic chỉ còn để tương thích ngược; tăng hiệu năng I/O thì chọn gp3 hoặc Provisioned IOPS (io1/io2)."},
    {"q": "DB cần <b>tự scale compute</b> theo tải, đáp án đưa ra RDS Multi-AZ", "a": "sai. Multi-AZ chỉ để HA, không tự scale compute; DB tự scale theo tải → <b>Aurora Serverless v2</b>."}
  ],
  "compare": [
    {"name": "Aurora", "diff": "Hiệu năng cao hơn, lưu trữ tự co giãn, failover nhanh hơn; chỉ tương thích MySQL/PostgreSQL."},
    {"name": "DynamoDB", "diff": "NoSQL, serverless, scale gần như không giới hạn, không hỗ trợ join như SQL."}
  ]
});
