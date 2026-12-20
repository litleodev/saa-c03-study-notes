// Aurora — Amazon Aurora. Schema: xem data/README.md
SAA.add("service", {
  "id": "aurora",
  "name": "Aurora",
  "fullName": "Amazon Aurora",
  "priority": 3,
  "summary": "Database quan hệ do AWS tự xây dựng, tương thích MySQL và PostgreSQL, hiệu năng cao. Aurora tách các DB instance (compute) khỏi một tầng lưu trữ phân tán trên 3 AZ, nhờ đó storage tự co giãn, replica gần như không trễ và failover nhanh.",
  "sections": [
    {
      "title": "Cluster và storage",
      "items": [
        {
          "label": "Aurora",
          "text": "Một <b>DB engine quan hệ do AWS phát triển</b>, chạy trong họ dịch vụ <a href=\"#rds\">RDS</a> và <b>tương thích với MySQL hoặc PostgreSQL</b>: ứng dụng đang dùng MySQL/PostgreSQL kết nối tới Aurora mà gần như không phải sửa code.",
          "list": [
            "Các khái niệm chung như relational database, replication, failover, endpoint, snapshot, mã hóa được định nghĩa ở trang <a href=\"#rds\">RDS</a>. Trang này chỉ nêu những điểm Aurora làm khác."
          ]
        },
        {
          "label": "Aurora DB cluster",
          "text": "Đơn vị triển khai của Aurora, gồm <b>một cluster volume</b> (tầng lưu trữ) và <b>một hoặc nhiều DB instance</b> (tầng compute) cùng đọc ghi trên volume đó.",
          "children": [
            {
              "label": "Writer instance (primary)",
              "text": "DB instance duy nhất trong cluster <b>nhận lệnh ghi</b>; nó cũng phục vụ đọc được."
            },
            {
              "label": "Reader instance (Aurora Replica)",
              "text": "DB instance <b>chỉ phục vụ đọc</b>, dùng chung cluster volume với writer. Xem mục Aurora Replica bên dưới."
            }
          ]
        },
        {
          "label": "Cluster volume",
          "text": "<b>Ổ lưu trữ ảo dùng chung</b> của cả cluster, trải trên 3 AZ; mọi DB instance trong cluster đều đọc ghi trên cùng volume này.",
          "list": [
            "Dữ liệu được lưu thành <b>6 bản sao trên 3 AZ</b>.",
            "Storage <b>tự tăng</b> theo lượng dữ liệu, tới 128 TB (hiện nay: tới 256 TiB từ Aurora MySQL 3.10 / PostgreSQL 17.5, 16.9, 15.13 trở lên).",
            "Aurora tự quản lý IOPS, không chọn loại ổ gp2/io1/Magnetic như RDS."
          ]
        },
        {
          "label": "Cấu hình storage",
          "text": "Cách tính phí storage và I/O của cluster. Aurora có hai cấu hình.",
          "children": [
            {
              "label": "Aurora Standard",
              "text": "Cấu hình tính phí theo <b>dung lượng storage cộng với số thao tác I/O</b>. Hợp với tải I/O thấp hoặc vừa."
            },
            {
              "label": "Aurora I/O-Optimized",
              "text": "Cấu hình <b>không tính phí I/O</b>, đổi lại giá storage và compute cao hơn, nên chi phí dễ đoán. Hợp khi I/O chiếm trên khoảng 25% hóa đơn Aurora: tiết kiệm tới 40%."
            },
            {
              "type": "table",
              "label": "So sánh Aurora Standard và Aurora I/O-Optimized",
              "columns": ["Tiêu chí", "Aurora Standard", "Aurora I/O-Optimized"],
              "rows": [
                ["Tính phí", "Trả tiền storage + theo số I/O", "Không tính phí I/O; giá storage và compute cao hơn"],
                ["Chi phí", "Thay đổi theo lượng I/O", "Dễ đoán"],
                ["Hợp khi", "Tải I/O thấp hoặc vừa", "I/O chiếm trên ~25% hóa đơn: tiết kiệm tới 40%"]
              ]
            }
          ]
        }
      ]
    },
    {
      "title": "Aurora Replica, failover và endpoint",
      "items": [
        {
          "label": "Aurora Replica",
          "text": "Một <b>reader instance</b> trong cluster: DB instance chỉ đọc, dùng chung cluster volume với writer. Tương ứng với Read Replica của <a href=\"#rds\">RDS</a> nhưng không giữ bản dữ liệu riêng.",
          "list": [
            "Mỗi cluster có tối đa <b>15 Aurora Replica</b>.",
            "Aurora Replica ở AZ khác <b>vừa phục vụ đọc</b> (qua reader endpoint) <b>vừa là đích failover</b>.",
            "Aurora không có sẵn lớp cache kiểu read-through; muốn cache thì đặt thêm <a href=\"#elasticache\">ElastiCache</a>."
          ],
          "children": [
            {
              "label": "Replica lag",
              "text": "Độ trễ dữ liệu trên Aurora Replica so với writer. Vì Aurora Replica đọc <b>chung cluster volume</b> với writer chứ không phải chạy lại binlog (nhật ký thay đổi của MySQL), lag chỉ khoảng vài chục ms, thường dưới 100 ms. RDS MySQL Read Replica sao chép bất đồng bộ qua binlog nên lag có thể lên vài giây khi tải cao."
            },
            {
              "type": "table",
              "label": "So sánh Aurora Replica và RDS Read Replica",
              "columns": ["Tiêu chí", "Aurora Replica", "RDS Read Replica (MySQL)"],
              "rows": [
                ["Dữ liệu", "Dùng chung cluster volume với writer", "Bản dữ liệu riêng, sao chép bất đồng bộ qua binlog"],
                ["Replica lag", "Vài chục ms, thường dưới 100 ms", "Có thể vài giây khi tải cao"],
                ["Số lượng tối đa", "15", "15"],
                ["Failover", "Là đích failover tự động", "Không tự failover, phải promote thủ công"]
              ]
            }
          ]
        },
        {
          "label": "Failover",
          "text": "Khi writer lỗi, Aurora <b>tự đưa một Aurora Replica lên làm writer</b>; thường mất dưới 30 giây.",
          "list": [
            "Aurora <b>không có standby instance</b> riêng như RDS Multi-AZ: chính Aurora Replica ở AZ khác đóng vai trò dự phòng.",
            "Replica nào được chọn do <b>failover priority tier</b> (mức ưu tiên failover gán cho từng replica) quyết định."
          ]
        },
        {
          "label": "Endpoint",
          "text": "Tên DNS mà ứng dụng dùng để kết nối tới cluster. Ứng dụng kết nối qua endpoint thay vì trỏ vào từng instance, nên failover xong không phải đổi cấu hình. Aurora có 4 loại endpoint.",
          "children": [
            {
              "label": "Cluster endpoint (writer endpoint)",
              "text": "Endpoint luôn trỏ tới <b>instance đang làm primary</b>, dùng để ghi dữ liệu. Sau failover nó tự trỏ sang primary mới."
            },
            {
              "label": "Reader endpoint",
              "text": "Endpoint <b>chia kết nối ra các Aurora Replica</b>, dùng cho truy vấn đọc thông thường. Cân bằng theo <b>kết nối</b>, không theo từng câu truy vấn."
            },
            {
              "label": "Custom endpoint",
              "text": "Endpoint trỏ tới <b>một nhóm instance do bạn chọn</b>. Thường dùng để dành riêng vài replica cấu hình lớn cho báo cáo, để báo cáo nặng không ảnh hưởng người dùng chính."
            },
            {
              "label": "Instance endpoint",
              "text": "Endpoint trỏ tới <b>đúng một instance cụ thể</b>, dùng để kiểm tra, chẩn đoán lỗi. Instance hỏng thì endpoint không tự chuyển, nên không nên dùng cho ứng dụng."
            },
            {
              "type": "table",
              "label": "So sánh các loại endpoint",
              "columns": ["Endpoint", "Trỏ tới đâu", "Dùng cho", "Đặc điểm"],
              "rows": [
                ["Cluster (writer)", "Instance đang làm primary.", "Ghi dữ liệu.", "Tự trỏ sang primary mới sau failover."],
                ["Reader", "Chia kết nối ra các Aurora Replica.", "Truy vấn đọc thông thường.", "Cân bằng theo <b>kết nối</b>, không theo từng câu truy vấn."],
                ["Custom", "Nhóm instance do bạn chọn.", "Dành riêng vài replica cấu hình lớn cho báo cáo.", "Báo cáo nặng không ảnh hưởng người dùng chính."],
                ["Instance", "Đúng một instance cụ thể.", "Kiểm tra, chẩn đoán lỗi.", "Instance hỏng thì không tự chuyển, không nên dùng cho ứng dụng."]
              ]
            }
          ]
        }
      ]
    },
    {
      "title": "Tự scale",
      "items": [
        {
          "label": "Aurora Auto Scaling",
          "text": "Tính năng <b>tự thêm hoặc bớt Aurora Replica</b> theo CPU hoặc số kết nối, tức scale khả năng đọc theo chiều ngang. Chạy trên nền Application Auto Scaling (dịch vụ auto scaling chung của AWS)."
        },
        {
          "label": "Aurora Serverless v2",
          "text": "Kiểu DB instance <b>tự tăng giảm capacity theo tải</b> mà không gián đoạn, thay vì chạy một instance class cố định (provisioned). Trả tiền theo capacity thực dùng; thiết kế cho tải không đều hoặc khó đoán.",
          "list": [
            "Hỗ trợ Multi-AZ: reader ở AZ khác làm đích failover.",
            "Dùng chung một cluster với provisioned instance được.",
            "Có thể scale về <b>0 ACU</b> khi không có tải."
          ],
          "children": [
            {
              "label": "ACU (Aurora Capacity Unit)",
              "text": "<b>Đơn vị đo capacity</b> của Aurora Serverless, mỗi ACU gồm khoảng 2 GiB bộ nhớ cùng CPU và network tương ứng. Bạn đặt mức ACU tối thiểu và tối đa, Aurora tự scale trong khoảng đó."
            }
          ]
        }
      ]
    },
    {
      "title": "Backup, khôi phục và bản sao",
      "items": [
        {
          "label": "Automated backup",
          "text": "Bản sao lưu Aurora <b>tự thực hiện liên tục</b> cho cluster volume, cho phép point-in-time restore (khôi phục về một thời điểm, xem <a href=\"#rds\">RDS</a>).",
          "list": [
            "Chạy liên tục và incremental (chỉ lưu phần thay đổi) ở storage layer nên <b>không ảnh hưởng hiệu năng</b>.",
            "Restore được tới thời điểm cách hiện tại khoảng 5 phút.",
            "Restore tạo ra <b>cluster mới</b>, không ghi đè cluster đang chạy. Dùng để khôi phục dữ liệu hoặc tạo DB dev từ prod."
          ]
        },
        {
          "label": "Backtrack",
          "text": "Tính năng <b>tua ngược database về một thời điểm cũ ngay trên cluster hiện tại</b>, thời gian thực hiện tính bằng phút.",
          "list": [
            "Chỉ có ở <b>Aurora MySQL</b>.",
            "<b>Không tạo cluster mới</b>, khác với point-in-time restore."
          ]
        },
        {
          "label": "Database Cloning",
          "text": "Tính năng <b>tạo nhanh một cluster bản sao</b> từ cluster đang có. Ban đầu bản sao dùng chung dữ liệu với bản gốc và chỉ lưu thêm phần thay đổi, nên tạo nhanh và ít tốn dung lượng. Thường dùng để test với dữ liệu production mà không ảnh hưởng bản gốc.",
          "children": [
            {
              "label": "Copy-on-write",
              "text": "Cơ chế đứng sau cloning: bản gốc và bản sao <b>trỏ chung tới cùng dữ liệu</b>; chỉ khi một bên sửa một phần dữ liệu thì phần đó mới được chép ra riêng."
            }
          ]
        },
        {
          "type": "table",
          "label": "So sánh các cách khôi phục và tạo bản sao",
          "columns": ["Cách", "Cách hoạt động", "Dùng cho", "Đặc điểm"],
          "rows": [
            ["<b>Automated backup</b> (point-in-time restore)", "Chạy liên tục và incremental ở storage layer nên <b>không ảnh hưởng hiệu năng</b>; restore tới thời điểm cách hiện tại khoảng 5 phút.", "Khôi phục dữ liệu; tạo DB dev từ prod.", "Restore tạo ra <b>cluster mới</b>."],
            ["Backtrack", "Tua ngược database về thời điểm cũ ngay trên cluster hiện tại, tính bằng phút.", "Quay lại nhanh tại chỗ.", "Chỉ có ở Aurora MySQL. Không tạo cluster mới (khác point-in-time restore)."],
            ["Database Cloning", "Tạo bản sao nhanh vì ban đầu dùng chung dữ liệu với bản gốc, chỉ lưu thêm phần thay đổi (copy-on-write).", "Test với dữ liệu production mà không ảnh hưởng bản gốc.", "Nhanh, ít tốn dung lượng."]
          ]
        }
      ]
    },
    {
      "title": "Nhiều Region và DR",
      "items": [
        {
          "label": "RPO và RTO",
          "text": "Hai chỉ số đo mức chịu đựng khi có thảm họa: <b>RPO</b> là lượng dữ liệu tối đa chấp nhận mất (tính bằng thời gian), <b>RTO</b> là thời gian tối đa chấp nhận gián đoạn. Định nghĩa đầy đủ và bảng so sánh ở <a href=\"#dr\">Disaster Recovery</a>."
        },
        {
          "label": "Aurora Global Database",
          "text": "Một database Aurora <b>trải trên nhiều Region</b>: một primary Region nhận lệnh ghi, các Region phụ (secondary) nhận bản sao chỉ đọc. Dùng để người dùng ở xa đọc với độ trễ thấp và để DR sang Region khác.",
          "list": [
            "Sao chép sang tối đa 5 Region phụ (hiện nay: tối đa 10; mỗi Region phụ thêm vào làm primary bớt 1 Aurora Replica).",
            "Độ trễ sao chép thường <b>dưới 1 giây</b>; RTO khoảng dưới 1 phút."
          ],
          "children": [
            {
              "label": "Write forwarding",
              "text": "Tính năng cho <b>Region phụ nhận lệnh ghi rồi chuyển tiếp về writer ở primary Region</b>. Vẫn chỉ 1 Region thật sự ghi, không phải multi-active (nhiều Region cùng ghi) như DynamoDB Global Tables."
            },
            {
              "label": "Switchover",
              "text": "Thao tác <b>chủ động đổi primary Region</b> sang một Region phụ khi bảo trì hoặc diễn tập. Aurora chờ Region phụ bắt kịp rồi mới chuyển nên <b>RPO = 0</b>."
            },
            {
              "label": "Failover",
              "text": "Thao tác <b>chuyển primary sang Region phụ khi Region chính gặp sự cố</b>. Có thể mất phần dữ liệu chưa kịp sao chép, cỡ vài giây."
            },
            {
              "type": "table",
              "label": "So sánh switchover và failover",
              "note": "Cả hai do Aurora quản lý (managed), không phải tự dựng lại topology.",
              "columns": ["Tiêu chí", "Switchover", "Failover"],
              "rows": [
                ["Thời điểm dùng", "Chủ động: bảo trì, diễn tập", "Region chính gặp sự cố"],
                ["Mất dữ liệu", "Không (RPO = 0)", "Có thể mất phần chưa kịp sao chép, cỡ vài giây"]
              ]
            }
          ]
        },
        {
          "label": "Cross-Region read replica",
          "text": "Một <b>Read Replica của cluster đặt ở Region khác</b>, có ở Aurora MySQL, sao chép logic qua binlog. Dùng để scale đọc cho người dùng ở Region khác.",
          "list": [
            "So với Global Database: độ trễ sao chép cao hơn và khi DR phải tự promote, trong khi Global Database cho độ trễ thấp nhất và có failover được quản lý."
          ]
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
    {"text": "Aurora <b>multi-master</b> đã bị ngừng, gặp trong đáp án thì loại."},
    {"q": "Vì sao các cách tự dựng DR cho Aurora kém Global Database", "a": "đều nhiều vận hành hơn hoặc RPO lớn hơn: <b>DMS</b> replicate liên tục là công cụ migration, failover thủ công; <b>cross-Region read replica</b> phải tự promote; <b>Lambda export/import snapshot</b> định kỳ không gần real-time."},
    {"q": "Aurora cần bản sao ở Region khác với độ trễ thấp nhất hoặc để DR", "a": "<b>Aurora Global Database</b>. Cross-Region read replica (Aurora MySQL) chỉ để scale đọc cho người dùng ở Region khác."}
  ],
  "compare": [
    {"name": "RDS", "diff": "Hỗ trợ nhiều engine hơn (Oracle, SQL Server...), rẻ hơn với tải nhỏ."}
  ]
});
