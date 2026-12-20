// EBS — Amazon Elastic Block Store. Schema: xem data/README.md
SAA.add("service", {
  "id": "ebs",
  "name": "EBS",
  "fullName": "Amazon Elastic Block Store",
  "priority": 3,
  "summary": "Dịch vụ block storage (lưu trữ dạng khối) của AWS: cung cấp các volume, tức ổ đĩa mạng gắn vào EC2 instance, dữ liệu tồn tại độc lập với instance nên vẫn còn khi stop instance. Mỗi volume nằm trong một AZ và được sao lưu bằng snapshot.",
  "sections": [
    {
      "title": "Khái niệm nền",
      "items": [
        {
          "label": "Block storage",
          "text": "Kiểu lưu trữ chia dữ liệu thành các <b>khối (block) có kích thước cố định</b> và đưa cho hệ điều hành dưới dạng một <b>ổ đĩa thô</b>. Hệ điều hành tự format ổ đó bằng một file system (ext4, XFS, NTFS...) rồi mới lưu file lên.",
          "list": [
            "Đọc và sửa được từng block riêng lẻ, nên phù hợp làm ổ boot của hệ điều hành và ổ dữ liệu của database.",
            "Khác với <b>file storage</b> (lưu file và thư mục, nhiều máy cùng mount qua mạng, ví dụ <a href=\"#efs-fsx\">EFS</a>) và <b>object storage</b> (lưu từng object, truy cập qua API, ví dụ <a href=\"#s3\">S3</a>)."
          ]
        },
        {
          "label": "Chỉ số hiệu năng của ổ đĩa",
          "children": [
            {
              "label": "IOPS",
              "text": "<b>Input/Output Operations Per Second</b>: số thao tác đọc hoặc ghi mà ổ đĩa thực hiện được trong một giây. Là chỉ số quan trọng với tải <b>truy cập ngẫu nhiên</b>, gồm nhiều thao tác nhỏ ở các vị trí khác nhau trên ổ, ví dụ database."
            },
            {
              "label": "Throughput",
              "text": "Lượng dữ liệu ổ đĩa đọc hoặc ghi được trong một giây, tính bằng <b>MB/s</b>. Là chỉ số quan trọng với tải <b>đọc ghi tuần tự</b>, tức đọc ghi liên tục các file lớn, ví dụ big data, log, data warehouse."
            },
            {
              "label": "Latency",
              "text": "Độ trễ, tức thời gian ổ đĩa cần để hoàn thành một thao tác đọc hoặc ghi, thường tính bằng mili giây (ms)."
            },
            {
              "label": "Burst",
              "text": "Khả năng <b>tạm thời chạy vượt mức hiệu năng nền</b> trong một khoảng thời gian ngắn, sau đó quay về mức nền."
            }
          ]
        }
      ]
    },
    {
      "title": "Volume",
      "items": [
        {
          "label": "EBS volume",
          "text": "Một <b>ổ đĩa mạng</b> do EBS cung cấp, gắn (attach) vào EC2 instance để dùng như ổ cứng. Volume nối với instance qua mạng chứ không nằm trong máy chủ vật lý chạy instance, nên dữ liệu tồn tại độc lập với instance.",
          "list": [
            "Dữ liệu <b>vẫn còn khi stop instance</b>.",
            "Volume gắn với <b>1 AZ</b> và chỉ gắn được vào instance ở cùng AZ đó. Muốn chuyển sang AZ hoặc Region khác thì đi qua <b>snapshot</b>.",
            "Một volume chỉ gắn vào <b>một instance</b> tại một thời điểm; ngoại lệ duy nhất là Multi-Attach."
          ],
          "children": [
            {
              "label": "Root volume",
              "text": "Volume chứa hệ điều hành mà instance dùng để boot. Mặc định root volume <b>bị xóa khi terminate instance</b>, do thuộc tính <b>DeleteOnTermination</b> được bật sẵn."
            },
            {
              "label": "Multi-Attach",
              "text": "Tính năng cho phép <b>gắn một volume vào nhiều EC2 instance cùng lúc</b>. Đây là ngoại lệ duy nhất cho quy tắc \"một EBS volume chỉ gắn vào một instance\".",
              "list": [
                "Chỉ có ở <b>io1/io2</b> (gp3, st1, sc1 không có).",
                "Mọi instance phải ở <b>cùng AZ</b> với volume.",
                "Tối đa <b>16</b> instance, và phải là instance Nitro.",
                "Phải dùng <b>cluster-aware file system</b> (file system được thiết kế cho nhiều máy cùng ghi), vì ext4/XFS thông thường sẽ hỏng dữ liệu khi nhiều máy cùng ghi."
              ]
            }
          ]
        },
        {
          "label": "EBS encryption",
          "text": "Tính năng mã hóa volume bằng key của <b>KMS</b> (Key Management Service, dịch vụ quản lý key mã hóa).",
          "list": [
            "Một volume mã hóa thì được mã hóa ở cả bốn chỗ: dữ liệu <b>at rest</b> (dữ liệu nằm trên ổ), dữ liệu <b>truyền giữa volume và instance</b>, mọi <b>snapshot</b> tạo từ volume, và mọi volume tạo từ các snapshot đó.",
            "Việc mã hóa chạy trên host EC2, ứng dụng không phải làm gì.",
            "Có thể bật <b>mã hóa mặc định</b> cho cả Region."
          ]
        },
        {
          "label": "Cách tính phí lưu trữ",
          "text": "EBS tính phí theo <b>dung lượng đã provision</b> (dung lượng đăng ký khi tạo volume), không theo dung lượng thực dùng: ổ 100 GB chỉ chứa 1 GB vẫn trả tiền cho 100 GB.",
          "list": [
            "S3 và EFS thì tính theo dung lượng dùng thực tế.",
            "Giá tham khảo mỗi GB-tháng: S3 Standard ~$0,023 < EBS gp2 ~$0,10 < EFS Standard ~$0,30."
          ]
        }
      ]
    },
    {
      "title": "Loại volume",
      "items": [
        {
          "label": "Volume SSD",
          "text": "Nhóm volume chạy trên ổ SSD, thiết kế cho tải <b>truy cập ngẫu nhiên</b>; hiệu năng đo bằng <b>IOPS</b>. Làm được ổ boot.",
          "children": [
            {
              "label": "gp3",
              "text": "Volume SSD <b>general purpose</b> (đa dụng) thế hệ hiện tại, là lựa chọn mặc định cho đa số tải: ổ boot, web, database vừa và nhỏ.",
              "list": [
                "Luôn có sẵn <b>3.000 IOPS và 125 MB/s</b> ở mọi dung lượng.",
                "IOPS <b>không phụ thuộc dung lượng</b>: mua thêm IOPS và throughput riêng mà không cần tăng dung lượng.",
                "Tối đa 16.000 IOPS (hiện nay: 80.000).",
                "Giá mỗi GB rẻ hơn gp2."
              ]
            },
            {
              "label": "gp2",
              "text": "Volume SSD general purpose <b>thế hệ cũ</b>, đã được gp3 thay thế.",
              "list": [
                "IOPS tính theo dung lượng: <b>3 IOPS mỗi GB</b>, tối thiểu 100, tối đa 16.000. Ví dụ ổ 100 GB chỉ có mức nền 300 IOPS.",
                "Ổ dưới 1 TB burst được lên 3.000 IOPS.",
                "Muốn thêm IOPS thì phải mua thêm dung lượng."
              ]
            },
            {
              "label": "io1 và io2",
              "text": "Volume SSD <b>Provisioned IOPS</b>: bạn đặt trước số IOPS cần dùng và được đảm bảo mức đó. Thiết kế cho database quan trọng cần IOPS cao và ổn định. Là nhóm đắt nhất.",
              "list": [
                "<b>io1</b>: tối đa 64.000 IOPS (50 IOPS mỗi GB), 1.000 MB/s.",
                "<b>io2 Block Express</b>: tối đa 256.000 IOPS (1.000 IOPS mỗi GB), độ trễ <b>dưới 1 ms</b> (sub-millisecond latency).",
                "io2 có độ bền (durability) <b>99,999%</b>; các loại khác khoảng 99,8–99,9%.",
                "Có <b>Multi-Attach</b>: gắn một ổ vào nhiều EC2 trong cùng AZ."
              ]
            }
          ]
        },
        {
          "label": "Volume HDD",
          "text": "Nhóm volume chạy trên ổ đĩa cơ (HDD), thiết kế cho tải <b>đọc ghi tuần tự</b> file lớn; hiệu năng đo bằng <b>throughput</b>. IOPS thấp nên không hợp với database, và <b>không làm ổ boot được</b>.",
          "children": [
            {
              "label": "st1",
              "text": "Volume HDD <b>Throughput Optimized</b>, tối ưu throughput cho dữ liệu đọc ghi tuần tự và thường xuyên: big data, log, data warehouse. Throughput tối đa 500 MB/s, tối đa 500 IOPS."
            },
            {
              "label": "sc1",
              "text": "Volume HDD <b>Cold</b>, dành cho dữ liệu ít truy cập cần chi phí thấp nhất. Throughput tối đa 250 MB/s, tối đa 250 IOPS. Là loại <b>rẻ nhất</b> trong các loại EBS."
            }
          ]
        },
        {
          "type": "table",
          "label": "So sánh các loại volume",
          "note": "SSD cho truy cập ngẫu nhiên (tính bằng IOPS), HDD cho đọc ghi tuần tự file lớn (tính bằng throughput).",
          "columns": ["Loại", "Hiệu năng", "Thiết kế cho", "Điểm riêng"],
          "rows": [
            ["gp3 (SSD)", "Sẵn 3.000 IOPS và 125 MB/s ở mọi dung lượng; mua thêm IOPS, throughput riêng. Tối đa 16.000 IOPS (hiện nay: 80.000).", "Đa số tải: ổ boot, web, database vừa và nhỏ.", "IOPS <b>không phụ thuộc dung lượng</b>, giá mỗi GB rẻ hơn gp2."],
            ["gp2 (SSD)", "<b>3 IOPS mỗi GB</b>, tối thiểu 100, tối đa 16.000. Ổ dưới 1 TB burst được lên 3.000.", "Giống gp3, nhưng là thế hệ cũ.", "Muốn thêm IOPS phải mua thêm dung lượng."],
            ["io1 / io2 (SSD)", "Đặt trước số IOPS và được đảm bảo. io1 tối đa 64.000 IOPS, 1.000 MB/s. io2 Block Express tối đa 256.000 IOPS, độ trễ dưới 1 ms.", "Database quan trọng cần IOPS cao và ổn định.", "Đắt nhất. Có <b>Multi-Attach</b>. io2 có độ bền 99,999%."],
            ["st1 (HDD)", "Tối đa 500 MB/s, tối đa 500 IOPS.", "Big data, log, data warehouse: đọc ghi tuần tự, thường xuyên.", "Không làm ổ boot được. IOPS thấp, không hợp với database."],
            ["sc1 (HDD)", "Tối đa 250 MB/s, tối đa 250 IOPS.", "Dữ liệu ít truy cập, cần chi phí thấp nhất.", "Rẻ nhất trong các loại EBS. Không làm ổ boot được."]
          ]
        }
      ]
    },
    {
      "title": "Snapshot",
      "items": [
        {
          "label": "Snapshot",
          "text": "Bản <b>sao lưu tại một thời điểm</b> (point-in-time) của một EBS volume, do AWS lưu trên S3. Từ một snapshot tạo được volume mới chứa đúng dữ liệu của thời điểm đó.",
          "list": [
            "Snapshot là <b>incremental</b>: lần sau chỉ lưu những block đã thay đổi so với snapshot trước.",
            "Snapshot thuộc về Region chứ không thuộc một AZ, nên từ snapshot tạo được volume ở <b>AZ khác</b>; snapshot cũng <b>copy được sang Region khác</b>. Đây là cách chuyển một volume sang AZ hoặc Region khác.",
            "Snapshot của volume mã hóa thì cũng được mã hóa. Khi copy một snapshot chưa mã hóa, có thể bật mã hóa cho bản copy."
          ],
          "children": [
            {
              "label": "Data Lifecycle Manager",
              "text": "Dịch vụ <b>tự động tạo và xóa snapshot theo lịch</b> do bạn định nghĩa, thay cho việc tự viết script."
            },
            {
              "label": "Fast Snapshot Restore (FSR)",
              "text": "Tùy chọn của snapshot giúp volume tạo từ snapshot đó đạt <b>full performance ngay</b>, không cần initialize.",
              "list": [
                "Bình thường, volume tạo từ snapshot được <b>lazy load</b> từ S3: block nào được đọc lần đầu thì lúc đó mới tải về, nên lần đọc đầu chậm.",
                "Bật theo <b>từng snapshot và từng AZ</b>, tính phí theo giờ."
              ]
            },
            {
              "label": "Recycle Bin",
              "text": "Tính năng <b>giữ lại snapshot và AMI đã bị xóa</b> trong một thời gian để khôi phục được khi xóa nhầm.",
              "list": [
                "Hoạt động theo <b>retention rule</b>: áp dụng theo tag hoặc cho mọi snapshot/AMI trong Region, thời gian giữ từ 1 ngày đến 1 năm.",
                "Snapshot bị xóa nằm trong Recycle Bin và khôi phục được trong thời gian đó; hết hạn thì bị xóa vĩnh viễn."
              ]
            }
          ]
        }
      ]
    }
  ],
  "tips": [
    {"q": "Database cần IOPS cao, ổn định", "a": "<b>io2/io1</b>."},
    {
      "q": "Trên 16.000 IOPS, “sub-millisecond latency”, “99.999% durability”, “mission-critical”",
      "a": "<b>io2 Block Express</b>."
    },
    {"q": "Tối ưu chi phí ổ SSD thông thường", "a": "<b>gp3</b>."},
    {"q": "Ổ gp2 nhỏ thiếu IOPS, không muốn tăng dung lượng", "a": "chuyển sang <b>gp3</b>."},
    {
      "q": "Ổ io1 chiếm phần lớn chi phí nhưng dùng ít, chỉ thỉnh thoảng burst",
      "a": "đổi sang <b>gp2/gp3</b>. Loại thu nhỏ EC2."
    },
    {"q": "Đọc ghi tuần tự file lớn, thường xuyên, chi phí thấp", "a": "<b>st1</b>."},
    {
      "q": "So giá lưu trữ mỗi GB",
      "a": "<b>S3 Standard < EBS gp2 < EFS Standard</b>; EBS trả theo dung lượng provision."
    },
    {"q": "Ổ đĩa dùng chung cho nhiều instance ở nhiều AZ", "a": "<b>EFS</b>, không phải EBS."},
    {
      "q": "App EC2 chạy nhiều AZ cần kho tài liệu HA, trả về ngay",
      "a": "<b>EBS chỉ làm root</b>, tài liệu lưu trên <b>S3</b>. Loại snapshot EBS dựng ở AZ khác, S3 Glacier, Instance Store dùng chung."
    },
    {
      "q": "Nhiều instance cùng AZ đọc ghi đồng thời một block volume",
      "a": "<b>io1/io2 Multi-Attach</b>."
    },
    {
      "q": "Mã hóa volume chưa mã hóa có sẵn",
      "a": "snapshot → <b>copy snapshot có bật mã hóa</b> → tạo volume mới."
    },
    {
      "q": "Thường xuyên clone production sang test, test cần I/O cao ngay, không ảnh hưởng production",
      "a": "snapshot + <b>Fast Snapshot Restore</b>. Loại Multi-Attach."
    },
    {
      "q": "Xóa nhầm snapshot, cần khôi phục được mà snapshot cũ vẫn tự hết hạn, ít công nhất",
      "a": "<b>Recycle Bin retention rule</b>. Loại IAM deny DeleteSnapshot (chặn luôn việc dọn snapshot hết hạn), <b>AWS Backup Vault Lock</b> (chỉ khóa recovery point do AWS Backup tạo, không bảo vệ snapshot tạo bằng script hay Data Lifecycle Manager), Lambda + Glacier."
    }
  ],
  "compare": [
    {
      "name": "Instance Store",
      "diff": "Nhanh hơn (ổ NVMe cục bộ, không qua mạng) và đã gồm trong giá instance, nhưng mất dữ liệu khi stop/terminate. Dữ liệu tạm, scratch, tạo lại được → Instance Store; cần bền vững, mission-critical → io2."
    },
    {"name": "EFS", "diff": "Dùng chung cho nhiều EC2 trên nhiều AZ, tự co giãn dung lượng."}
  ]
});
