// S3 — Amazon Simple Storage Service. Schema: xem data/README.md
SAA.add("service", {
  "id": "s3",
  "name": "S3",
  "fullName": "Amazon Simple Storage Service",
  "priority": 3,
  "summary": "Object storage gần như không giới hạn, độ bền 99.999999999% (11 số 9). Dịch vụ xuất hiện nhiều nhất trong đề.",
  "sections": [
    {
      "title": "Nền tảng: object, consistency, hiệu năng",
      "items": [
        {
          "label": "Kích thước object",
          "text": "Object tối đa <b>5 TB</b> (hiện nay: tới 50 TB từ 12/2025; đề thi có thể vẫn dùng số 5 TB). Nên dùng <b>Multipart Upload</b> cho file trên 100 MB, bắt buộc với file trên 5 GB."
        },
        {"label": "Consistency", "text": "Nhất quán mạnh (strong read-after-write consistency)."},
        {
          "label": "Request rate",
          "text": "mỗi <b>prefix</b> chịu được ít nhất <b>3.500</b> PUT/COPY/POST/DELETE và <b>5.500</b> GET/HEAD request mỗi giây. Số prefix trong bucket không giới hạn, nên chia dữ liệu ra nhiều prefix để tăng throughput (10 prefix ≈ 55.000 GET/giây)."
        },
        {
          "label": "Byte-Range Fetch",
          "text": "GET Object kèm HTTP header <b>Range</b> để chỉ tải một đoạn byte của object (ví dụ vài trăm byte đầu chứa header/metadata). Gửi song song nhiều range của cùng object để tăng throughput; lỗi thì chỉ tải lại đoạn lỗi. Khác <b>S3 Select</b> (lọc nội dung bằng SQL, tham số <b>ScanRange</b>; đã ngừng mở cho khách mới từ 07/2024)."
        },
        {
          "label": "Transfer Acceleration (S3TA)",
          "text": "tăng tốc cả <b>upload và download</b> đường dài: dữ liệu đi vào edge location gần nhất rồi chạy trên backbone của AWS, nhanh hơn khoảng 50–500% với object lớn. Theo S3 FAQ: dữ liệu trên 1 GB dùng S3TA; dưới 1 GB có thể dùng CloudFront PUT/POST."
        }
      ]
    },
    {
      "title": "Phân quyền và truy cập",
      "items": [
        {
          "type": "table",
          "label": "Phân quyền",
          "columns": ["Cơ chế", "Cách hoạt động", "Dùng khi", "Phân biệt"],
          "rows": [
            ["IAM policy", "Gắn vào user/role, quy định người đó làm được gì trên S3.", "Cấp quyền cho user/role trong account của mình.", "Nhìn từ phía <b>người dùng</b>."],
            ["Bucket Policy", "Gắn vào bucket, quy định ai được làm gì với bucket.", "Cho account khác truy cập, bắt buộc HTTPS, chỉ cho phép từ CloudFront hoặc một VPC Endpoint.", "Nhìn từ phía <b>tài nguyên</b>. Kích thước tối đa <b>20 KB</b>, nên không hợp để liệt kê quyền cho rất nhiều user."],
            ["Block Public Access", "Công tắc chặn mọi truy cập public, đặt ở mức bucket hoặc cả account. Bật mặc định ở bucket mới.", "Đảm bảo không ai vô tình mở public.", "Thắng cả bucket policy và ACL: policy có cho public thì vẫn bị chặn."],
            ["ACL", "Cơ chế cũ, cấp quyền theo từng bucket hoặc object.", "Hầu như không cần nữa.", "Tắt mặc định ở bucket mới; nên dùng policy."]
          ]
        },
        {
          "label": "S3 Access Points",
          "list": [
            "Mỗi ứng dụng/team một access point với hostname và policy riêng (giới hạn theo prefix, có thể chỉ cho truy cập từ VPC). Đơn giản hóa phân quyền trên bucket dùng chung thay cho một bucket policy khổng lồ.",
            "Access Point chỉ là cơ chế phân quyền, <b>không đổi đường mạng</b>: không có VPC endpoint thì traffic vẫn đi qua public endpoint của S3."
          ]
        },
        {
          "label": "Pre-signed URL",
          "text": "cho phép upload/download tạm thời mà không cần public bucket."
        },
        {
          "label": "Static website",
          "text": "Host static website; kết hợp CloudFront + <b>Origin Access Control (OAC)</b> để bucket không cần public."
        }
      ]
    },
    {
      "title": "Mã hóa",
      "items": [
        {
          "type": "table",
          "label": "Mã hóa",
          "note": "Điểm khác nhau chính: ai giữ key và ai thực hiện mã hóa. SSE-S3, SSE-KMS, SSE-C đều do S3 mã hóa bằng <b>AES-256</b>, không chọn được thuật toán; muốn dùng thuật toán riêng của công ty thì chỉ có client-side encryption.",
          "columns": ["Kiểu", "Cách hoạt động", "Dùng khi", "Phân biệt"],
          "rows": [
            ["SSE-S3", "S3 tự quản lý key và mã hóa. Mặc định cho mọi object mới. Mỗi object được mã hóa bằng một <b>key riêng</b>, key này lại được mã hóa bằng root key do S3 tự rotate định kỳ.", "Chỉ cần mã hóa khi lưu trữ, không có yêu cầu thêm.", "Không phí, không kiểm soát hay audit được key."],
            ["SSE-KMS", "S3 mã hóa bằng key trong KMS.", "Cần kiểm soát ai được dùng key, cần audit qua CloudTrail.", "Người đọc cần cả quyền S3 lẫn quyền KMS. Có phí và giới hạn số request KMS; bật S3 Bucket Key để giảm."],
            ["SSE-C", "Bạn gửi key kèm mỗi request (bắt buộc HTTPS), S3 mã hóa rồi bỏ key đi.", "Phải tự giữ key nhưng muốn S3 làm việc mã hóa.", "Mất key là mất dữ liệu. AWS không lưu key nên không có key rotation hay audit việc dùng key có sẵn; muốn rotate phải tự xây giải pháp. Hiện nay: từ 04/2026 bị tắt mặc định ở bucket mới, muốn dùng phải bật lại."],
            ["Client-side encryption", "Ứng dụng mã hóa trước khi upload.", "AWS không được thấy dữ liệu gốc.", "Bạn tự lo cả mã hóa lẫn giải mã."]
          ]
        },
        {
          "label": "S3 Bucket Key",
          "text": "S3 lấy một bucket-level key từ KMS rồi tự sinh data key cho từng object → giảm request S3 → KMS tới <b>99%</b> (giảm phí KMS). Vẫn là SSE-KMS, vẫn audit qua CloudTrail. Chỉ áp dụng cho object mới."
        }
      ]
    },
    {
      "title": "Bảo vệ dữ liệu: Versioning và WORM",
      "items": [
        {
          "label": "Versioning",
          "text": "giữ mọi phiên bản của object. Xóa thông thường chỉ thêm một delete marker, nên khôi phục được bằng cách xóa marker đó. Bật rồi thì chỉ tạm dừng được, không tắt hẳn."
        },
        {
          "label": "MFA Delete",
          "text": "bắt nhập mã MFA khi <b>xóa vĩnh viễn một phiên bản</b> hoặc đổi trạng thái versioning. Cần bật versioning, và chỉ root account bật được. Không cấm xóa hoàn toàn như Object Lock."
        },
        {
          "type": "table",
          "label": "Object Lock",
          "note": "Chống sửa/xóa theo mô hình WORM (ghi một lần, đọc nhiều lần). Cần bật versioning, áp dụng cho từng phiên bản object.",
          "columns": ["Chế độ", "Cách hoạt động", "Dùng khi", "Phân biệt"],
          "rows": [
            ["Governance", "Không ai xóa được trong thời hạn, trừ người có quyền đặc biệt (s3:BypassGovernanceRetention).", "Chống xóa nhầm nội bộ, vẫn để admin xử lý ngoại lệ.", "<b>Vẫn có người</b> bỏ qua được."],
            ["Compliance", "Không ai xóa được trong thời hạn, <b>kể cả root</b>. Không rút ngắn được thời hạn.", "Quy định pháp lý bắt buộc lưu N năm.", "Không có ngoại lệ. Đề ghi \"kể cả admin/root\" thì chọn chế độ này."],
            ["Legal Hold", "Khóa không có ngày hết hạn, đến khi người có quyền gỡ ra.", "Giữ bằng chứng cho vụ kiện, chưa biết bao lâu.", "Độc lập với hai chế độ trên, không cần đặt thời hạn."]
          ]
        },
        {
          "label": "Glacier Vault Lock",
          "text": "cũng là WORM nhưng đặt bằng policy cho cả một vault của Glacier; đã khóa thì không đổi policy được nữa. Dữ liệu trong bucket S3 thì dùng Object Lock."
        }
      ]
    },
    {
      "title": "Replication và copy dữ liệu giữa bucket",
      "items": [
        {
          "label": "Replication",
          "list": [
            "CRR (khác region) / SRR (cùng region), yêu cầu bật versioning ở cả hai bucket.",
            "<b>Replication</b> chỉ áp dụng cho object mới sau khi bật. Object đã có từ trước → <b>S3 Batch Replication</b>.",
            "Replicate object SSE-KMS: chỉ định KMS key ở region đích; role replication cần kms:Decrypt (nguồn) và kms:Encrypt (đích)."
          ]
        },
        {
          "label": "Copy một lần giữa 2 bucket",
          "text": "<b>Copy một lần giữa 2 bucket</b> (kể cả khác Region): <b>aws s3 sync</b> chỉ copy object còn thiếu hoặc đã thay đổi, chạy lại được khi bị ngắt; hoặc dùng S3 Batch Replication rồi xóa replication config."
        },
        {
          "label": "S3 Multi-Region Access Point",
          "text": "một endpoint toàn cầu định tuyến request tới bucket gần nhất trong nhiều Region (thường dùng kèm CRR), có failover giữa các Region. Chỉ là định tuyến truy cập."
        }
      ]
    },
    {
      "title": "Xử lý hàng loạt, sự kiện, giám sát và truy cập kiểu file",
      "items": [
        {"label": "S3 Event Notifications", "text": "<b>S3 Event Notifications</b> → Lambda, SQS, SNS, EventBridge."},
        {
          "label": "S3 Batch Operations",
          "text": "chạy một thao tác trên hàng tỷ object (copy, gắn tag, đổi ACL, restore từ Glacier, gọi Lambda) theo danh sách manifest hoặc S3 Inventory."
        },
        {
          "label": "S3 Storage Lens",
          "list": [
            "Dashboard tập trung về dung lượng, hoạt động và <b>cấu hình bảo vệ dữ liệu</b> (versioning, encryption, replication, Object Lock...) cho mọi bucket trên <b>nhiều Region và nhiều account</b> (qua Organizations).",
            "Free metrics có sẵn; <b>advanced metrics and recommendations</b> (có phí) thêm activity metrics, gợi ý, lịch sử 15 tháng, publish lên CloudWatch.",
            "Khác <b>Storage Class Analysis</b> (chỉ gợi ý chuyển Standard → Standard-IA cho một bucket/prefix)."
          ]
        },
        {
          "label": "Mountpoint for Amazon S3",
          "list": [
            "Client mã nguồn mở cho Linux đọc/ghi S3 qua giao diện file.",
            "Không hỗ trợ Windows, không có file locking hay NTFS permission, không phải shared file system POSIX đầy đủ. Cần file share thật thì dùng EFS hoặc FSx.",
            "Mountpoint là client chạy trên từng máy Linux/EC2, không phải gateway dùng chung cho máy on-premises (on-premises cần truy cập S3 qua file share có cache cục bộ thì dùng S3 File Gateway)."
          ]
        }
      ]
    }
  ],
  "tips": [
    {
      "q": "Lỗi vượt request rate lúc cao điểm",
      "a": "chia object ra <b>nhiều prefix</b> trong cùng bucket. Loại tạo bucket mới cho mỗi customer hoặc mỗi ngày."
    },
    {
      "q": "User toàn cầu upload/download file lớn chậm",
      "a": "<b>S3 Transfer Acceleration</b> (+ multipart upload). Loại Global Accelerator, ElastiCache."
    },
    {
      "q": "Chỉ cần đọc <b>N byte đầu</b> (header/metadata) của rất nhiều object lớn",
      "a": "<b>Byte-Range Fetch</b>. Loại đọc toàn bộ file, RDS import từ S3, “S3 Select Byte Range Fetch parameter”."
    },
    {
      "q": "Không bucket nào trong account được public",
      "a": "<b>Block Public Access ở mức account</b>."
    },
    {
      "q": "Nhiều service dùng chung một bucket, mỗi service chỉ được vào prefix của mình",
      "a": "<b>S3 Access Points</b>. Loại Macie."
    },
    {
      "q": "EC2 trong private subnet đọc/ghi S3 không qua internet",
      "a": "<b>Gateway Endpoint</b>. Loại S3 Access Point, NAT Gateway."
    },
    {"q": "Chia sẻ file riêng tư tạm thời", "a": "<b>Pre-signed URL</b>."},
    {"q": "Chỉ cho truy cập S3 qua CloudFront", "a": "<b>OAC + bucket policy</b>."},
    {
      "q": "Website trên S3 có phí data transfer out cao",
      "a": "đặt <b>CloudFront</b> phía trước. Loại S3 Batch Operations (không liên quan đến phân phối nội dung hay giảm phí truyền dữ liệu)."
    },
    {"q": "Cần audit việc dùng key mã hóa", "a": "<b>SSE-KMS</b>."},
    {
      "q": "Thuật toán mã hóa riêng của công ty, hoặc AWS không được thấy dữ liệu gốc",
      "a": "<b>Client-side encryption</b>."
    },
    {"q": "Mỗi object một key mã hóa riêng, ít vận hành nhất", "a": "<b>SSE-S3</b>."},
    {
      "q": "Đáp án “dùng encryption context của SSE-KMS để sinh key cho từng object”",
      "a": "sai."
    },
    {
      "q": "SSE-KMS làm phí request KMS tăng cao, vẫn phải dùng KMS",
      "a": "<b>S3 Bucket Key</b>. Loại SSE-S3, VPC endpoint, client-side với key trong metadata."
    },
    {
      "q": "Không ai được sửa/xóa trong N năm, kể cả root (quy định pháp lý)",
      "a": "<b>Object Lock Compliance</b>."
    },
    {
      "q": "Chống xóa nhưng admin có quyền đặc biệt vẫn xóa được",
      "a": "<b>Object Lock Governance</b>."
    },
    {
      "q": "Glacier + “enforce compliance controls” (WORM)",
      "a": "<b>Glacier Vault Lock policy</b>. Loại S3 ACL, Lifecycle policy."
    },
    {
      "q": "Bật CRR",
      "a": "phải có <b>bucket đích ở Region khác</b> và versioning ở cả hai. Đáp án chỉ “bật CRR trên bucket hiện có” → sai."
    },
    {"q": "Bật replication nhưng object cũ không được copy", "a": "<b>S3 Batch Replication</b>."},
    {
      "q": "Copy một lần cỡ PB giữa 2 bucket ở 2 Region",
      "a": "<b>aws s3 sync</b> hoặc <b>S3 Batch Replication</b>. Loại Transfer Acceleration (chỉ tăng tốc giữa client và bucket, không copy từ bucket sang bucket), S3 console, Snowball (dùng để chở dữ liệu từ on-premises vào AWS, không dùng để chuyển giữa các Region)."
    },
    {
      "q": "Liệt kê bucket chưa bật versioning/mã hóa trên mọi Region và account, ít vận hành nhất",
      "a": "<b>S3 Storage Lens</b> (advanced metrics). Loại CloudTrail + EventBridge + Lambda (chỉ bắt các thay đổi mới, không cho biết trạng thái hiện tại của các bucket), IAM Access Analyzer, Multi-Region Access Point (không dùng để kiểm tra cấu hình của bucket)."
    }
  ],
  "compare": [
    {"name": "EBS", "diff": "Block storage gắn với 1 EC2 trong 1 AZ, dùng làm ổ đĩa."},
    {"name": "EFS", "diff": "File system NFS dùng chung cho nhiều EC2 Linux."}
  ]
});
