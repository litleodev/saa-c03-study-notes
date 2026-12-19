// EBS — Amazon Elastic Block Store. Schema: xem data/README.md
SAA.add("service", {
  "id": "ebs",
  "name": "EBS",
  "fullName": "Amazon Elastic Block Store",
  "priority": 3,
  "summary": "Ổ đĩa mạng (block storage) gắn vào EC2, gắn với một AZ, dữ liệu vẫn còn khi stop instance.",
  "sections": [
    {
      "title": "Nền tảng: phạm vi AZ, loại volume, chi phí",
      "items": [
        {
          "label": "Phạm vi",
          "text": "Gắn với <b>1 AZ</b>. Muốn chuyển sang AZ hoặc region khác thì dùng <b>snapshot</b> (copy được sang region khác)."
        },
        {"label": "Root volume", "text": "Mặc định root volume bị xóa khi terminate (DeleteOnTermination)."},
        {
          "type": "table",
          "label": "Loại volume",
          "note": "SSD cho truy cập ngẫu nhiên (tính bằng IOPS), HDD cho đọc ghi tuần tự file lớn (tính bằng throughput).",
          "columns": ["Loại", "Đặc điểm", "Dùng khi", "Phân biệt"],
          "rows": [
            ["gp3 (SSD)", "Luôn có sẵn 3.000 IOPS và 125 MB/s ở mọi dung lượng; mua thêm IOPS, throughput riêng. Tối đa 16.000 IOPS (hiện nay: 80.000).", "Mặc định cho đa số: ổ boot, web, database vừa và nhỏ.", "IOPS <b>không phụ thuộc dung lượng</b>, giá mỗi GB rẻ hơn gp2."],
            ["gp2 (SSD)", "IOPS tính theo dung lượng: <b>3 IOPS mỗi GB</b>, tối thiểu 100, tối đa 16.000. Ổ dưới 1 TB burst được lên 3.000.", "Đời cũ, nên chuyển sang gp3.", "Muốn thêm IOPS phải mua thêm dung lượng. Ví dụ ổ 100 GB chỉ có mức nền 300 IOPS."],
            ["io1 / io2 (SSD)", "Đặt trước số IOPS và được đảm bảo. io1 tối đa 64.000 IOPS (50 IOPS/GB), 1.000 MB/s. io2 Block Express tối đa 256.000 IOPS (1.000 IOPS/GB).", "Database quan trọng cần IOPS cao và ổn định. io2 Block Express có độ trễ <b>dưới 1 ms</b> (sub-millisecond latency).", "Đắt nhất. Có <b>Multi-Attach</b>: gắn một ổ vào nhiều EC2 trong cùng AZ. io2 có độ bền 99,999% (các loại khác khoảng 99,8–99,9%)."],
            ["st1 (HDD)", "Tối ưu throughput, tối đa 500 MB/s, tối đa 500 IOPS.", "Big data, log, data warehouse: đọc ghi tuần tự, thường xuyên.", "Không làm ổ boot được. IOPS thấp, không hợp với database."],
            ["sc1 (HDD)", "Throughput tối đa 250 MB/s, tối đa 250 IOPS.", "Dữ liệu ít truy cập, cần chi phí thấp nhất.", "Rẻ nhất trong các loại EBS. Không làm ổ boot được."]
          ]
        },
        {
          "label": "Cách tính phí lưu trữ",
          "text": "EBS tính theo <b>dung lượng đã provision</b> (ổ 100 GB chứa 1 GB vẫn trả 100 GB); S3 và EFS tính theo dung lượng dùng thực tế. Giá tham khảo mỗi GB-tháng: S3 Standard ~$0,023 < EBS gp2 ~$0,10 < EFS Standard ~$0,30."
        }
      ]
    },
    {
      "title": "Multi-Attach và mã hóa",
      "items": [
        {
          "label": "Multi-Attach",
          "text": "ngoại lệ duy nhất cho quy tắc \"một EBS volume chỉ gắn vào một instance\". Điều kiện:",
          "list": [
            "chỉ <b>io1/io2</b> (gp3, st1, sc1 không có);",
            "mọi instance ở <b>cùng AZ</b> với volume;",
            "tối đa <b>16</b> instance Nitro;",
            "phải dùng <b>cluster-aware file system</b>, vì ext4/XFS thông thường sẽ hỏng dữ liệu khi nhiều máy cùng ghi."
          ]
        },
        {
          "label": "Volume mã hóa (KMS)",
          "text": "mã hóa dữ liệu <b>at rest</b>, dữ liệu <b>truyền giữa volume và instance</b>, mọi <b>snapshot</b> tạo từ volume và mọi volume tạo từ snapshot đó. Mã hóa chạy trên host EC2, ứng dụng không phải làm gì. Có thể bật mã hóa mặc định cho cả region."
        }
      ]
    },
    {
      "title": "Snapshot: tự động, khôi phục nhanh, chống xóa nhầm",
      "items": [
        {"label": "Data Lifecycle Manager", "text": "<b>Data Lifecycle Manager</b> tự động tạo và xóa snapshot theo lịch."},
        {
          "label": "Fast Snapshot Restore (FSR)",
          "text": "volume tạo từ snapshot bình thường được lazy load từ S3 nên lần đọc đầu chậm. Bật FSR thì volume đạt <b>full performance ngay</b>, không cần initialize. Bật theo từng snapshot và từng AZ, tính phí theo giờ."
        },
        {
          "label": "Recycle Bin",
          "text": "đặt retention rule (theo tag hoặc mọi snapshot/AMI trong region, giữ 1 ngày đến 1 năm). Snapshot bị xóa nằm trong Recycle Bin và khôi phục được trong thời gian đó; hết hạn thì xóa vĩnh viễn."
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
