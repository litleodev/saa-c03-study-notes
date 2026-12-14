// Dữ liệu kiến thức SAA-C03.
// Mỗi mục: id (dùng cho URL #id), name, fullName, category, priority (3 = rất hay ra, 2 = hay ra, 1 = nên biết),
// summary, keyPoints[], examTips[], compare[[tên, khác biệt]].
// Các trường text cho phép dùng HTML đơn giản như <b>.

const SERVICES = [
  // ───────────── COMPUTE ─────────────
  {
    id: "ec2",
    name: "EC2",
    fullName: "Amazon Elastic Compute Cloud",
    category: "Compute",
    priority: 3,
    summary: "Máy chủ ảo (instance) trên AWS. Nền tảng của rất nhiều câu hỏi về chi phí, hiệu năng và tính sẵn sàng.",
    keyPoints: [
      "<b>Họ instance:</b> General purpose (M, T), Compute optimized (C), Memory optimized (R, X), Storage optimized (I, D), Accelerated (P, G, Inf).",
      "<b>Hình thức mua:</b> On-Demand (linh hoạt, đắt nhất) · Reserved Instances / Savings Plans (cam kết 1 hoặc 3 năm, giảm tới ~72%) · Spot (giảm tới ~90%, có thể bị thu hồi với cảnh báo 2 phút) · Dedicated Hosts (cả máy vật lý, dùng cho license BYOL) · Dedicated Instances.",
      "<b>Placement Groups:</b> Cluster (cùng 1 AZ, độ trễ thấp nhất, HPC) · Spread (mỗi instance trên phần cứng riêng, tối đa 7 instance/AZ/group) · Partition (chia phân vùng, cho Hadoop, Cassandra, Kafka).",
      "<b>Instance Store:</b> ổ đĩa gắn vật lý, IOPS rất cao nhưng <b>mất dữ liệu</b> khi stop/terminate.",
      "<b>User Data</b> chạy script lúc khởi động lần đầu. <b>Instance Metadata</b> lấy tại 169.254.169.254.",
      "<b>EC2 Hibernate:</b> lưu RAM xuống EBS root (phải được mã hóa) để khởi động lại nhanh.",
      "Gán quyền cho EC2 bằng <b>IAM Role (instance profile)</b>, không lưu access key trên máy."
    ],
    examTips: [
      "Workload chạy liên tục, ổn định → Reserved Instances / Savings Plans.",
      "Workload chịu được gián đoạn (batch, xử lý ảnh, CI) → Spot Instances.",
      "Phần mềm có license gắn với socket/core vật lý → Dedicated Hosts.",
      "Cần độ trễ mạng thấp giữa các node → Cluster Placement Group. Cần cách ly lỗi cho ít instance quan trọng → Spread.",
      "Ứng dụng trên EC2 cần truy cập S3/DynamoDB → gắn IAM Role, không dùng access key."
    ],
    compare: [
      ["Lambda", "Serverless, chạy tối đa 15 phút, trả tiền theo lần chạy. EC2 phù hợp workload chạy dài hoặc cần kiểm soát hệ điều hành."],
      ["Fargate", "Chạy container không cần quản lý server. EC2 thì bạn tự quản lý OS và patch."]
    ]
  },
  {
    id: "asg",
    name: "Auto Scaling Group",
    fullName: "Amazon EC2 Auto Scaling",
    category: "Compute",
    priority: 3,
    summary: "Tự động tăng giảm số EC2 theo tải và thay thế instance lỗi. Kết hợp với ELB để đạt high availability.",
    keyPoints: [
      "Cấu hình <b>min / desired / max</b> capacity, dùng <b>Launch Template</b> để định nghĩa instance.",
      "<b>Chính sách scaling:</b> Target Tracking (giữ một chỉ số ở mức mục tiêu, ví dụ CPU 50%) · Step/Simple Scaling (theo CloudWatch alarm) · Scheduled (theo lịch) · Predictive (dự đoán bằng ML).",
      "<b>Health check:</b> mặc định là EC2 status check; nên bật <b>ELB health check</b> để thay instance khi ứng dụng lỗi.",
      "<b>Cooldown</b> (mặc định 300 giây) tránh scale liên tục.",
      "Trải ASG trên <b>nhiều AZ</b> để chịu được sự cố một AZ.",
      "Hỗ trợ kết hợp On-Demand và Spot trong cùng một group (mixed instances policy)."
    ],
    examTips: [
      "Tải tăng theo giờ cố định đã biết trước (ví dụ 9h sáng mỗi ngày) → Scheduled Scaling.",
      "Muốn đơn giản nhất, giữ CPU quanh mức nhất định → Target Tracking.",
      "Instance vẫn chạy nhưng ứng dụng lỗi mà không bị thay → bật ELB health check cho ASG.",
      "Scale theo số message trong SQS → dùng metric backlog per instance với Target Tracking."
    ],
    compare: [
      ["ELB", "ELB phân phối traffic; ASG điều chỉnh số lượng instance. Hai dịch vụ thường đi cùng nhau."]
    ]
  },
  {
    id: "lambda",
    name: "Lambda",
    fullName: "AWS Lambda",
    category: "Compute",
    priority: 3,
    summary: "Chạy code không cần quản lý server, kích hoạt bởi sự kiện, trả tiền theo số request và thời gian chạy.",
    keyPoints: [
      "Thời gian chạy tối đa <b>15 phút</b>. Memory 128 MB – 10 GB (CPU tăng theo memory).",
      "Kích hoạt bởi S3, DynamoDB Streams, SQS, SNS, EventBridge, API Gateway, Kinesis...",
      "<b>Concurrency:</b> giới hạn mặc định theo account/region; dùng Reserved Concurrency để giới hạn hoặc dành riêng; <b>Provisioned Concurrency</b> để tránh cold start.",
      "Có thể chạy trong VPC để truy cập RDS, ElastiCache... (dùng <b>RDS Proxy</b> để tránh quá nhiều kết nối DB).",
      "Đóng gói bằng file zip hoặc container image (tối đa 10 GB).",
      "Lambda@Edge / CloudFront Functions chạy code tại edge location."
    ],
    examTips: [
      "Xử lý file ngay khi được upload lên S3 (tạo thumbnail...) → S3 Event Notification + Lambda.",
      "Job chạy lâu hơn 15 phút → không dùng Lambda; chọn ECS/Fargate, Batch hoặc EC2.",
      "Nhiều Lambda mở quá nhiều kết nối tới RDS → RDS Proxy.",
      "Yêu cầu \"serverless\" và \"ít vận hành nhất\" → thường là Lambda + API Gateway + DynamoDB."
    ],
    compare: [
      ["Fargate", "Container serverless, không giới hạn 15 phút, phù hợp service chạy lâu dài."],
      ["Step Functions", "Điều phối nhiều Lambda thành workflow nhiều bước, có retry và nhánh logic."]
    ]
  },
  {
    id: "containers",
    name: "ECS / EKS / Fargate",
    fullName: "Elastic Container Service / Elastic Kubernetes Service / AWS Fargate",
    category: "Compute",
    priority: 2,
    summary: "Các dịch vụ chạy container. ECS là orchestrator riêng của AWS, EKS là Kubernetes managed, Fargate là chế độ chạy không cần server.",
    keyPoints: [
      "<b>ECS:</b> orchestrator của AWS, đơn giản, tích hợp sâu với ALB, IAM.",
      "<b>EKS:</b> Kubernetes được quản lý; chọn khi đã dùng Kubernetes hoặc cần tính di động sang nơi khác.",
      "<b>Launch type:</b> EC2 (tự quản lý node) hoặc <b>Fargate</b> (serverless, AWS lo hạ tầng).",
      "<b>ECR:</b> registry lưu Docker image.",
      "ECS gán quyền qua <b>Task Role</b> (quyền cho ứng dụng) và Task Execution Role (để pull image, ghi log).",
      "Lưu trữ dùng chung giữa các task: gắn <b>EFS</b>."
    ],
    examTips: [
      "Chạy container mà không muốn quản lý server → Fargate.",
      "Công ty đang dùng Kubernetes on-premises, muốn chuyển lên AWS → EKS.",
      "Các task ECS cần chia sẻ file → EFS."
    ],
    compare: [
      ["Lambda", "Hàm ngắn hạn theo sự kiện, tối đa 15 phút. Container phù hợp service chạy liên tục."]
    ]
  },

  // ───────────── STORAGE ─────────────
  {
    id: "s3",
    name: "S3",
    fullName: "Amazon Simple Storage Service",
    category: "Storage",
    priority: 3,
    summary: "Object storage gần như không giới hạn, độ bền 99.999999999% (11 số 9). Dịch vụ xuất hiện nhiều nhất trong đề.",
    keyPoints: [
      "Object tối đa <b>5 TB</b>; nên dùng <b>Multipart Upload</b> cho file trên 100 MB (bắt buộc với file trên 5 GB).",
      "Nhất quán mạnh (strong read-after-write consistency).",
      "<b>Versioning</b> chống xóa nhầm; <b>MFA Delete</b> bảo vệ thêm.",
      "<b>Replication:</b> CRR (khác region) / SRR (cùng region), yêu cầu bật versioning ở cả hai bucket.",
      "<b>Mã hóa:</b> SSE-S3 (mặc định) · SSE-KMS (có audit qua CloudTrail, kiểm soát key) · SSE-C (khách tự cung cấp key) · client-side encryption.",
      "<b>Phân quyền:</b> IAM policy, Bucket Policy, Block Public Access; ACL hiện được khuyến nghị tắt.",
      "<b>Pre-signed URL:</b> cho phép upload/download tạm thời mà không cần public bucket.",
      "<b>Transfer Acceleration:</b> tăng tốc upload từ xa qua edge location.",
      "<b>Object Lock</b> (WORM, chế độ Governance/Compliance) và <b>Glacier Vault Lock</b> cho yêu cầu tuân thủ.",
      "<b>S3 Event Notifications</b> → Lambda, SQS, SNS, EventBridge.",
      "Host static website; kết hợp CloudFront + <b>Origin Access Control (OAC)</b> để bucket không cần public."
    ],
    examTips: [
      "Chia sẻ file riêng tư tạm thời cho người dùng → Pre-signed URL.",
      "Dữ liệu không được sửa/xóa trong N năm (quy định pháp lý) → Object Lock Compliance mode.",
      "Cần audit việc sử dụng key mã hóa → SSE-KMS.",
      "Người dùng toàn cầu upload file lớn chậm → S3 Transfer Acceleration hoặc multipart upload.",
      "Chỉ cho phép truy cập S3 qua CloudFront → OAC + bucket policy.",
      "EC2 trong private subnet truy cập S3 không qua internet → VPC Gateway Endpoint."
    ],
    compare: [
      ["EBS", "Block storage gắn với 1 EC2 trong 1 AZ, dùng làm ổ đĩa."],
      ["EFS", "File system NFS dùng chung cho nhiều EC2 Linux."]
    ]
  },
  {
    id: "s3-classes",
    name: "S3 Storage Classes & Lifecycle",
    fullName: "Amazon S3 Storage Classes",
    category: "Storage",
    priority: 3,
    summary: "Chọn lớp lưu trữ phù hợp tần suất truy cập để tối ưu chi phí. Gần như chắc chắn có câu hỏi về phần này.",
    keyPoints: [
      "<b>S3 Standard:</b> truy cập thường xuyên.",
      "<b>S3 Intelligent-Tiering:</b> tự chuyển tầng theo mức truy cập, không phí truy xuất; chỉ có phí giám sát nhỏ. Dùng khi <b>không biết trước</b> pattern truy cập.",
      "<b>S3 Standard-IA:</b> ít truy cập nhưng cần lấy ngay; có phí truy xuất, tối thiểu 30 ngày.",
      "<b>S3 One Zone-IA:</b> như Standard-IA nhưng chỉ 1 AZ, rẻ hơn; cho dữ liệu có thể tạo lại.",
      "<b>Glacier Instant Retrieval:</b> lưu trữ lâu dài, truy cập khoảng mỗi quý, lấy về trong mili giây.",
      "<b>Glacier Flexible Retrieval:</b> Expedited (1–5 phút), Standard (3–5 giờ), Bulk (5–12 giờ).",
      "<b>Glacier Deep Archive:</b> rẻ nhất; Standard trong 12 giờ, Bulk trong 48 giờ.",
      "<b>Lifecycle rules:</b> tự chuyển lớp lưu trữ hoặc xóa object/version cũ sau N ngày."
    ],
    examTips: [
      "Pattern truy cập không đoán trước được → Intelligent-Tiering.",
      "Dữ liệu lưu 7–10 năm cho tuân thủ, hiếm khi đọc, chấp nhận chờ 12 giờ → Glacier Deep Archive.",
      "Dữ liệu lưu trữ nhưng thỉnh thoảng cần lấy ngay trong mili giây → Glacier Instant Retrieval.",
      "Dữ liệu có thể tạo lại (thumbnail...) và ít truy cập → One Zone-IA.",
      "Log mới đọc nhiều trong 30 ngày, sau đó hiếm → Lifecycle: Standard → Standard-IA → Glacier."
    ],
    compare: []
  },
  {
    id: "ebs",
    name: "EBS",
    fullName: "Amazon Elastic Block Store",
    category: "Storage",
    priority: 3,
    summary: "Ổ đĩa mạng (block storage) gắn vào EC2, gắn với một AZ, dữ liệu vẫn còn khi stop instance.",
    keyPoints: [
      "Gắn với <b>1 AZ</b>. Muốn chuyển sang AZ hoặc region khác thì dùng <b>snapshot</b> (copy được sang region khác).",
      "<b>gp3/gp2</b> (SSD đa dụng): gp3 có baseline 3.000 IOPS, chỉnh IOPS và throughput độc lập với dung lượng.",
      "<b>io1/io2</b> (Provisioned IOPS SSD): cho database cần IOPS cao, ổn định; hỗ trợ <b>Multi-Attach</b> (cùng AZ).",
      "<b>st1</b> (HDD tối ưu throughput): big data, log. <b>sc1</b> (Cold HDD): rẻ nhất, ít truy cập. HDD không dùng làm ổ boot.",
      "Mã hóa bằng KMS; snapshot của volume mã hóa cũng được mã hóa. Có thể bật mã hóa mặc định cho cả region.",
      "<b>Data Lifecycle Manager</b> tự động tạo và xóa snapshot theo lịch.",
      "Mặc định root volume bị xóa khi terminate (DeleteOnTermination)."
    ],
    examTips: [
      "Database cần IOPS cao, ổn định → io2 / io1.",
      "Cần tối ưu chi phí cho ổ SSD thông thường → gp3 (rẻ hơn gp2, IOPS cấu hình độc lập).",
      "Mã hóa volume chưa mã hóa có sẵn → tạo snapshot → copy snapshot có bật mã hóa → tạo volume mới.",
      "Cần ổ đĩa dùng chung cho nhiều instance ở nhiều AZ → EFS, không phải EBS."
    ],
    compare: [
      ["Instance Store", "Nhanh hơn nhưng mất dữ liệu khi stop/terminate."],
      ["EFS", "Dùng chung cho nhiều EC2 trên nhiều AZ, tự co giãn dung lượng."]
    ]
  },
  {
    id: "efs-fsx",
    name: "EFS & FSx",
    fullName: "Amazon Elastic File System / Amazon FSx",
    category: "Storage",
    priority: 3,
    summary: "Các dịch vụ file system dùng chung, được quản lý. EFS cho Linux (NFS); FSx cho Windows, HPC và các hệ thống file chuyên dụng.",
    keyPoints: [
      "<b>EFS:</b> NFS, chỉ cho Linux, nhiều EC2 trên nhiều AZ cùng mount; tự co giãn dung lượng; trả tiền theo dung lượng dùng.",
      "EFS có lớp lưu trữ Standard / Infrequent Access / Archive cùng lifecycle policy; có loại Regional và One Zone.",
      "<b>FSx for Windows File Server:</b> giao thức SMB, tích hợp Active Directory, hỗ trợ NTFS, có Multi-AZ.",
      "<b>FSx for Lustre:</b> file system hiệu năng cao cho HPC và ML, tích hợp trực tiếp với S3.",
      "<b>FSx for NetApp ONTAP:</b> hỗ trợ NFS, SMB, iSCSI; phù hợp khi di chuyển hệ thống NetApp.",
      "<b>FSx for OpenZFS:</b> di chuyển hệ thống ZFS."
    ],
    examTips: [
      "Nhiều EC2 Linux cần dùng chung file → EFS.",
      "Ứng dụng Windows cần file share SMB và Active Directory → FSx for Windows File Server.",
      "HPC hoặc ML training cần throughput rất cao, dữ liệu gốc trên S3 → FSx for Lustre."
    ],
    compare: [
      ["EBS", "Gắn với 1 instance (trừ io1/io2 Multi-Attach) và 1 AZ."],
      ["S3", "Object storage truy cập qua API, không phải file system."]
    ]
  },
  {
    id: "hybrid-storage",
    name: "Storage Gateway, DataSync & Snow",
    fullName: "AWS Storage Gateway / AWS DataSync / AWS Snow Family / AWS Transfer Family",
    category: "Storage",
    priority: 2,
    summary: "Các dịch vụ kết nối lưu trữ on-premises với AWS và di chuyển dữ liệu lớn.",
    keyPoints: [
      "<b>Storage Gateway</b> (kết nối hybrid lâu dài): S3 File Gateway (NFS/SMB → S3) · FSx File Gateway · Volume Gateway (iSCSI, chế độ cached/stored, backup thành EBS snapshot) · Tape Gateway (thay băng từ, lưu vào S3/Glacier).",
      "<b>DataSync:</b> đồng bộ và di chuyển dữ liệu online từ NFS/SMB/HDFS sang S3, EFS, FSx; có lập lịch; giữ metadata và quyền file.",
      "<b>Snow Family</b> (Snowball Edge...): thiết bị vật lý chở dữ liệu khi mạng chậm hoặc dữ liệu cỡ hàng chục TB đến PB; có tính năng edge computing (hiện nay: từ 07/11/2025 Snowball Edge chỉ còn cho khách hàng cũ; AWS gợi ý DataSync cho chuyển online, AWS Data Transfer Terminal cho chuyển vật lý, Outposts cho edge computing).",
      "<b>Transfer Family:</b> dịch vụ SFTP/FTPS/FTP được quản lý, lưu vào S3 hoặc EFS."
    ],
    examTips: [
      "Mạng yếu, dữ liệu hàng trăm TB, cần chuyển trong vài tuần → Snowball.",
      "Chuyển dữ liệu online định kỳ từ NAS on-premises sang EFS/S3 → DataSync.",
      "Ứng dụng on-premises vẫn dùng NFS/SMB nhưng muốn lưu trên S3 → S3 File Gateway.",
      "Thay hệ thống backup băng từ → Tape Gateway.",
      "Đối tác gửi file qua SFTP → Transfer Family."
    ],
    compare: []
  },

  // ───────────── DATABASE ─────────────
  {
    id: "rds",
    name: "RDS",
    fullName: "Amazon Relational Database Service",
    category: "Database",
    priority: 3,
    summary: "Database quan hệ được quản lý: MySQL, PostgreSQL, MariaDB, Oracle, SQL Server, Db2.",
    keyPoints: [
      "<b>Multi-AZ:</b> standby ở AZ khác, sao chép <b>đồng bộ</b>, tự failover (đổi DNS endpoint). Dùng cho <b>high availability</b>; standby (dạng 1 standby) không phục vụ đọc.",
      "<b>Read Replicas:</b> sao chép <b>bất đồng bộ</b>, dùng để <b>tăng hiệu năng đọc</b>; có thể đặt ở region khác; có thể promote thành DB độc lập.",
      "<b>Automated backup:</b> giữ 1–35 ngày, hỗ trợ point-in-time restore. Manual snapshot giữ tới khi tự xóa.",
      "<b>Mã hóa:</b> chỉ bật được khi tạo. Muốn mã hóa DB có sẵn: snapshot → copy có mã hóa → restore.",
      "<b>RDS Proxy:</b> gom kết nối (connection pooling), giảm thời gian failover, hữu ích với Lambda.",
      "<b>Storage Auto Scaling</b> tự tăng dung lượng ổ.",
      "Xác thực IAM Database Authentication (MySQL/PostgreSQL); lưu mật khẩu trong Secrets Manager.",
      "<b>RDS Custom:</b> cho phép truy cập OS (Oracle, SQL Server)."
    ],
    examTips: [
      "Cần chịu lỗi AZ, tự failover → Multi-AZ.",
      "DB quá tải do nhiều truy vấn đọc (báo cáo) → Read Replica.",
      "DR sang region khác → Cross-Region Read Replica (hoặc Aurora Global Database).",
      "Mã hóa DB đang chạy chưa mã hóa → snapshot → copy mã hóa → restore.",
      "Cần quyền truy cập hệ điều hành của DB → RDS Custom hoặc tự cài trên EC2."
    ],
    compare: [
      ["Aurora", "Hiệu năng cao hơn, lưu trữ tự co giãn, failover nhanh hơn; chỉ tương thích MySQL/PostgreSQL."],
      ["DynamoDB", "NoSQL, serverless, scale gần như không giới hạn, không hỗ trợ join như SQL."]
    ]
  },
  {
    id: "aurora",
    name: "Aurora",
    fullName: "Amazon Aurora",
    category: "Database",
    priority: 3,
    summary: "Database quan hệ của AWS, tương thích MySQL/PostgreSQL, hiệu năng cao, lưu trữ phân tán trên 3 AZ.",
    keyPoints: [
      "Lưu <b>6 bản sao trên 3 AZ</b>; storage tự tăng tới 128 TB (hiện nay: tới 256 TiB từ Aurora MySQL 3.10 / PostgreSQL 17.5, 16.9, 15.13 trở lên).",
      "Tối đa <b>15 Aurora Replicas</b>, failover thường dưới 30 giây.",
      "<b>Endpoints:</b> Writer (cluster) endpoint, Reader endpoint (cân bằng tải giữa các replica), Custom endpoint.",
      "<b>Aurora Serverless v2:</b> tự scale capacity theo tải, hợp với tải không đều hoặc khó đoán.",
      "<b>Aurora Global Database:</b> sao chép sang tối đa 5 region phụ (hiện nay: tối đa 10; mỗi region phụ thêm vào làm primary bớt 1 Aurora Replica) với độ trễ thường dưới 1 giây; RTO khoảng dưới 1 phút.",
      "Backtrack (MySQL): quay lại thời điểm cũ mà không cần restore.",
      "Database Cloning: tạo bản sao nhanh để test."
    ],
    examTips: [
      "Database quan hệ toàn cầu, đọc độ trễ thấp ở nhiều region, DR với RPO/RTO rất thấp → Aurora Global Database.",
      "Tải không đoán trước được, muốn trả tiền theo mức sử dụng → Aurora Serverless v2.",
      "Tách truy vấn báo cáo ra replica riêng → Custom endpoint."
    ],
    compare: [
      ["RDS", "Hỗ trợ nhiều engine hơn (Oracle, SQL Server...), rẻ hơn với tải nhỏ."]
    ]
  },
  {
    id: "dynamodb",
    name: "DynamoDB",
    fullName: "Amazon DynamoDB",
    category: "Database",
    priority: 3,
    summary: "NoSQL key-value/document, serverless, độ trễ mili giây một chữ số ở mọi quy mô.",
    keyPoints: [
      "Primary key: Partition key, hoặc Partition key + Sort key. Item tối đa <b>400 KB</b>.",
      "<b>Capacity mode:</b> On-Demand (trả theo request, cho tải khó đoán) hoặc Provisioned (RCU/WCU, có auto scaling).",
      "<b>Index:</b> LSI (cùng partition key, phải tạo cùng lúc với bảng) · GSI (partition key khác, tạo bất kỳ lúc nào).",
      "<b>DAX:</b> cache in-memory cho DynamoDB, độ trễ đọc ở mức micro giây.",
      "<b>DynamoDB Streams:</b> ghi lại thay đổi item, kích hoạt Lambda.",
      "<b>Global Tables:</b> bảng multi-region, multi-active (đọc ghi ở mọi region).",
      "<b>TTL</b> tự xóa item hết hạn (session...). <b>PITR</b> khôi phục tới bất kỳ thời điểm nào trong 35 ngày gần nhất (hiện nay: cấu hình được từ 1 đến 35 ngày).",
      "Export sang S3 để phân tích bằng Athena."
    ],
    examTips: [
      "Dữ liệu session, giỏ hàng, game leaderboard, IoT, schema linh hoạt → DynamoDB.",
      "Cần đọc ở mức micro giây cho DynamoDB → DAX (không phải ElastiCache).",
      "Ứng dụng toàn cầu cần ghi ở nhiều region → Global Tables.",
      "Xử lý ngay khi có item mới được ghi → DynamoDB Streams + Lambda.",
      "Tải thất thường, không muốn tính capacity → On-Demand mode."
    ],
    compare: [
      ["RDS / Aurora", "SQL quan hệ, hỗ trợ join và transaction phức tạp."],
      ["ElastiCache", "Cache in-memory đa dụng, không phải database chính."]
    ]
  },
  {
    id: "elasticache",
    name: "ElastiCache",
    fullName: "Amazon ElastiCache (Redis OSS / Valkey / Memcached)",
    category: "Database",
    priority: 2,
    summary: "Cache in-memory được quản lý, giảm tải cho database và lưu session.",
    keyPoints: [
      "<b>Redis/Valkey:</b> có replication, Multi-AZ với auto failover, persistence, backup, cấu trúc dữ liệu phong phú (sorted set cho leaderboard).",
      "<b>Memcached:</b> đơn giản, multi-thread, sharding; không replication, không persistence.",
      "Mẫu dùng: <b>Lazy loading</b> (cache-aside) và <b>Write-through</b>; đặt TTL để tránh dữ liệu cũ.",
      "Thường đòi hỏi <b>sửa code ứng dụng</b> để dùng cache.",
      "Lưu session để ứng dụng trở nên stateless."
    ],
    examTips: [
      "Giảm tải đọc cho RDS với truy vấn lặp lại → ElastiCache.",
      "Cần HA, backup, leaderboard → Redis; cache đơn giản, multi-thread → Memcached.",
      "Muốn ứng dụng stateless, lưu session bên ngoài → ElastiCache hoặc DynamoDB."
    ],
    compare: [
      ["DAX", "Chỉ dùng cho DynamoDB, gần như không cần sửa code."],
      ["Read Replica", "Giảm tải đọc ở mức database, không cần sửa logic cache."]
    ]
  },
  {
    id: "analytics",
    name: "Redshift, Athena & Glue",
    fullName: "Amazon Redshift / Amazon Athena / AWS Glue",
    category: "Database",
    priority: 2,
    summary: "Các dịch vụ phân tích dữ liệu: data warehouse, truy vấn SQL trực tiếp trên S3 và ETL.",
    keyPoints: [
      "<b>Redshift:</b> data warehouse (OLAP), lưu theo cột; dùng cho BI và báo cáo phức tạp. Có <b>Redshift Spectrum</b> để truy vấn dữ liệu trên S3 và bản Redshift Serverless.",
      "<b>Athena:</b> serverless, chạy SQL trực tiếp trên dữ liệu S3, trả tiền theo lượng dữ liệu quét. Dùng định dạng cột (<b>Parquet/ORC</b>), nén và partition để giảm chi phí.",
      "<b>Glue:</b> ETL serverless; <b>Glue Data Catalog</b> lưu metadata (schema) cho Athena, Redshift Spectrum, EMR. Glue Crawler tự phát hiện schema.",
      "<b>EMR:</b> cluster Hadoop/Spark được quản lý cho xử lý big data.",
      "<b>QuickSight:</b> dashboard BI.",
      "<b>OpenSearch:</b> tìm kiếm full-text và phân tích log.",
      "<b>Lake Formation:</b> xây data lake trên S3 với phân quyền chi tiết."
    ],
    examTips: [
      "Truy vấn ad-hoc log trên S3, không muốn quản lý hạ tầng → Athena.",
      "Giảm chi phí Athena → chuyển sang Parquet, nén, partition.",
      "Chuyển CSV sang Parquet → Glue ETL job.",
      "Data warehouse cho báo cáo BI phức tạp trên dữ liệu lớn → Redshift.",
      "Tìm kiếm full-text → OpenSearch."
    ],
    compare: [
      ["RDS", "OLTP (giao dịch), không tối ưu cho phân tích dữ liệu lớn."]
    ]
  },

  // ───────────── NETWORKING ─────────────
  {
    id: "vpc",
    name: "VPC",
    fullName: "Amazon Virtual Private Cloud",
    category: "Networking",
    priority: 3,
    summary: "Mạng riêng ảo trên AWS. Phần nền tảng cho rất nhiều câu hỏi về bảo mật và kết nối.",
    keyPoints: [
      "<b>Subnet</b> gắn với 1 AZ. Public subnet có route tới <b>Internet Gateway</b>; private subnet thì không.",
      "<b>NAT Gateway:</b> cho instance trong private subnet đi ra internet (không cho chiều vào). Đặt trong public subnet, gắn với 1 AZ; để HA cần <b>mỗi AZ một NAT Gateway</b>.",
      "<b>Security Group:</b> ở mức instance/ENI, <b>stateful</b>, chỉ có rule Allow, có thể tham chiếu SG khác.",
      "<b>NACL:</b> ở mức subnet, <b>stateless</b> (phải mở cả chiều về, ephemeral ports), có Allow và <b>Deny</b>, xét rule theo số thứ tự.",
      "<b>VPC Endpoints:</b> Gateway Endpoint (chỉ S3 và DynamoDB, miễn phí, thêm vào route table) · Interface Endpoint (PrivateLink, tạo ENI, dùng cho hầu hết dịch vụ, có phí).",
      "<b>VPC Peering:</b> nối 2 VPC, <b>không bắc cầu</b> (non-transitive), CIDR không được trùng.",
      "<b>Transit Gateway:</b> hub kết nối nhiều VPC và on-premises, có bắc cầu.",
      "<b>VPC Flow Logs:</b> ghi log traffic IP để gửi tới CloudWatch Logs hoặc S3.",
      "<b>Bastion host</b> hoặc tốt hơn là <b>SSM Session Manager</b> để truy cập instance private."
    ],
    examTips: [
      "Chặn một IP cụ thể → NACL Deny (Security Group không có Deny).",
      "Instance private cần tải bản cập nhật từ internet → NAT Gateway.",
      "Truy cập S3/DynamoDB từ private subnet không qua internet, rẻ nhất → Gateway Endpoint.",
      "Kết nối hàng chục VPC với nhau và với on-premises → Transit Gateway.",
      "Chia sẻ một service cho VPC khác mà không mở toàn bộ mạng → PrivateLink (NLB + Interface Endpoint).",
      "SSH vào EC2 private mà không mở port 22 → SSM Session Manager."
    ],
    compare: [
      ["Security Group vs NACL", "SG: stateful, mức instance, chỉ Allow. NACL: stateless, mức subnet, Allow + Deny."],
      ["NAT Gateway vs NAT Instance", "NAT Gateway được quản lý, tự scale, HA trong AZ. NAT Instance tự quản lý (cách cũ)."]
    ]
  },
  {
    id: "hybrid-network",
    name: "Site-to-Site VPN & Direct Connect",
    fullName: "AWS Site-to-Site VPN / AWS Direct Connect",
    category: "Networking",
    priority: 3,
    summary: "Kết nối mạng on-premises với AWS: qua internet có mã hóa (VPN) hoặc qua đường truyền riêng (Direct Connect).",
    keyPoints: [
      "<b>Site-to-Site VPN:</b> IPsec qua internet, thiết lập nhanh (vài phút đến vài giờ), băng thông và độ trễ không ổn định. Cần Virtual Private Gateway (hoặc Transit Gateway) và Customer Gateway.",
      "<b>Direct Connect (DX):</b> đường truyền vật lý riêng, ổn định, băng thông cao; mất <b>vài tuần trở lên</b> để thiết lập. Mặc định <b>không mã hóa</b>.",
      "Mã hóa trên DX: chạy <b>VPN qua DX</b> hoặc dùng MACsec.",
      "<b>Direct Connect Gateway:</b> một kết nối DX tới nhiều VPC ở nhiều region.",
      "HA cho DX: 2 kết nối DX ở 2 location khác nhau, hoặc dùng <b>VPN làm đường dự phòng</b>.",
      "<b>VPN CloudHub:</b> nối nhiều văn phòng với nhau qua VGW.",
      "<b>Client VPN:</b> cho người dùng cá nhân kết nối vào VPC."
    ],
    examTips: [
      "Cần kết nối ngay hôm nay → VPN. Cần băng thông ổn định lâu dài → Direct Connect.",
      "DX đang dùng, cần đường dự phòng rẻ → Site-to-Site VPN backup.",
      "Dữ liệu qua DX phải được mã hóa → VPN over DX.",
      "Một DX dùng cho nhiều VPC ở nhiều region → Direct Connect Gateway."
    ],
    compare: []
  },
  {
    id: "elb",
    name: "Elastic Load Balancing",
    fullName: "ALB / NLB / GWLB",
    category: "Networking",
    priority: 3,
    summary: "Phân phối traffic tới nhiều target, kiểm tra health, trải trên nhiều AZ.",
    keyPoints: [
      "<b>ALB (Layer 7):</b> HTTP/HTTPS/WebSocket; routing theo path, host, header, query string; target là EC2, IP, Lambda, container. Tích hợp WAF.",
      "<b>NLB (Layer 4):</b> TCP/UDP/TLS, hiệu năng cực cao, độ trễ thấp, <b>IP tĩnh (Elastic IP) mỗi AZ</b>. Dùng cho PrivateLink.",
      "<b>GWLB (Layer 3):</b> đưa traffic qua thiết bị bảo mật bên thứ ba (firewall, IDS/IPS), dùng giao thức GENEVE.",
      "<b>Sticky sessions:</b> giữ người dùng ở cùng một target.",
      "<b>SSL/TLS termination</b> với chứng chỉ từ ACM; SNI hỗ trợ nhiều chứng chỉ.",
      "<b>Connection draining</b> (deregistration delay).",
      "Cross-zone load balancing: ALB luôn bật ở mức load balancer (có thể tắt ở từng target group); NLB/GWLB tắt mặc định."
    ],
    examTips: [
      "Routing theo URL path (/api, /images) hoặc hostname → ALB.",
      "Cần IP tĩnh hoặc traffic TCP/UDP hiệu năng rất cao → NLB.",
      "Kiểm tra toàn bộ traffic bằng firewall appliance bên thứ ba → GWLB.",
      "Giao thức không phải HTTP (game UDP...) → NLB."
    ],
    compare: [
      ["Global Accelerator", "Cung cấp IP anycast toàn cầu, đặt phía trước ALB/NLB ở nhiều region."]
    ]
  },
  {
    id: "route53",
    name: "Route 53",
    fullName: "Amazon Route 53",
    category: "Networking",
    priority: 3,
    summary: "DNS được quản lý, có health check và nhiều chính sách routing.",
    keyPoints: [
      "<b>Record:</b> A, AAAA, CNAME, <b>Alias</b>. Alias trỏ tới tài nguyên AWS (ELB, CloudFront, S3 website...), miễn phí truy vấn và dùng được ở <b>zone apex</b> (example.com); CNAME thì không.",
      "<b>Routing policies:</b> Simple · Weighted (chia % traffic, canary) · Latency (độ trễ thấp nhất) · Failover (active-passive) · Geolocation (theo vị trí người dùng) · Geoproximity (theo khoảng cách, có bias) · Multivalue answer · IP-based.",
      "<b>Health checks</b> kết hợp với Failover routing; có thể theo dõi CloudWatch alarm.",
      "Public hosted zone và Private hosted zone (trong VPC).",
      "<b>Route 53 Resolver endpoints</b> phân giải DNS hybrid giữa on-premises và VPC."
    ],
    examTips: [
      "Trỏ domain gốc (example.com) tới ALB → Alias record.",
      "Chia dần 10% traffic sang phiên bản mới → Weighted.",
      "Nội dung khác nhau theo quốc gia hoặc yêu cầu pháp lý → Geolocation.",
      "Người dùng toàn cầu tới region có độ trễ thấp nhất → Latency-based.",
      "DR active-passive → Failover routing + health check."
    ],
    compare: [
      ["Global Accelerator", "Failover nhanh hơn vì không phụ thuộc cache DNS (TTL)."]
    ]
  },
  {
    id: "cloudfront",
    name: "CloudFront & Global Accelerator",
    fullName: "Amazon CloudFront / AWS Global Accelerator",
    category: "Networking",
    priority: 3,
    summary: "Tăng tốc cho người dùng toàn cầu qua mạng edge của AWS: CloudFront cache nội dung; Global Accelerator tối ưu đường đi mạng.",
    keyPoints: [
      "<b>CloudFront:</b> CDN cache nội dung tại edge location. Origin là S3, ALB, EC2, hoặc HTTP server bất kỳ.",
      "Bảo vệ origin S3 bằng <b>Origin Access Control (OAC)</b>.",
      "<b>Signed URL / Signed Cookies</b> cho nội dung trả phí hoặc riêng tư.",
      "<b>Geo restriction</b> chặn hoặc cho phép theo quốc gia. Tích hợp WAF và Shield.",
      "<b>Lambda@Edge / CloudFront Functions</b> xử lý request và response tại edge.",
      "<b>Global Accelerator:</b> 2 <b>IP anycast tĩnh</b>, đưa traffic vào mạng AWS sớm nhất; hỗ trợ TCP/UDP; failover giữa các region rất nhanh; không cache."
    ],
    examTips: [
      "Nội dung tĩnh/động cho người dùng toàn cầu, giảm tải origin → CloudFront.",
      "Ứng dụng TCP/UDP (game, VoIP) toàn cầu hoặc cần IP tĩnh cố định cho whitelist → Global Accelerator.",
      "Video trả phí chỉ cho người dùng đăng nhập → CloudFront Signed URL/Cookies.",
      "Chặn truy cập từ một số quốc gia → CloudFront geo restriction (hoặc WAF)."
    ],
    compare: [
      ["CloudFront vs Global Accelerator", "CloudFront: HTTP, có cache. Global Accelerator: TCP/UDP, không cache, IP tĩnh, failover nhanh."]
    ]
  },
  {
    id: "apigw",
    name: "API Gateway",
    fullName: "Amazon API Gateway",
    category: "Networking",
    priority: 2,
    summary: "Tạo, bảo vệ và quản lý API được host hoàn toàn bởi AWS; thường đi cùng Lambda.",
    keyPoints: [
      "Loại API: REST API (nhiều tính năng), HTTP API (rẻ, nhanh), WebSocket API.",
      "Endpoint type: Edge-optimized, Regional, Private (chỉ truy cập trong VPC).",
      "<b>Throttling</b>, <b>usage plans + API keys</b>, <b>caching</b> response.",
      "Xác thực: IAM, <b>Cognito User Pools</b>, Lambda authorizer.",
      "Tích hợp trực tiếp với Lambda, HTTP backend, và các dịch vụ AWS (ví dụ ghi vào SQS, Kinesis).",
      "Timeout tích hợp mặc định 29 giây (hiện nay: REST API loại Regional/Private có thể xin tăng quá 29 giây)."
    ],
    examTips: [
      "API serverless → API Gateway + Lambda.",
      "Giới hạn số request cho từng khách hàng → Usage plans + API keys.",
      "Giảm tải backend cho request lặp lại → bật caching ở API Gateway.",
      "Xác thực người dùng ứng dụng mobile → Cognito User Pools authorizer."
    ],
    compare: []
  },

  // ───────────── SECURITY ─────────────
  {
    id: "iam",
    name: "IAM & Organizations",
    fullName: "AWS Identity and Access Management / AWS Organizations",
    category: "Security",
    priority: 3,
    summary: "Quản lý danh tính và phân quyền. Domain bảo mật chiếm 30% đề thi.",
    keyPoints: [
      "<b>User, Group, Role, Policy</b>. Policy là JSON gồm Effect, Action, Resource, Condition.",
      "Thứ tự ưu tiên: <b>Explicit Deny</b> > Explicit Allow > Implicit Deny (mặc định). Explicit Deny luôn thắng.",
      "<b>Role</b> cấp credential tạm thời (STS) cho dịch vụ AWS, cross-account và federation.",
      "<b>Nguyên tắc least privilege.</b> Bật MFA, không dùng root account cho công việc hằng ngày.",
      "<b>Permission Boundary:</b> giới hạn quyền tối đa của một user/role.",
      "<b>Organizations:</b> quản lý nhiều account, consolidated billing, gom theo OU.",
      "<b>SCP (Service Control Policy):</b> giới hạn quyền tối đa cho cả account hoặc OU (áp dụng cả root user của account thành viên); SCP không tự cấp quyền.",
      "<b>IAM Identity Center</b> (trước đây là AWS SSO): đăng nhập một lần cho nhiều account, tích hợp AD hoặc IdP bên ngoài.",
      "<b>Control Tower:</b> thiết lập môi trường multi-account theo best practice (landing zone, guardrails).",
      "<b>Resource Access Manager (RAM):</b> chia sẻ tài nguyên (subnet, Transit Gateway...) giữa các account."
    ],
    examTips: [
      "Cấm mọi account trong OU dùng một region hoặc dịch vụ → SCP.",
      "Cho account B truy cập tài nguyên account A → cross-account IAM Role (hoặc resource-based policy).",
      "Nhân viên đăng nhập bằng tài khoản Active Directory của công ty → IAM Identity Center hoặc federation SAML.",
      "Tạo và quản lý nhiều account theo chuẩn, ít công sức → Control Tower.",
      "Dev được tạo role nhưng không được vượt quá quyền nhất định → Permission Boundary."
    ],
    compare: [
      ["Cognito", "Danh tính cho người dùng cuối của ứng dụng, không phải nhân viên quản trị AWS."]
    ]
  },
  {
    id: "kms",
    name: "KMS, CloudHSM & Secrets",
    fullName: "AWS KMS / AWS CloudHSM / Secrets Manager / SSM Parameter Store / ACM",
    category: "Security",
    priority: 3,
    summary: "Quản lý khóa mã hóa, secret và chứng chỉ SSL/TLS.",
    keyPoints: [
      "<b>KMS:</b> AWS managed key, <b>Customer managed key</b> (tự kiểm soát key policy, bật rotation tự động), AWS owned key. Mọi lần dùng key được ghi lại trong CloudTrail.",
      "<b>Envelope encryption:</b> KMS mã hóa data key; data key mã hóa dữ liệu (cho dữ liệu lớn hơn 4 KB).",
      "<b>Multi-Region Keys:</b> cùng key material ở nhiều region.",
      "KMS key gắn với một region; copy snapshot mã hóa sang region khác thì phải mã hóa lại bằng key ở region đích.",
      "<b>CloudHSM:</b> HSM chuyên dụng single-tenant, <b>bạn tự quản lý key</b> hoàn toàn, chuẩn FIPS 140-2 Level 3 (hiện nay: loại HSM mới đạt FIPS 140-3 Level 3).",
      "<b>Secrets Manager:</b> lưu secret với <b>tự động rotation</b> (tích hợp sẵn với RDS), có phí.",
      "<b>SSM Parameter Store:</b> lưu config và secret, tier Standard miễn phí, không có rotation tự động sẵn.",
      "<b>ACM:</b> cấp và tự gia hạn chứng chỉ SSL/TLS cho ELB, CloudFront, API Gateway (chứng chỉ cho CloudFront phải tạo ở us-east-1)."
    ],
    examTips: [
      "Tự động rotation mật khẩu database → Secrets Manager.",
      "Lưu config đơn giản, rẻ → Parameter Store.",
      "Yêu cầu tuân thủ: key do khách hàng kiểm soát hoàn toàn, single-tenant HSM → CloudHSM.",
      "Cần audit ai đã dùng key → KMS customer managed key + CloudTrail.",
      "HTTPS cho ALB với chứng chỉ tự gia hạn → ACM."
    ],
    compare: []
  },
  {
    id: "security-services",
    name: "WAF, Shield, GuardDuty...",
    fullName: "AWS WAF / Shield / GuardDuty / Inspector / Macie / Security Hub / Detective / Firewall Manager",
    category: "Security",
    priority: 3,
    summary: "Nhóm dịch vụ bảo vệ và phát hiện mối đe dọa. Đề hay hỏi \"dùng dịch vụ nào\" nên cần nhớ rõ chức năng của từng cái.",
    keyPoints: [
      "<b>WAF:</b> firewall tầng 7, chặn SQL injection, XSS, rate-based rule, chặn IP/quốc gia. Gắn vào ALB, CloudFront, API Gateway, AppSync, Cognito.",
      "<b>Shield Standard:</b> miễn phí, chống DDoS tầng 3/4. <b>Shield Advanced:</b> có phí, có đội phản ứng DDoS (SRT), bảo vệ chi phí khi bị scale do tấn công.",
      "<b>GuardDuty:</b> phát hiện mối đe dọa bằng ML từ CloudTrail, VPC Flow Logs, DNS logs (ví dụ đào crypto, truy cập bất thường).",
      "<b>Inspector:</b> quét lỗ hổng (CVE) cho EC2, image trong ECR, Lambda.",
      "<b>Macie:</b> phát hiện dữ liệu nhạy cảm (PII) trong S3.",
      "<b>Security Hub:</b> tổng hợp findings từ nhiều dịch vụ bảo mật, kiểm tra theo chuẩn.",
      "<b>Detective:</b> điều tra, phân tích nguyên nhân gốc của sự cố bảo mật.",
      "<b>Firewall Manager:</b> quản lý tập trung rule WAF, Shield, Security Group trên nhiều account."
    ],
    examTips: [
      "Chặn SQL injection, XSS → WAF.",
      "Chặn IP gửi quá nhiều request → WAF rate-based rule.",
      "Bảo vệ DDoS nâng cao kèm hỗ trợ 24/7 → Shield Advanced.",
      "Tìm thông tin thẻ tín dụng hoặc PII trong S3 → Macie.",
      "Phát hiện hoạt động bất thường trong account → GuardDuty.",
      "Quét lỗ hổng phần mềm trên EC2 → Inspector.",
      "Áp rule WAF thống nhất cho mọi account trong Organization → Firewall Manager."
    ],
    compare: []
  },
  {
    id: "cognito",
    name: "Cognito",
    fullName: "Amazon Cognito",
    category: "Security",
    priority: 2,
    summary: "Quản lý danh tính người dùng cuối cho ứng dụng web và mobile.",
    keyPoints: [
      "<b>User Pools:</b> đăng ký và đăng nhập, MFA, đăng nhập bằng mạng xã hội (Google, Facebook) hoặc SAML; trả về JWT token. Tích hợp với ALB và API Gateway.",
      "<b>Identity Pools:</b> đổi danh tính (từ User Pool, mạng xã hội, hoặc khách ẩn danh) lấy <b>credential AWS tạm thời</b> để truy cập trực tiếp S3, DynamoDB..."
    ],
    examTips: [
      "Ứng dụng mobile cần đăng nhập người dùng → Cognito User Pools.",
      "Người dùng mobile upload trực tiếp lên S3 với quyền hạn chế → Cognito Identity Pools.",
      "Hàng triệu người dùng của ứng dụng → Cognito, không tạo IAM user."
    ],
    compare: [
      ["IAM", "Cho nhân viên và dịch vụ trong tổ chức, không dành cho người dùng cuối."]
    ]
  },

  // ───────────── INTEGRATION ─────────────
  {
    id: "sqs",
    name: "SQS",
    fullName: "Amazon Simple Queue Service",
    category: "Integration",
    priority: 3,
    summary: "Hàng đợi message, dùng để tách rời (decouple) các thành phần và hấp thụ tải tăng đột biến.",
    keyPoints: [
      "<b>Standard:</b> throughput gần như không giới hạn, giao <b>ít nhất một lần</b> (có thể trùng), thứ tự không đảm bảo.",
      "<b>FIFO:</b> đảm bảo thứ tự, xử lý <b>đúng một lần</b>; tên kết thúc bằng .fifo; throughput giới hạn hơn (300 msg/s, 3.000 msg/s khi batch; chế độ high throughput cao hơn).",
      "<b>Visibility timeout:</b> thời gian message bị ẩn khi đang xử lý (mặc định 30 giây).",
      "Lưu message 1 phút đến <b>14 ngày</b> (mặc định 4 ngày).",
      "<b>Dead Letter Queue (DLQ):</b> chứa message xử lý thất bại nhiều lần.",
      "<b>Long polling</b> giảm số lần gọi API rỗng và giảm chi phí.",
      "<b>Delay queue</b> trì hoãn việc giao message.",
      "Consumer (EC2/ASG/Lambda) kéo message về (pull)."
    ],
    examTips: [
      "Tách rời frontend và backend, tránh mất request khi tải đột biến → SQS.",
      "Đơn hàng phải được xử lý đúng thứ tự, không trùng → SQS FIFO.",
      "Message xử lý lỗi liên tục → DLQ.",
      "Message bị xử lý 2 lần do xử lý lâu → tăng visibility timeout.",
      "Scale worker theo độ dài hàng đợi → ASG Target Tracking theo backlog per instance (ApproximateNumberOfMessagesVisible / số instance)."
    ],
    compare: [
      ["SNS", "Pub/sub đẩy (push) tới nhiều subscriber, không lưu message."],
      ["Kinesis", "Stream dữ liệu real-time, nhiều consumer đọc lại được, giữ thứ tự theo shard."]
    ]
  },
  {
    id: "sns-eventbridge",
    name: "SNS & EventBridge",
    fullName: "Amazon Simple Notification Service / Amazon EventBridge",
    category: "Integration",
    priority: 3,
    summary: "Phát sự kiện tới nhiều nơi nhận: SNS là pub/sub đơn giản; EventBridge là event bus có rule lọc nâng cao.",
    keyPoints: [
      "<b>SNS:</b> pub/sub, một topic đẩy tới nhiều subscriber: SQS, Lambda, HTTP(S), email, SMS, mobile push.",
      "<b>Fan-out pattern:</b> SNS → nhiều SQS queue để mỗi hệ thống xử lý độc lập.",
      "SNS có <b>message filtering</b> và hỗ trợ FIFO topic (kết hợp với SQS FIFO).",
      "<b>EventBridge:</b> event bus nhận sự kiện từ dịch vụ AWS, ứng dụng tùy chỉnh, và <b>SaaS partner</b>; rule lọc theo nội dung sự kiện.",
      "<b>EventBridge Scheduler</b> / scheduled rule: chạy theo cron (thay cho cron trên EC2).",
      "EventBridge có archive và replay sự kiện; schema registry."
    ],
    examTips: [
      "Một sự kiện cần gửi tới nhiều hệ thống xử lý song song → SNS + SQS fan-out.",
      "Chạy Lambda định kỳ mỗi giờ → EventBridge scheduled rule.",
      "Phản ứng khi có sự kiện AWS (EC2 đổi trạng thái...) → EventBridge rule.",
      "Nhận sự kiện từ SaaS bên thứ ba → EventBridge."
    ],
    compare: [
      ["SQS", "Một queue cho consumer kéo về; message được lưu tới khi xử lý xong."]
    ]
  },
  {
    id: "kinesis",
    name: "Kinesis",
    fullName: "Kinesis Data Streams / Amazon Data Firehose / Managed Service for Apache Flink",
    category: "Integration",
    priority: 2,
    summary: "Thu thập và xử lý dữ liệu streaming real-time như clickstream, log, IoT.",
    keyPoints: [
      "<b>Kinesis Data Streams:</b> real-time, chia theo shard (mode provisioned hoặc on-demand), giữ dữ liệu 24 giờ đến 365 ngày, <b>đọc lại (replay)</b> được, nhiều consumer; giữ thứ tự theo partition key.",
      "<b>Amazon Data Firehose</b> (trước là Kinesis Data Firehose): <b>near real-time</b> (có buffer), hoàn toàn managed, nạp dữ liệu vào S3, Redshift, OpenSearch, Splunk...; có thể biến đổi dữ liệu bằng Lambda.",
      "<b>Managed Service for Apache Flink:</b> phân tích stream real-time bằng SQL/Flink.",
      "<b>Kinesis Video Streams:</b> stream video.",
      "<b>Amazon MSK:</b> Apache Kafka được quản lý (lựa chọn thay thế)."
    ],
    examTips: [
      "Nạp dữ liệu stream vào S3/Redshift, ít vận hành nhất → Firehose.",
      "Xử lý real-time với consumer tùy chỉnh, cần đọc lại dữ liệu → Data Streams.",
      "Công ty đang dùng Kafka → Amazon MSK."
    ],
    compare: [
      ["SQS", "Queue giữa các thành phần, mỗi message được một consumer xử lý rồi xóa."]
    ]
  },
  {
    id: "step-functions",
    name: "Step Functions",
    fullName: "AWS Step Functions",
    category: "Integration",
    priority: 1,
    summary: "Điều phối workflow nhiều bước (state machine) trên nhiều dịch vụ AWS.",
    keyPoints: [
      "Định nghĩa workflow bằng Amazon States Language; hỗ trợ nhánh logic, chạy song song, retry, catch lỗi, chờ.",
      "<b>Standard workflow</b> (chạy tới 1 năm) và <b>Express workflow</b> (khối lượng lớn, ngắn hạn).",
      "Hỗ trợ bước chờ người duyệt (callback task token)."
    ],
    examTips: [
      "Điều phối nhiều Lambda theo thứ tự, có xử lý lỗi → Step Functions.",
      "Quy trình cần bước phê duyệt thủ công → Step Functions."
    ],
    compare: []
  },

  // ───────────── MONITORING & MANAGEMENT ─────────────
  {
    id: "cloudwatch",
    name: "CloudWatch",
    fullName: "Amazon CloudWatch",
    category: "Monitoring & Management",
    priority: 3,
    summary: "Giám sát metrics, logs, alarm và dashboard.",
    keyPoints: [
      "<b>Metrics:</b> EC2 mặc định 5 phút (Detailed Monitoring: 1 phút). <b>RAM và dung lượng ổ đĩa không có sẵn</b>, cần cài <b>CloudWatch Agent</b>.",
      "<b>Alarms:</b> kích hoạt SNS, Auto Scaling, hành động EC2 (stop, terminate, reboot, recover).",
      "<b>CloudWatch Logs:</b> lưu log, metric filter, Logs Insights để truy vấn; export sang S3, stream qua subscription filter.",
      "<b>Custom metrics</b> do ứng dụng tự đẩy lên.",
      "Container Insights, Lambda Insights; Synthetics canary kiểm tra endpoint."
    ],
    examTips: [
      "Giám sát RAM của EC2 → CloudWatch Agent.",
      "Gửi email khi CPU vượt 80% → CloudWatch Alarm + SNS.",
      "Tự phục hồi EC2 khi phần cứng lỗi → Alarm với hành động recover."
    ],
    compare: [
      ["CloudTrail", "Ghi lại ai đã gọi API nào; CloudWatch theo dõi hiệu năng và log."]
    ]
  },
  {
    id: "cloudtrail-config",
    name: "CloudTrail, Config & SSM",
    fullName: "AWS CloudTrail / AWS Config / AWS Systems Manager / Trusted Advisor / AWS CloudFormation",
    category: "Monitoring & Management",
    priority: 2,
    summary: "Audit, kiểm tra tuân thủ cấu hình và quản lý vận hành.",
    keyPoints: [
      "<b>CloudTrail:</b> ghi lại mọi lời gọi API (ai, làm gì, khi nào, từ đâu). Event history 90 ngày; tạo <b>trail</b> để lưu lâu dài vào S3 (bật log file validation để chống sửa log). Organization trail cho mọi account.",
      "<b>AWS Config:</b> lịch sử cấu hình tài nguyên và rule kiểm tra tuân thủ (ví dụ phát hiện S3 bucket public); có thể tự khắc phục (remediation) bằng SSM Automation.",
      "<b>Systems Manager (SSM):</b> Session Manager (truy cập shell không cần SSH), Patch Manager, Run Command, Parameter Store, Automation.",
      "<b>Trusted Advisor:</b> khuyến nghị về chi phí, bảo mật, hiệu năng, giới hạn dịch vụ.",
      "<b>CloudFormation:</b> hạ tầng dạng code (IaC); StackSets triển khai qua nhiều account và region."
    ],
    examTips: [
      "Ai đã xóa EC2 instance? → CloudTrail.",
      "Kiểm tra tài nguyên có tuân thủ quy định cấu hình không và xem lịch sử thay đổi → AWS Config.",
      "Patch hàng loạt EC2 → SSM Patch Manager.",
      "Triển khai hạ tầng lặp lại được ở nhiều region → CloudFormation (StackSets)."
    ],
    compare: []
  },

  // ───────────── KHÁI NIỆM ─────────────
  {
    id: "global-infra",
    name: "Hạ tầng toàn cầu & HA",
    fullName: "Region, Availability Zone, Edge Location",
    category: "Khái niệm",
    priority: 3,
    summary: "Nền tảng để thiết kế hệ thống chịu lỗi (Resilient Architectures, 26% đề thi).",
    keyPoints: [
      "<b>Region:</b> khu vực địa lý, gồm nhiều AZ. Chọn region theo yêu cầu pháp lý, độ trễ, dịch vụ có sẵn và giá.",
      "<b>Availability Zone:</b> một hoặc nhiều data center độc lập trong region, kết nối độ trễ thấp.",
      "<b>Edge Location:</b> dùng cho CloudFront, Route 53, Global Accelerator.",
      "<b>High Availability:</b> chạy trên nhiều AZ (ELB + ASG nhiều AZ, RDS Multi-AZ).",
      "<b>Scaling:</b> vertical (instance to hơn) và horizontal (thêm instance).",
      "<b>Stateless application:</b> đưa session ra ElastiCache hoặc DynamoDB để scale ngang dễ dàng.",
      "<b>Loose coupling:</b> dùng SQS, SNS, EventBridge giữa các thành phần."
    ],
    examTips: [
      "Yêu cầu \"highly available\" → triển khai trên ít nhất 2 AZ.",
      "Dữ liệu không được rời khỏi quốc gia → chọn region phù hợp (có thể dùng SCP chặn region khác).",
      "Câu hỏi \"LEAST operational overhead\" → ưu tiên dịch vụ managed hoặc serverless."
    ],
    compare: []
  },
  {
    id: "dr",
    name: "Disaster Recovery",
    fullName: "Chiến lược DR: RPO & RTO",
    category: "Khái niệm",
    priority: 3,
    summary: "Bốn chiến lược DR, đánh đổi giữa chi phí và thời gian khôi phục.",
    keyPoints: [
      "<b>RPO</b> (Recovery Point Objective): lượng dữ liệu tối đa chấp nhận mất (tính theo thời gian).",
      "<b>RTO</b> (Recovery Time Objective): thời gian tối đa chấp nhận hệ thống ngừng.",
      "<b>Backup & Restore:</b> rẻ nhất, RPO/RTO tính bằng giờ.",
      "<b>Pilot Light:</b> phần lõi (database) luôn chạy và đồng bộ, phần còn lại khởi động khi có sự cố; RPO/RTO cỡ hàng chục phút.",
      "<b>Warm Standby:</b> bản thu nhỏ của toàn hệ thống luôn chạy, scale lên khi có sự cố; RTO cỡ phút.",
      "<b>Multi-Site Active-Active:</b> chạy đầy đủ ở nhiều region; RPO/RTO gần bằng 0, đắt nhất.",
      "Công cụ: AWS Backup (backup tập trung, copy sang region/account khác), AWS Elastic Disaster Recovery, Aurora Global Database, DynamoDB Global Tables, S3 CRR, Route 53 failover."
    ],
    examTips: [
      "Chi phí thấp nhất, chấp nhận vài giờ → Backup & Restore.",
      "Database phải luôn đồng bộ nhưng tiết kiệm chi phí cho phần còn lại → Pilot Light.",
      "RTO vài phút, có hệ thống chạy sẵn ở mức nhỏ → Warm Standby.",
      "RTO/RPO gần như bằng 0 → Multi-Site Active-Active.",
      "Quản lý backup tập trung cho nhiều dịch vụ và account → AWS Backup."
    ],
    compare: []
  },
  {
    id: "cost",
    name: "Tối ưu chi phí",
    fullName: "Cost Optimization (20% đề thi)",
    category: "Khái niệm",
    priority: 3,
    summary: "Các nguyên tắc và công cụ tối ưu chi phí hay gặp trong đề.",
    keyPoints: [
      "<b>Compute:</b> Savings Plans / Reserved cho tải ổn định, Spot cho tải chịu gián đoạn, right-sizing, Graviton (ARM) cho giá/hiệu năng tốt hơn.",
      "<b>Storage:</b> S3 lifecycle, Intelligent-Tiering, gp2 → gp3, xóa snapshot và EBS không dùng.",
      "<b>Network:</b> truyền dữ liệu <b>vào</b> AWS miễn phí; truyền giữa các AZ và ra internet có phí. Dùng Gateway Endpoint thay NAT Gateway cho traffic S3/DynamoDB. CloudFront giảm chi phí truyền dữ liệu ra ngoài.",
      "<b>Serverless</b> (Lambda, Fargate, DynamoDB on-demand, Aurora Serverless) cho tải không đều.",
      "<b>Công cụ:</b> Cost Explorer (phân tích, dự báo) · AWS Budgets (cảnh báo vượt ngân sách) · Cost and Usage Report (chi tiết nhất) · Compute Optimizer (gợi ý right-sizing) · Cost Allocation Tags.",
      "Tắt môi trường dev/test ngoài giờ làm việc (Instance Scheduler, scheduled scaling)."
    ],
    examTips: [
      "Chi phí NAT Gateway cao vì traffic tới S3 → Gateway VPC Endpoint.",
      "Nhận cảnh báo khi chi tiêu vượt ngưỡng → AWS Budgets.",
      "Tìm instance đang dùng thừa tài nguyên → Compute Optimizer.",
      "Phân bổ chi phí theo phòng ban → Cost Allocation Tags."
    ],
    compare: []
  }
];

