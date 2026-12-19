// Các pattern kiến trúc: những dịch vụ thường đi cùng nhau. Schema: xem data/README.md
SAA.add("patterns", [
  {
    "id": "static-site",
    "group": "Web & Frontend",
    "title": "Host frontend tĩnh (SPA / static website)",
    "flow": [
      {"label": "Người dùng"},
      {"label": "Route 53", "service": "route53"},
      {"label": "CloudFront", "service": "cloudfront"},
      {"label": "S3 (private, OAC)", "service": "s3"}
    ],
    "desc": "Build React/Vue/Angular thành file tĩnh và đặt trên S3. CloudFront cache tại edge và gắn HTTPS bằng chứng chỉ ACM (tạo ở us-east-1). OAC giữ bucket ở chế độ private. Route 53 dùng Alias record trỏ domain về CloudFront.",
    "when": "Website tĩnh, người dùng toàn cầu, chi phí thấp, không cần server."
  },
  {
    "id": "three-tier",
    "group": "Web & Frontend",
    "title": "Web app 3 tầng có high availability",
    "flow": [
      {"label": "Route 53", "service": "route53"},
      {"label": "ALB", "service": "elb"},
      {"label": "EC2 trong ASG (nhiều AZ)", "service": "asg"},
      {"label": "ElastiCache", "service": "elasticache"},
      {"label": "RDS Multi-AZ", "service": "rds"}
    ],
    "desc": "ALB ở public subnet; EC2 trong ASG ở private subnet trên ít nhất 2 AZ; database ở private subnet với Multi-AZ. Session lưu ở ElastiCache hoặc DynamoDB để EC2 stateless. EC2 đi ra internet qua NAT Gateway mỗi AZ.",
    "when": "Kiến trúc web cổ điển cần highly available và scalable.",
    "services": ["vpc", "ec2"]
  },
  {
    "id": "web-protection",
    "group": "Web & Frontend",
    "title": "Bảo vệ ứng dụng web trước tấn công",
    "flow": [
      {"label": "Người dùng"},
      {"label": "WAF + Shield", "service": "security-services"},
      {"label": "CloudFront", "service": "cloudfront"},
      {"label": "ALB", "service": "elb"},
      {"label": "Ứng dụng"}
    ],
    "desc": "WAF chặn SQL injection, XSS và lọc theo rate/IP/quốc gia. Shield Standard chống DDoS tầng 3/4 miễn phí; Shield Advanced cho mức bảo vệ cao hơn. Origin chỉ nhận traffic từ CloudFront (custom header hoặc managed prefix list).",
    "when": "Đề nhắc tới SQL injection, DDoS, chặn IP hoặc chặn quốc gia."
  },
  {
    "id": "containers-web",
    "group": "Web & Frontend",
    "title": "Ứng dụng container không cần quản lý server",
    "flow": [
      {"label": "ALB", "service": "elb"},
      {"label": "ECS trên Fargate", "service": "containers"},
      {"label": "EFS (dữ liệu dùng chung)", "service": "efs-fsx"}
    ],
    "desc": "Image lưu trong ECR. ALB routing theo path tới từng service. Các task cần chia sẻ file thì mount EFS. Secret lấy từ Secrets Manager qua task definition.",
    "when": "Container, microservices, \"không muốn quản lý server\"."
  },
  {
    "id": "global-tcp",
    "group": "Web & Frontend",
    "title": "Ứng dụng TCP/UDP toàn cầu cần IP tĩnh",
    "flow": [
      {"label": "Người dùng"},
      {"label": "Global Accelerator", "service": "cloudfront"},
      {"label": "NLB ở nhiều region", "service": "elb"},
      {"label": "EC2", "service": "ec2"}
    ],
    "desc": "Global Accelerator cấp 2 IP anycast tĩnh, đưa traffic vào mạng AWS gần người dùng nhất và failover giữa các region trong vài giây.",
    "when": "Game, VoIP, IoT; đối tác cần whitelist IP cố định."
  },
  {
    "id": "serverless-api",
    "group": "Serverless & Event-driven",
    "title": "Backend API serverless",
    "flow": [
      {"label": "Client"},
      {"label": "Cognito User Pools", "service": "cognito"},
      {"label": "API Gateway", "service": "apigw"},
      {"label": "Lambda", "service": "lambda"},
      {"label": "DynamoDB", "service": "dynamodb"}
    ],
    "desc": "Cognito xác thực người dùng và cấp JWT; API Gateway kiểm tra token, throttling, cache. Lambda xử lý logic; DynamoDB lưu dữ liệu. Kết hợp với pattern host frontend trên S3 + CloudFront là thành một web app full-serverless.",
    "when": "\"Serverless\", \"least operational overhead\", tải không đều."
  },
  {
    "id": "s3-event",
    "group": "Serverless & Event-driven",
    "title": "Xử lý file khi upload lên S3",
    "flow": [
      {"label": "Upload"},
      {"label": "S3", "service": "s3"},
      {"label": "S3 Event Notification"},
      {"label": "Lambda", "service": "lambda"},
      {"label": "S3 / DynamoDB"}
    ],
    "desc": "Mỗi object mới kích hoạt Lambda để tạo thumbnail, quét file, trích metadata. Khi lượng file lớn hoặc cần retry, đặt SQS ở giữa: S3 → SQS → Lambda.",
    "when": "Tạo thumbnail, xử lý ảnh/video/tài liệu ngay khi upload."
  },
  {
    "id": "document-ai",
    "group": "Serverless & Event-driven",
    "title": "Phân tích nội dung tài liệu bằng AI",
    "flow": [
      {"label": "PDF / tài liệu scan trên S3", "service": "s3"},
      {"label": "Textract", "service": "ai-ml"},
      {"label": "Comprehend", "service": "ai-ml"},
      {"label": "Kết quả trên S3", "service": "s3"},
      {"label": "Athena / QuickSight", "service": "analytics"}
    ],
    "desc": "Textract trích text, form và bảng từ tài liệu. Comprehend phân tích sentiment, entity, key phrase của text đó. Kết quả JSON lưu ở S3 để query bằng Athena hoặc vẽ dashboard bằng QuickSight. Lambda hoặc Step Functions điều phối các bước khi có file mới.",
    "when": "\"Analyze sentiment / tone\" của tài liệu, bài báo, hồ sơ scan; \"least operational overhead\".",
    "services": ["lambda", "step-functions"]
  },
  {
    "id": "mobile-upload",
    "group": "Serverless & Event-driven",
    "title": "Client upload trực tiếp lên S3",
    "flow": [
      {"label": "App mobile / web"},
      {"label": "Cognito Identity Pools", "service": "cognito"},
      {"label": "S3", "service": "s3"}
    ],
    "desc": "Client nhận credential tạm thời (Identity Pools) hoặc pre-signed URL (tính năng của S3, do backend tạo), rồi upload thẳng lên S3 thay vì đi qua server, giảm tải và chi phí.",
    "when": "Người dùng upload file lớn; không muốn file đi qua EC2."
  },
  {
    "id": "queue-decouple",
    "group": "Serverless & Event-driven",
    "title": "Tách rời bằng hàng đợi (decoupling)",
    "flow": [
      {"label": "Producer (web tier)"},
      {"label": "SQS", "service": "sqs"},
      {"label": "Worker EC2 trong ASG / Lambda", "service": "asg"}
    ],
    "desc": "Request được ghi vào SQS để không bị mất khi tải tăng đột biến. Worker scale theo độ dài hàng đợi. Message lỗi nhiều lần chuyển sang DLQ. Cần thứ tự và không trùng thì dùng FIFO.",
    "when": "\"Decouple\", \"không mất request khi tải đột biến\", xử lý bất đồng bộ.",
    "services": ["ec2", "lambda"]
  },
  {
    "id": "fan-out",
    "group": "Serverless & Event-driven",
    "title": "Fan-out: một sự kiện, nhiều nơi xử lý",
    "flow": [
      {"label": "Sự kiện (đơn hàng mới)"},
      {"label": "SNS topic", "service": "sns-eventbridge"},
      {"label": "Nhiều SQS queue", "service": "sqs"},
      {"label": "Các service xử lý độc lập"}
    ],
    "desc": "Mỗi hệ thống (thanh toán, kho, email) có queue riêng nên xử lý song song và không ảnh hưởng lẫn nhau. Dùng SNS message filtering để mỗi queue chỉ nhận loại message cần thiết.",
    "when": "Một sự kiện cần gửi tới nhiều hệ thống, đảm bảo không mất message."
  },
  {
    "id": "dynamo-stream",
    "group": "Serverless & Event-driven",
    "title": "Phản ứng khi dữ liệu thay đổi",
    "flow": [
      {"label": "DynamoDB", "service": "dynamodb"},
      {"label": "DynamoDB Streams"},
      {"label": "Lambda", "service": "lambda"},
      {"label": "SNS / OpenSearch / bảng khác"}
    ],
    "desc": "Mỗi thay đổi item kích hoạt Lambda để gửi thông báo, đồng bộ index tìm kiếm, hoặc ghi audit.",
    "when": "\"Khi có item mới\", \"gửi email khi đơn hàng được tạo\"."
  },
  {
    "id": "scheduled-job",
    "group": "Serverless & Event-driven",
    "title": "Chạy job định kỳ không cần server",
    "flow": [
      {"label": "EventBridge Scheduler", "service": "sns-eventbridge"},
      {"label": "Lambda / ECS task", "service": "lambda"}
    ],
    "desc": "Thay cho cron job trên EC2. Job ngắn dưới 15 phút dùng Lambda; job dài hơn chạy ECS task trên Fargate.",
    "when": "Chạy script theo lịch, muốn bỏ EC2 chỉ để chạy cron."
  },
  {
    "id": "workflow",
    "group": "Serverless & Event-driven",
    "title": "Workflow nhiều bước",
    "flow": [
      {"label": "Trigger"},
      {"label": "Step Functions", "service": "step-functions"},
      {"label": "Lambda / ECS / dịch vụ AWS", "service": "lambda"}
    ],
    "desc": "Step Functions điều phối thứ tự các bước, rẽ nhánh, chạy song song, retry và xử lý lỗi; hỗ trợ bước chờ người duyệt.",
    "when": "Quy trình nhiều bước, cần retry hoặc phê duyệt thủ công."
  },
  {
    "id": "lambda-rds",
    "group": "Serverless & Event-driven",
    "title": "Lambda kết nối database quan hệ",
    "flow": [
      {"label": "Lambda (trong VPC)", "service": "lambda"},
      {"label": "RDS Proxy", "service": "rds"},
      {"label": "RDS / Aurora", "service": "aurora"}
    ],
    "desc": "RDS Proxy gom kết nối nên hàng nghìn Lambda chạy đồng thời không làm cạn connection của DB. Thông tin đăng nhập DB lưu trong Secrets Manager.",
    "when": "\"Too many connections\" khi Lambda scale.",
    "services": ["kms"]
  },
  {
    "id": "streaming",
    "group": "Dữ liệu & Phân tích",
    "title": "Thu thập dữ liệu streaming",
    "flow": [
      {"label": "Producer (clickstream, IoT)"},
      {"label": "Kinesis Data Streams", "service": "kinesis"},
      {"label": "Data Firehose", "service": "kinesis"},
      {"label": "S3", "service": "s3"}
    ],
    "desc": "Data Streams cho xử lý real-time và đọc lại dữ liệu; Firehose đọc thẳng từ Data Streams để nạp vào S3. Lambda hoặc Managed Service for Apache Flink là bước xử lý tùy chọn, đọc song song từ Data Streams. Nếu chỉ cần nạp vào S3/Redshift/OpenSearch thì dùng thẳng Firehose cho đơn giản.",
    "when": "Dữ liệu real-time, clickstream, log, IoT."
  },
  {
    "id": "data-lake",
    "group": "Dữ liệu & Phân tích",
    "title": "Data lake serverless trên S3",
    "flow": [
      {"label": "S3 (Parquet, partition)", "service": "s3"},
      {"label": "Glue Crawler / Data Catalog", "service": "analytics"},
      {"label": "Athena", "service": "analytics"},
      {"label": "QuickSight"}
    ],
    "desc": "Glue khám phá schema và chuyển CSV/JSON sang Parquet. Athena chạy SQL trực tiếp trên S3, trả tiền theo dữ liệu quét. QuickSight làm dashboard.",
    "when": "Truy vấn ad-hoc dữ liệu trên S3, không muốn quản lý cluster."
  },
  {
    "id": "log-archive",
    "group": "Dữ liệu & Phân tích",
    "title": "Lưu trữ log lâu dài giá rẻ",
    "flow": [
      {"label": "CloudWatch Logs", "service": "cloudwatch"},
      {"label": "Subscription filter"},
      {"label": "Data Firehose", "service": "kinesis"},
      {"label": "S3", "service": "s3"},
      {"label": "Lifecycle → Glacier", "service": "s3-classes"}
    ],
    "desc": "Log mới tra cứu bằng CloudWatch Logs Insights; log cũ chuyển sang S3 rồi Glacier theo lifecycle để tiết kiệm. Truy vấn log trên S3 bằng Athena khi cần.",
    "when": "Giữ log nhiều năm cho tuân thủ với chi phí thấp."
  },
  {
    "id": "read-scaling",
    "group": "Dữ liệu & Phân tích",
    "title": "Giảm tải đọc cho database",
    "flow": [
      {"label": "Ứng dụng"},
      {"label": "ElastiCache (cache-aside)", "service": "elasticache"},
      {"label": "RDS / Aurora + Read Replicas", "service": "rds"}
    ],
    "desc": "Truy vấn lặp lại lấy từ cache; truy vấn báo cáo chuyển sang Read Replica. Với DynamoDB thì dùng DAX.",
    "when": "DB quá tải do đọc, cần giảm độ trễ.",
    "services": ["aurora", "dynamodb"]
  },
  {
    "id": "private-s3",
    "group": "Mạng & Hybrid",
    "title": "Truy cập S3 từ private subnet",
    "flow": [
      {"label": "EC2 trong private subnet", "service": "vpc"},
      {"label": "VPC Gateway Endpoint"},
      {"label": "S3 / DynamoDB", "service": "s3"}
    ],
    "desc": "Traffic tới S3/DynamoDB đi trong mạng AWS, không qua internet, không tốn phí NAT Gateway. Bucket policy có thể giới hạn chỉ cho truy cập qua endpoint (aws:SourceVpce). Các dịch vụ khác dùng Interface Endpoint.",
    "when": "\"Không đi qua internet\", giảm chi phí NAT Gateway.",
    "services": ["cost", "dynamodb"]
  },
  {
    "id": "hybrid",
    "group": "Mạng & Hybrid",
    "title": "Kết nối on-premises với nhiều VPC",
    "flow": [
      {"label": "Data center"},
      {"label": "Direct Connect (chính) + VPN (dự phòng)", "service": "hybrid-network"},
      {"label": "Transit Gateway", "service": "vpc"},
      {"label": "Nhiều VPC"}
    ],
    "desc": "Direct Connect cho băng thông ổn định; Site-to-Site VPN làm đường dự phòng rẻ. Transit Gateway là hub cho mọi VPC. Cần mã hóa trên DX thì chạy VPN qua DX.",
    "when": "Hybrid cloud, nhiều VPC, yêu cầu băng thông ổn định."
  },
  {
    "id": "data-migration",
    "group": "Mạng & Hybrid",
    "title": "Di chuyển dữ liệu lên AWS",
    "flow": [
      {"label": "NAS / file server on-premises"},
      {"label": "DataSync (online) hoặc Snowball (offline)", "service": "hybrid-storage"},
      {"label": "S3 / EFS / FSx", "service": "efs-fsx"}
    ],
    "desc": "Mạng đủ nhanh thì dùng DataSync (có lịch, giữ metadata). Dữ liệu cỡ trăm TB trở lên hoặc mạng yếu thì dùng Snowball (hiện nay: từ 07/11/2025 Snowball Edge chỉ còn cho khách hàng cũ; khách mới dùng AWS Data Transfer Terminal để chuyển vật lý). Ứng dụng vẫn cần truy cập dạng NFS/SMB từ on-premises thì dùng Storage Gateway.",
    "when": "Migration dữ liệu lớn; chọn theo băng thông và thời hạn."
  },
  {
    "id": "db-migration",
    "group": "Mạng & Hybrid",
    "title": "Di chuyển database với downtime tối thiểu",
    "flow": [
      {"label": "Oracle on-premises"},
      {"label": "SCT (đổi schema)", "service": "migration"},
      {"label": "DMS full load + CDC", "service": "migration"},
      {"label": "Aurora PostgreSQL", "service": "aurora"}
    ],
    "desc": "SCT chuyển đổi schema và stored procedure, DMS chép dữ liệu rồi đồng bộ thay đổi liên tục trong khi database cũ vẫn chạy. Khi hai bên khớp nhau thì chuyển ứng dụng sang database mới. Cùng engine (MySQL sang RDS MySQL) thì không cần SCT.",
    "when": "Đề nhắc tới migrate database, đổi engine, \"minimal downtime\".",
    "services": ["rds"]
  },
  {
    "id": "multi-region",
    "group": "HA & Disaster Recovery",
    "title": "Ứng dụng multi-region",
    "flow": [
      {"label": "Route 53 (latency / failover)", "service": "route53"},
      {"label": "ALB ở mỗi region", "service": "elb"},
      {"label": "Aurora Global DB / DynamoDB Global Tables", "service": "aurora"}
    ],
    "desc": "Route 53 đưa người dùng tới region gần nhất hoặc chuyển sang region dự phòng khi health check lỗi. Database sao chép giữa các region với độ trễ thấp. S3 dùng Cross-Region Replication.",
    "when": "DR với RPO/RTO thấp, người dùng toàn cầu.",
    "services": ["dynamodb", "dr", "global-infra"]
  },
  {
    "id": "backup",
    "group": "HA & Disaster Recovery",
    "title": "Backup tập trung",
    "flow": [
      {"label": "EBS / RDS / DynamoDB / EFS"},
      {"label": "AWS Backup (backup plan)", "service": "dr"},
      {"label": "Copy sang region / account khác"}
    ],
    "desc": "AWS Backup quản lý lịch và thời gian giữ backup cho nhiều dịch vụ ở một chỗ. Copy sang account khác giúp chống xóa nhầm hoặc ransomware; Backup Vault Lock chống xóa backup.",
    "when": "Backup nhiều dịch vụ, nhiều account, yêu cầu tuân thủ.",
    "services": ["ebs", "rds"]
  },
  {
    "id": "self-healing",
    "group": "HA & Disaster Recovery",
    "title": "Giám sát và tự phục hồi",
    "flow": [
      {"label": "CloudWatch metric", "service": "cloudwatch"},
      {"label": "CloudWatch Alarm"},
      {"label": "SNS (thông báo)", "service": "sns-eventbridge"},
      {"label": "ASG / EC2 recover", "service": "asg"}
    ],
    "desc": "Alarm vừa gửi thông báo qua SNS vừa kích hoạt hành động: scale ASG hoặc recover EC2. ASG dùng ELB health check để thay instance lỗi.",
    "when": "Tự động phát hiện và xử lý sự cố, thông báo cho đội vận hành."
  },
  {
    "id": "multi-account",
    "group": "Bảo mật & Quản trị",
    "title": "Quản trị nhiều account",
    "flow": [
      {"label": "Organizations + Control Tower", "service": "iam"},
      {"label": "SCP chặn hành động / region"},
      {"label": "IAM Identity Center (SSO)"},
      {"label": "Các account thành viên"}
    ],
    "desc": "Control Tower dựng landing zone theo best practice. SCP đặt giới hạn quyền tối đa cho từng OU. Nhân viên đăng nhập một lần qua IAM Identity Center. Log tập trung bằng Organization trail của CloudTrail.",
    "when": "Nhiều account, nhiều team, cần kiểm soát tập trung.",
    "services": ["cloudtrail-config"]
  },
  {
    "id": "threat-response",
    "group": "Bảo mật & Quản trị",
    "title": "Phát hiện và tự động xử lý mối đe dọa",
    "flow": [
      {"label": "GuardDuty / Config rule", "service": "security-services"},
      {"label": "EventBridge", "service": "sns-eventbridge"},
      {"label": "Lambda / SSM Automation", "service": "lambda"},
      {"label": "SNS thông báo"}
    ],
    "desc": "Finding từ GuardDuty hoặc vi phạm từ AWS Config được đẩy qua EventBridge để tự động cô lập instance, sửa cấu hình (ví dụ tắt public bucket), và báo cho đội bảo mật.",
    "when": "\"Tự động khắc phục\" (auto remediation) sự cố bảo mật.",
    "services": ["cloudtrail-config"]
  },
  {
    "id": "encryption",
    "group": "Bảo mật & Quản trị",
    "title": "Mã hóa dữ liệu có kiểm soát và audit",
    "flow": [
      {"label": "KMS customer managed key", "service": "kms"},
      {"label": "S3 (SSE-KMS) / EBS / RDS (mã hóa bằng KMS)", "service": "ebs"},
      {"label": "CloudTrail ghi lại việc dùng key", "service": "cloudtrail-config"}
    ],
    "desc": "Key policy quy định ai được dùng key; mọi lần mã hóa/giải mã đều được CloudTrail ghi lại. Copy snapshot EBS/RDS (hoặc AWS Backup) sang region khác luôn được mã hóa lại bằng key ở region đích, kể cả khi dùng multi-region key. Riêng S3 replication có thể dùng bản replica của multi-region key ở region đích.",
    "when": "Yêu cầu kiểm soát key, audit, tuân thủ.",
    "services": ["s3", "rds"]
  },
  {
    "id": "cost-compute",
    "group": "Chi phí & Hiệu năng",
    "title": "Kết hợp các hình thức mua EC2",
    "flow": [
      {"label": "Savings Plans / RI (tải nền)", "service": "cost"},
      {"label": "On-Demand (tải dao động)", "service": "ec2"},
      {"label": "Spot (tải chịu gián đoạn)", "service": "asg"}
    ],
    "desc": "ASG với mixed instances policy: phần nền chạy On-Demand được phủ bởi Savings Plans, phần tăng thêm dùng Spot để giảm chi phí.",
    "when": "Tối ưu chi phí compute cho tải có phần cố định và phần biến động."
  },
  {
    "id": "hpc",
    "group": "Chi phí & Hiệu năng",
    "title": "HPC / Machine learning hiệu năng cao",
    "flow": [
      {"label": "S3 (dữ liệu gốc)", "service": "s3"},
      {"label": "FSx for Lustre", "service": "efs-fsx"},
      {"label": "EC2 trong Cluster Placement Group", "service": "ec2"}
    ],
    "desc": "FSx for Lustre liên kết với S3 để đọc dữ liệu với throughput cao. Cluster placement group (có thể kèm Elastic Fabric Adapter) cho độ trễ mạng thấp giữa các node.",
    "when": "HPC, mô phỏng, ML training cần throughput và độ trễ thấp."
  }
]);
