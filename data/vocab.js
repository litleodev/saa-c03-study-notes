// Từ vựng tiếng Anh hay gặp trong đề. Nội dung là text thuần, không dùng HTML. Schema: xem data/README.md
SAA.add("vocab", [
  {
    "group": "Hạ tầng & hệ thống",
    "items": [
      {
        "term": "a fleet of EC2 instances",
        "meaning": "một nhóm (đội) nhiều máy EC2 cùng phục vụ một ứng dụng",
        "example": "The application runs on a fleet of EC2 instances behind an ALB.",
        "hint": "Thường gắn với Auto Scaling Group + ELB.",
        "services": ["ec2", "asg", "elb"]
      },
      {
        "term": "workload",
        "meaning": "khối lượng công việc / ứng dụng chạy trên hệ thống",
        "example": "The workload can tolerate interruptions.",
        "hint": "Chịu được gián đoạn → nghĩ tới Spot.",
        "services": ["ec2"]
      },
      {
        "term": "on-premises",
        "meaning": "đặt tại trung tâm dữ liệu của công ty, không phải trên cloud",
        "example": "The company runs an on-premises data center.",
        "services": ["hybrid-storage", "hybrid-network", "migration"]
      },
      {
        "term": "legacy application",
        "meaning": "ứng dụng cũ, thường khó sửa code",
        "example": "A legacy application cannot be modified.",
        "hint": "Loại các đáp án đòi hỏi viết lại code.",
        "services": ["amazon-mq", "migration", "efs-fsx"]
      },
      {
        "term": "migrate",
        "meaning": "di chuyển hệ thống hoặc dữ liệu sang nơi khác",
        "example": "The company wants to migrate its database to AWS.",
        "hint": "Database → DMS; file → DataSync.",
        "services": ["migration", "hybrid-storage"]
      },
      {
        "term": "provision",
        "meaning": "cấp phát, chuẩn bị sẵn tài nguyên",
        "example": "The team does not want to provision servers.",
        "hint": "Không muốn provision server → serverless.",
        "services": ["lambda", "containers", "beanstalk"]
      },
      {
        "term": "multi-tier application",
        "meaning": "ứng dụng nhiều tầng (web, app, database)",
        "example": "A company hosts a multi-tier web application.",
        "services": ["beanstalk", "vpc"]
      },
      {
        "term": "stateless / stateful",
        "meaning": "không lưu / có lưu trạng thái phiên trên máy chủ",
        "example": "The web tier must be stateless.",
        "hint": "Đưa session ra ElastiCache hoặc DynamoDB.",
        "services": ["asg", "elasticache"]
      }
    ]
  },
  {
    "group": "Độ sẵn sàng & phục hồi",
    "items": [
      {
        "term": "highly available",
        "meaning": "tính sẵn sàng cao, ít gián đoạn",
        "example": "The solution must be highly available.",
        "hint": "Triển khai trên nhiều AZ.",
        "services": ["asg", "elb", "global-infra", "aurora"]
      },
      {
        "term": "fault-tolerant",
        "meaning": "chịu lỗi: một phần hỏng vẫn chạy bình thường",
        "example": "Design a fault-tolerant architecture.",
        "hint": "Chặt hơn highly available: cần dư sẵn tài nguyên.",
        "services": ["global-infra"]
      },
      {
        "term": "resilient",
        "meaning": "có khả năng chống chịu và tự phục hồi sau sự cố",
        "example": "Make the application more resilient.",
        "services": ["global-infra", "dr"]
      },
      {
        "term": "durable / durability",
        "meaning": "bền vững: dữ liệu không bị mất",
        "example": "The data must be stored durably.",
        "hint": "Khác availability (truy cập được hay không).",
        "services": ["s3", "ebs"]
      },
      {
        "term": "regenerate / recreate / reproduce",
        "meaning": "tạo lại dữ liệu từ nguồn (chạy lại job, tính lại, tải lại), không cần bản lưu",
        "example": "The data is temporary and can be regenerated if lost.",
        "hint": "Mất cũng không sao → không cần storage bền vững → Instance Store.",
        "services": ["ec2", "ebs"]
      },
      {
        "term": "ephemeral / temporary / scratch",
        "meaning": "dữ liệu tạm, chỉ dùng trong lúc xử lý",
        "example": "The application needs fast scratch space for temporary files.",
        "hint": "Instance Store; cần giữ lâu dài thì EBS.",
        "services": ["ec2", "ebs"]
      },
      {
        "term": "recover / restore",
        "meaning": "khôi phục dữ liệu từ bản lưu (backup, snapshot)",
        "example": "The data must be recoverable after a failure.",
        "hint": "Cần bản lưu → EBS snapshot, S3, AWS Backup. Khác regenerate.",
        "services": ["ebs", "s3", "rds", "dr"]
      },
      {
        "term": "failover",
        "meaning": "tự chuyển sang hệ thống dự phòng khi hệ thống chính lỗi",
        "example": "The database must support automatic failover.",
        "hint": "RDS Multi-AZ, Route 53 failover routing.",
        "services": ["rds", "aurora", "route53", "dr"]
      },
      {
        "term": "outage / downtime",
        "meaning": "sự cố ngừng dịch vụ / thời gian ngừng hoạt động",
        "example": "Migrate with minimal downtime.",
        "services": ["dr", "migration"]
      },
      {
        "term": "disaster recovery (DR)",
        "meaning": "khôi phục hệ thống sau thảm họa",
        "example": "The company needs a DR plan in another Region.",
        "hint": "RTO: thời gian khôi phục; RPO: lượng dữ liệu chấp nhận mất.",
        "services": ["dr"]
      },
      {
        "term": "single point of failure",
        "meaning": "điểm lỗi đơn: hỏng một chỗ là sập cả hệ thống",
        "example": "Eliminate any single point of failure.",
        "services": ["global-infra", "elb"]
      }
    ]
  },
  {
    "group": "Hiệu năng & lưu lượng",
    "items": [
      {
        "term": "throughput",
        "meaning": "thông lượng: lượng dữ liệu xử lý được mỗi giây",
        "example": "The workload requires high throughput.",
        "hint": "Với EBS: throughput lớn, tuần tự → st1; IOPS cao → io2.",
        "services": ["ebs", "efs-fsx", "kinesis"]
      },
      {
        "term": "low latency",
        "meaning": "độ trễ thấp, phản hồi nhanh",
        "example": "Users worldwide need low-latency access.",
        "hint": "Người dùng toàn cầu → CloudFront, Global Accelerator.",
        "services": ["cloudfront", "elasticache", "dynamodb", "route53"]
      },
      {
        "term": "spike / surge",
        "meaning": "lưu lượng tăng vọt đột ngột",
        "example": "The site experiences sudden spikes in traffic.",
        "hint": "Auto Scaling, hoặc SQS để làm bộ đệm.",
        "services": ["asg", "sqs"]
      },
      {
        "term": "unpredictable traffic",
        "meaning": "lưu lượng khó dự đoán",
        "example": "Traffic patterns are unpredictable.",
        "hint": "DynamoDB on-demand, Lambda, Aurora Serverless.",
        "services": ["lambda", "dynamodb", "aurora"]
      },
      {
        "term": "steady-state / predictable",
        "meaning": "tải ổn định / dự đoán được",
        "example": "The application has steady-state usage.",
        "hint": "Reserved Instances hoặc Savings Plans.",
        "services": ["ec2", "cost"]
      },
      {
        "term": "bottleneck",
        "meaning": "điểm nghẽn làm chậm cả hệ thống",
        "example": "The database has become a bottleneck.",
        "hint": "Nghẽn đọc → read replica hoặc cache.",
        "services": ["rds", "elasticache"]
      },
      {
        "term": "near real-time",
        "meaning": "gần như thời gian thực, trễ một khoảng ngắn",
        "example": "Analyze the data in near real time.",
        "hint": "Thường là Firehose; real-time → Kinesis Data Streams.",
        "services": ["kinesis"]
      },
      {
        "term": "read-heavy / write-heavy",
        "meaning": "chủ yếu là đọc / chủ yếu là ghi",
        "example": "The database is read-heavy.",
        "hint": "Read-heavy → read replica, ElastiCache, DAX.",
        "services": ["rds", "aurora", "elasticache", "dynamodb"]
      }
    ]
  },
  {
    "group": "Chi phí & vận hành",
    "items": [
      {
        "term": "MOST cost-effective",
        "meaning": "tiết kiệm chi phí nhất mà vẫn đạt yêu cầu",
        "example": "Which solution is the MOST cost-effective?",
        "hint": "Loại đáp án sai yêu cầu trước, rồi mới so giá.",
        "services": ["cost", "s3-classes"]
      },
      {
        "term": "LEAST operational overhead",
        "meaning": "ít công sức vận hành nhất",
        "example": "Meet these requirements with the LEAST operational overhead.",
        "hint": "Ưu tiên dịch vụ managed, serverless.",
        "services": ["lambda", "containers", "beanstalk"]
      },
      {
        "term": "minimize / reduce",
        "meaning": "giảm tới mức thấp nhất / giảm bớt",
        "example": "Minimize changes to the application code."
      },
      {
        "term": "infrequently accessed",
        "meaning": "ít khi được truy cập",
        "example": "The files are infrequently accessed after 30 days.",
        "hint": "S3 Standard-IA hoặc One Zone-IA.",
        "services": ["s3-classes", "efs-fsx"]
      },
      {
        "term": "retain / retention",
        "meaning": "giữ lại / thời gian lưu giữ dữ liệu",
        "example": "Logs must be retained for 7 years.",
        "hint": "S3 lifecycle + Glacier; cấm xóa → Object Lock.",
        "services": ["s3", "s3-classes", "cloudwatch", "cloudtrail-config"]
      },
      {
        "term": "ad hoc queries",
        "meaning": "truy vấn phát sinh, không theo lịch cố định",
        "example": "Run ad hoc SQL queries on data in S3.",
        "hint": "Amazon Athena.",
        "services": ["analytics"]
      },
      {
        "term": "fully managed",
        "meaning": "AWS lo toàn bộ việc vận hành hạ tầng",
        "example": "The company wants a fully managed service.",
        "services": ["containers", "purpose-built-db"]
      },
      {
        "term": "underutilized / idle",
        "meaning": "dùng chưa hết công suất / để không",
        "example": "Identify underutilized EC2 instances.",
        "hint": "Compute Optimizer, Trusted Advisor.",
        "services": ["cost", "ec2"]
      }
    ]
  },
  {
    "group": "Bảo mật & kiến trúc",
    "items": [
      {
        "term": "least privilege",
        "meaning": "chỉ cấp đúng quyền tối thiểu cần thiết",
        "example": "Follow the principle of least privilege.",
        "hint": "Loại các đáp án cấp quyền rộng như \"*\".",
        "services": ["iam"]
      },
      {
        "term": "encryption at rest / in transit",
        "meaning": "mã hóa khi lưu trữ / khi truyền đi",
        "example": "Data must be encrypted at rest and in transit.",
        "hint": "At rest → KMS; in transit → TLS, ACM.",
        "services": ["kms", "s3", "ebs"]
      },
      {
        "term": "compliance / regulatory",
        "meaning": "tuân thủ quy định, pháp lý",
        "example": "Meet regulatory compliance requirements.",
        "services": ["cloudtrail-config", "kms"]
      },
      {
        "term": "credentials",
        "meaning": "thông tin xác thực (mật khẩu, access key)",
        "example": "Rotate the database credentials automatically.",
        "hint": "Tự động rotate → Secrets Manager.",
        "services": ["kms", "iam", "cognito"]
      },
      {
        "term": "grant / restrict access",
        "meaning": "cấp quyền / giới hạn truy cập",
        "example": "Restrict access to the S3 bucket.",
        "services": ["iam", "s3", "cognito"]
      },
      {
        "term": "traverse the internet",
        "meaning": "đi qua internet công cộng",
        "example": "Traffic must not traverse the internet.",
        "hint": "VPC endpoint, PrivateLink.",
        "services": ["vpc", "hybrid-network"]
      },
      {
        "term": "decouple / loosely coupled",
        "meaning": "tách rời các thành phần để ít phụ thuộc nhau",
        "example": "Decouple the web tier from the processing tier.",
        "hint": "SQS, SNS, EventBridge.",
        "services": ["sqs", "sns-eventbridge", "amazon-mq"]
      },
      {
        "term": "asynchronous",
        "meaning": "bất đồng bộ: gửi xong không cần chờ kết quả",
        "example": "Process the orders asynchronously.",
        "hint": "Thường là SQS + Lambda hoặc worker EC2.",
        "services": ["sqs", "sns-eventbridge", "lambda"]
      }
    ]
  }
]);