// Các pattern kiến trúc: những dịch vụ thường đi cùng nhau.
// flow: các bước theo thứ tự; dạng "Tên hiển thị|id-dịch-vụ" để tạo link, hoặc chỉ "Tên" nếu không link.
// services: id các dịch vụ liên quan; pattern sẽ hiện trong trang chi tiết của các dịch vụ này.
const PATTERNS = [
  // ── Web & Frontend ──
  {
    id: "static-site",
    group: "Web & Frontend",
    title: "Host frontend tĩnh (SPA / static website)",
    flow: ["Người dùng", "Route 53|route53", "CloudFront|cloudfront", "S3 (private, OAC)|s3"],
    desc: "Build React/Vue/Angular thành file tĩnh và đặt trên S3. CloudFront cache tại edge và gắn HTTPS bằng chứng chỉ ACM (tạo ở us-east-1). OAC giữ bucket ở chế độ private. Route 53 dùng Alias record trỏ domain về CloudFront.",
    when: "Website tĩnh, người dùng toàn cầu, chi phí thấp, không cần server."
  },
  {
    id: "three-tier",
    group: "Web & Frontend",
    title: "Web app 3 tầng có high availability",
    flow: ["Route 53|route53", "ALB|elb", "EC2 trong ASG (nhiều AZ)|asg", "ElastiCache|elasticache", "RDS Multi-AZ|rds"],
    desc: "ALB ở public subnet; EC2 trong ASG ở private subnet trên ít nhất 2 AZ; database ở private subnet với Multi-AZ. Session lưu ở ElastiCache hoặc DynamoDB để EC2 stateless. EC2 đi ra internet qua NAT Gateway mỗi AZ.",
    when: "Kiến trúc web cổ điển cần highly available và scalable.",
    services: ["vpc", "ec2"]
  },
  {
    id: "web-protection",
    group: "Web & Frontend",
    title: "Bảo vệ ứng dụng web trước tấn công",
    flow: ["Người dùng", "WAF + Shield|security-services", "CloudFront|cloudfront", "ALB|elb", "Ứng dụng"],
    desc: "WAF chặn SQL injection, XSS và lọc theo rate/IP/quốc gia. Shield Standard chống DDoS tầng 3/4 miễn phí; Shield Advanced cho mức bảo vệ cao hơn. Origin chỉ nhận traffic từ CloudFront (custom header hoặc managed prefix list).",
    when: "Đề nhắc tới SQL injection, DDoS, chặn IP hoặc chặn quốc gia."
  },
  {
    id: "containers-web",
    group: "Web & Frontend",
    title: "Ứng dụng container không cần quản lý server",
    flow: ["ALB|elb", "ECS trên Fargate|containers", "EFS (dữ liệu dùng chung)|efs-fsx"],
    desc: "Image lưu trong ECR. ALB routing theo path tới từng service. Các task cần chia sẻ file thì mount EFS. Secret lấy từ Secrets Manager qua task definition.",
    when: "Container, microservices, \"không muốn quản lý server\"."
  },
  {
    id: "global-tcp",
    group: "Web & Frontend",
    title: "Ứng dụng TCP/UDP toàn cầu cần IP tĩnh",
    flow: ["Người dùng", "Global Accelerator|cloudfront", "NLB ở nhiều region|elb", "EC2|ec2"],
    desc: "Global Accelerator cấp 2 IP anycast tĩnh, đưa traffic vào mạng AWS gần người dùng nhất và failover giữa các region trong vài giây.",
    when: "Game, VoIP, IoT; đối tác cần whitelist IP cố định."
  },

  // ── Serverless & Event-driven ──
  {
    id: "serverless-api",
    group: "Serverless & Event-driven",
    title: "Backend API serverless",
    flow: ["Client", "Cognito User Pools|cognito", "API Gateway|apigw", "Lambda|lambda", "DynamoDB|dynamodb"],
    desc: "Cognito xác thực người dùng và cấp JWT; API Gateway kiểm tra token, throttling, cache. Lambda xử lý logic; DynamoDB lưu dữ liệu. Kết hợp với pattern host frontend trên S3 + CloudFront là thành một web app full-serverless.",
    when: "\"Serverless\", \"least operational overhead\", tải không đều."
  },
  {
    id: "s3-event",
    group: "Serverless & Event-driven",
    title: "Xử lý file khi upload lên S3",
    flow: ["Upload", "S3|s3", "S3 Event Notification", "Lambda|lambda", "S3 / DynamoDB"],
    desc: "Mỗi object mới kích hoạt Lambda để tạo thumbnail, quét file, trích metadata. Khi lượng file lớn hoặc cần retry, đặt SQS ở giữa: S3 → SQS → Lambda.",
    when: "Tạo thumbnail, xử lý ảnh/video/tài liệu ngay khi upload."
  },
  {
    id: "mobile-upload",
    group: "Serverless & Event-driven",
    title: "Client upload trực tiếp lên S3",
    flow: ["App mobile / web", "Cognito Identity Pools|cognito", "S3|s3"],
    desc: "Client nhận credential tạm thời (Identity Pools) hoặc pre-signed URL (tính năng của S3, do backend tạo), rồi upload thẳng lên S3 thay vì đi qua server, giảm tải và chi phí.",
    when: "Người dùng upload file lớn; không muốn file đi qua EC2."
  },
  {
    id: "queue-decouple",
    group: "Serverless & Event-driven",
    title: "Tách rời bằng hàng đợi (decoupling)",
    flow: ["Producer (web tier)", "SQS|sqs", "Worker EC2 trong ASG / Lambda|asg"],
    desc: "Request được ghi vào SQS để không bị mất khi tải tăng đột biến. Worker scale theo độ dài hàng đợi. Message lỗi nhiều lần chuyển sang DLQ. Cần thứ tự và không trùng thì dùng FIFO.",
    when: "\"Decouple\", \"không mất request khi tải đột biến\", xử lý bất đồng bộ.",
    services: ["ec2", "lambda"]
  },
  {
    id: "fan-out",
    group: "Serverless & Event-driven",
    title: "Fan-out: một sự kiện, nhiều nơi xử lý",
    flow: ["Sự kiện (đơn hàng mới)", "SNS topic|sns-eventbridge", "Nhiều SQS queue|sqs", "Các service xử lý độc lập"],
    desc: "Mỗi hệ thống (thanh toán, kho, email) có queue riêng nên xử lý song song và không ảnh hưởng lẫn nhau. Dùng SNS message filtering để mỗi queue chỉ nhận loại message cần thiết.",
    when: "Một sự kiện cần gửi tới nhiều hệ thống, đảm bảo không mất message."
  },
  {
    id: "dynamo-stream",
    group: "Serverless & Event-driven",
    title: "Phản ứng khi dữ liệu thay đổi",
    flow: ["DynamoDB|dynamodb", "DynamoDB Streams", "Lambda|lambda", "SNS / OpenSearch / bảng khác"],
    desc: "Mỗi thay đổi item kích hoạt Lambda để gửi thông báo, đồng bộ index tìm kiếm, hoặc ghi audit.",
    when: "\"Khi có item mới\", \"gửi email khi đơn hàng được tạo\"."
  },
  {
    id: "scheduled-job",
    group: "Serverless & Event-driven",
    title: "Chạy job định kỳ không cần server",
    flow: ["EventBridge Scheduler|sns-eventbridge", "Lambda / ECS task|lambda"],
    desc: "Thay cho cron job trên EC2. Job ngắn dưới 15 phút dùng Lambda; job dài hơn chạy ECS task trên Fargate.",
    when: "Chạy script theo lịch, muốn bỏ EC2 chỉ để chạy cron."
  },
  {
    id: "workflow",
    group: "Serverless & Event-driven",
    title: "Workflow nhiều bước",
    flow: ["Trigger", "Step Functions|step-functions", "Lambda / ECS / dịch vụ AWS|lambda"],
    desc: "Step Functions điều phối thứ tự các bước, rẽ nhánh, chạy song song, retry và xử lý lỗi; hỗ trợ bước chờ người duyệt.",
    when: "Quy trình nhiều bước, cần retry hoặc phê duyệt thủ công."
  },
  {
    id: "lambda-rds",
    group: "Serverless & Event-driven",
    title: "Lambda kết nối database quan hệ",
    flow: ["Lambda (trong VPC)|lambda", "RDS Proxy|rds", "RDS / Aurora|aurora"],
    desc: "RDS Proxy gom kết nối nên hàng nghìn Lambda chạy đồng thời không làm cạn connection của DB. Thông tin đăng nhập DB lưu trong Secrets Manager.",
    when: "\"Too many connections\" khi Lambda scale.",
    services: ["kms"]
  },

  // ── Dữ liệu & Phân tích ──
  {
    id: "streaming",
    group: "Dữ liệu & Phân tích",
    title: "Thu thập dữ liệu streaming",
    flow: ["Producer (clickstream, IoT)", "Kinesis Data Streams|kinesis", "Data Firehose|kinesis", "S3|s3"],
    desc: "Data Streams cho xử lý real-time và đọc lại dữ liệu; Firehose đọc thẳng từ Data Streams để nạp vào S3. Lambda hoặc Managed Service for Apache Flink là bước xử lý tùy chọn, đọc song song từ Data Streams. Nếu chỉ cần nạp vào S3/Redshift/OpenSearch thì dùng thẳng Firehose cho đơn giản.",
    when: "Dữ liệu real-time, clickstream, log, IoT."
  },
  {
    id: "data-lake",
    group: "Dữ liệu & Phân tích",
    title: "Data lake serverless trên S3",
    flow: ["S3 (Parquet, partition)|s3", "Glue Crawler / Data Catalog|analytics", "Athena|analytics", "QuickSight"],
    desc: "Glue khám phá schema và chuyển CSV/JSON sang Parquet. Athena chạy SQL trực tiếp trên S3, trả tiền theo dữ liệu quét. QuickSight làm dashboard.",
    when: "Truy vấn ad-hoc dữ liệu trên S3, không muốn quản lý cluster."
  },
  {
    id: "log-archive",
    group: "Dữ liệu & Phân tích",
    title: "Lưu trữ log lâu dài giá rẻ",
    flow: ["CloudWatch Logs|cloudwatch", "Subscription filter", "Data Firehose|kinesis", "S3|s3", "Lifecycle → Glacier|s3-classes"],
    desc: "Log mới tra cứu bằng CloudWatch Logs Insights; log cũ chuyển sang S3 rồi Glacier theo lifecycle để tiết kiệm. Truy vấn log trên S3 bằng Athena khi cần.",
    when: "Giữ log nhiều năm cho tuân thủ với chi phí thấp."
  },
  {
    id: "read-scaling",
    group: "Dữ liệu & Phân tích",
    title: "Giảm tải đọc cho database",
    flow: ["Ứng dụng", "ElastiCache (cache-aside)|elasticache", "RDS / Aurora + Read Replicas|rds"],
    desc: "Truy vấn lặp lại lấy từ cache; truy vấn báo cáo chuyển sang Read Replica. Với DynamoDB thì dùng DAX.",
    when: "DB quá tải do đọc, cần giảm độ trễ.",
    services: ["aurora", "dynamodb"]
  },

  // ── Mạng & Hybrid ──
  {
    id: "private-s3",
    group: "Mạng & Hybrid",
    title: "Truy cập S3 từ private subnet",
    flow: ["EC2 trong private subnet|vpc", "VPC Gateway Endpoint", "S3 / DynamoDB|s3"],
    desc: "Traffic tới S3/DynamoDB đi trong mạng AWS, không qua internet, không tốn phí NAT Gateway. Bucket policy có thể giới hạn chỉ cho truy cập qua endpoint (aws:SourceVpce). Các dịch vụ khác dùng Interface Endpoint.",
    when: "\"Không đi qua internet\", giảm chi phí NAT Gateway.",
    services: ["cost", "dynamodb"]
  },
  {
    id: "hybrid",
    group: "Mạng & Hybrid",
    title: "Kết nối on-premises với nhiều VPC",
    flow: ["Data center", "Direct Connect (chính) + VPN (dự phòng)|hybrid-network", "Transit Gateway|vpc", "Nhiều VPC"],
    desc: "Direct Connect cho băng thông ổn định; Site-to-Site VPN làm đường dự phòng rẻ. Transit Gateway là hub cho mọi VPC. Cần mã hóa trên DX thì chạy VPN qua DX.",
    when: "Hybrid cloud, nhiều VPC, yêu cầu băng thông ổn định."
  },
  {
    id: "data-migration",
    group: "Mạng & Hybrid",
    title: "Di chuyển dữ liệu lên AWS",
    flow: ["NAS / file server on-premises", "DataSync (online) hoặc Snowball (offline)|hybrid-storage", "S3 / EFS / FSx|efs-fsx"],
    desc: "Mạng đủ nhanh thì dùng DataSync (có lịch, giữ metadata). Dữ liệu cỡ trăm TB trở lên hoặc mạng yếu thì dùng Snowball (hiện nay: từ 07/11/2025 Snowball Edge chỉ còn cho khách hàng cũ; khách mới dùng AWS Data Transfer Terminal để chuyển vật lý). Ứng dụng vẫn cần truy cập dạng NFS/SMB từ on-premises thì dùng Storage Gateway.",
    when: "Migration dữ liệu lớn; chọn theo băng thông và thời hạn."
  },

  // ── HA & DR ──
  {
    id: "multi-region",
    group: "HA & Disaster Recovery",
    title: "Ứng dụng multi-region",
    flow: ["Route 53 (latency / failover)|route53", "ALB ở mỗi region|elb", "Aurora Global DB / DynamoDB Global Tables|aurora"],
    desc: "Route 53 đưa người dùng tới region gần nhất hoặc chuyển sang region dự phòng khi health check lỗi. Database sao chép giữa các region với độ trễ thấp. S3 dùng Cross-Region Replication.",
    when: "DR với RPO/RTO thấp, người dùng toàn cầu.",
    services: ["dynamodb", "dr", "global-infra"]
  },
  {
    id: "backup",
    group: "HA & Disaster Recovery",
    title: "Backup tập trung",
    flow: ["EBS / RDS / DynamoDB / EFS", "AWS Backup (backup plan)|dr", "Copy sang region / account khác"],
    desc: "AWS Backup quản lý lịch và thời gian giữ backup cho nhiều dịch vụ ở một chỗ. Copy sang account khác giúp chống xóa nhầm hoặc ransomware; Backup Vault Lock chống xóa backup.",
    when: "Backup nhiều dịch vụ, nhiều account, yêu cầu tuân thủ.",
    services: ["ebs", "rds"]
  },
  {
    id: "self-healing",
    group: "HA & Disaster Recovery",
    title: "Giám sát và tự phục hồi",
    flow: ["CloudWatch metric|cloudwatch", "CloudWatch Alarm", "SNS (thông báo)|sns-eventbridge", "ASG / EC2 recover|asg"],
    desc: "Alarm vừa gửi thông báo qua SNS vừa kích hoạt hành động: scale ASG hoặc recover EC2. ASG dùng ELB health check để thay instance lỗi.",
    when: "Tự động phát hiện và xử lý sự cố, thông báo cho đội vận hành."
  },

  // ── Bảo mật & Quản trị ──
  {
    id: "multi-account",
    group: "Bảo mật & Quản trị",
    title: "Quản trị nhiều account",
    flow: ["Organizations + Control Tower|iam", "SCP chặn hành động / region", "IAM Identity Center (SSO)", "Các account thành viên"],
    desc: "Control Tower dựng landing zone theo best practice. SCP đặt giới hạn quyền tối đa cho từng OU. Nhân viên đăng nhập một lần qua IAM Identity Center. Log tập trung bằng Organization trail của CloudTrail.",
    when: "Nhiều account, nhiều team, cần kiểm soát tập trung.",
    services: ["cloudtrail-config"]
  },
  {
    id: "threat-response",
    group: "Bảo mật & Quản trị",
    title: "Phát hiện và tự động xử lý mối đe dọa",
    flow: ["GuardDuty / Config rule|security-services", "EventBridge|sns-eventbridge", "Lambda / SSM Automation|lambda", "SNS thông báo"],
    desc: "Finding từ GuardDuty hoặc vi phạm từ AWS Config được đẩy qua EventBridge để tự động cô lập instance, sửa cấu hình (ví dụ tắt public bucket), và báo cho đội bảo mật.",
    when: "\"Tự động khắc phục\" (auto remediation) sự cố bảo mật.",
    services: ["cloudtrail-config"]
  },
  {
    id: "encryption",
    group: "Bảo mật & Quản trị",
    title: "Mã hóa dữ liệu có kiểm soát và audit",
    flow: ["KMS customer managed key|kms", "S3 (SSE-KMS) / EBS / RDS (mã hóa bằng KMS)|ebs", "CloudTrail ghi lại việc dùng key|cloudtrail-config"],
    desc: "Key policy quy định ai được dùng key; mọi lần mã hóa/giải mã đều được CloudTrail ghi lại. Copy snapshot EBS/RDS (hoặc AWS Backup) sang region khác luôn được mã hóa lại bằng key ở region đích, kể cả khi dùng multi-region key. Riêng S3 replication có thể dùng bản replica của multi-region key ở region đích.",
    when: "Yêu cầu kiểm soát key, audit, tuân thủ.",
    services: ["s3", "rds"]
  },

  // ── Chi phí & Hiệu năng ──
  {
    id: "cost-compute",
    group: "Chi phí & Hiệu năng",
    title: "Kết hợp các hình thức mua EC2",
    flow: ["Savings Plans / RI (tải nền)|cost", "On-Demand (tải dao động)|ec2", "Spot (tải chịu gián đoạn)|asg"],
    desc: "ASG với mixed instances policy: phần nền chạy On-Demand được phủ bởi Savings Plans, phần tăng thêm dùng Spot để giảm chi phí.",
    when: "Tối ưu chi phí compute cho tải có phần cố định và phần biến động."
  },
  {
    id: "hpc",
    group: "Chi phí & Hiệu năng",
    title: "HPC / Machine learning hiệu năng cao",
    flow: ["S3 (dữ liệu gốc)|s3", "FSx for Lustre|efs-fsx", "EC2 trong Cluster Placement Group|ec2"],
    desc: "FSx for Lustre liên kết với S3 để đọc dữ liệu với throughput cao. Cluster placement group (có thể kèm Elastic Fabric Adapter) cho độ trễ mạng thấp giữa các node.",
    when: "HPC, mô phỏng, ML training cần throughput và độ trễ thấp."
  }
];

