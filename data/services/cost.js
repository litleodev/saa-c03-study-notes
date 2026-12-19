// Tối ưu chi phí — Cost Optimization (20% đề thi). Schema: xem data/README.md
SAA.add("service", {
  "id": "cost",
  "name": "Tối ưu chi phí",
  "fullName": "Cost Optimization (20% đề thi)",
  "priority": 3,
  "summary": "Các nguyên tắc và công cụ tối ưu chi phí hay gặp trong đề.",
  "sections": [
    {
      "title": "Compute: mô hình mua và kiểu tải",
      "items": [
        {
          "label": "Compute",
          "text": "Savings Plans / Reserved cho tải ổn định, Spot cho tải chịu gián đoạn, right-sizing, Graviton (ARM) cho giá/hiệu năng tốt hơn."
        },
        {
          "type": "table",
          "label": "3 loại Savings Plans",
          "note": "Savings Plans chỉ có 3 loại (Compute, EC2 Instance, SageMaker).",
          "columns": ["Loại", "Phủ", "Giảm tới"],
          "rows": [
            ["Compute SP", "EC2 mọi họ/region, Fargate, Lambda. <b>Không</b> phủ SageMaker.", "66%"],
            ["EC2 Instance SP", "Một họ trong một region, chỉ EC2. Không phủ Fargate/Lambda.", "72%"],
            ["SageMaker SP", "Instance SageMaker: notebook, training, inference...", "64%"]
          ]
        },
        {
          "label": "Tải nền + spike",
          "list": [
            "Phần nền ổn định mua RI/Savings Plans (không mua theo peak vì phần dư bị lãng phí); phần vượt nền dùng ASG mixed On-Demand + Spot.",
            "Không dùng Spot cho phần nền vì Spot có thể bị thu hồi bất cứ lúc nào.",
            "Worker đọc SQS hợp với Spot: instance bị thu hồi thì message vẫn nằm trong queue và được xử lý lại."
          ]
        },
        {
          "label": "Tải không đều",
          "text": "<b>Serverless</b> (Lambda, Fargate, DynamoDB on-demand, Aurora Serverless) cho tải không đều."
        },
        {
          "label": "Dev/test",
          "text": "Tắt môi trường dev/test ngoài giờ làm việc (Instance Scheduler, scheduled scaling)."
        }
      ]
    },
    {
      "title": "Storage và Network",
      "items": [
        {
          "label": "Storage",
          "text": "S3 lifecycle, Intelligent-Tiering, gp2 → gp3, xóa snapshot và EBS không dùng."
        },
        {
          "label": "Network",
          "text": "truyền dữ liệu <b>vào</b> AWS miễn phí; truyền giữa các AZ và ra internet có phí. Dùng Gateway Endpoint thay NAT Gateway cho traffic S3/DynamoDB. CloudFront giảm chi phí truyền dữ liệu ra ngoài."
        },
        {
          "label": "Phí truyền dữ liệu giữa EC2",
          "list": [
            "Cùng AZ qua <b>private IP</b> → miễn phí.",
            "Khác AZ qua private IP → ~$0,01/GB mỗi chiều.",
            "Qua <b>public IP/Elastic IP</b> → bị tính phí kể cả cùng AZ. Muốn rẻ thì cho instance nói chuyện qua private IP."
          ]
        }
      ]
    },
    {
      "title": "Công cụ quản lý và cảnh báo chi phí",
      "items": [
        {
          "label": "Công cụ",
          "list": [
            "<b>Cost Explorer</b> (phân tích, dự báo)",
            "<b>AWS Budgets</b> (cảnh báo vượt ngân sách)",
            "<b>Cost and Usage Report</b> (chi tiết nhất)",
            "<b>Compute Optimizer</b> (gợi ý right-sizing): dùng ML trên metric sử dụng để gợi ý type/size (EC2, ASG, EBS, Lambda) nhưng <b>không</b> gợi ý hình thức mua.",
            "<b>Cost Optimization Hub</b>: trong Billing and Cost Management, gom và xếp ưu tiên khuyến nghị tiết kiệm (rightsizing, xóa tài nguyên idle, Savings Plans, RI) trên nhiều account/region.",
            "Cost Allocation Tags."
          ]
        },
        {
          "type": "table",
          "label": "Cảnh báo chi phí",
          "columns": ["Công cụ", "Cách hoạt động", "Dùng khi", "Phân biệt"],
          "rows": [
            ["Cost Anomaly Detection", "Dùng ML học pattern chi tiêu để phát hiện chi tiêu <b>bất thường</b>. Tạo cost monitor + alert subscription (email tóm tắt hoặc SNS).", "Muốn biết sớm khi chi phí tăng đột biến mà không biết trước ngưỡng.", "Không cần đặt sẵn con số."],
            ["AWS Budgets", "Đặt ngân sách, cảnh báo khi chi tiêu thực tế hoặc dự báo vượt ngưỡng. Loại budget: <b>cost</b>, <b>usage</b>, <b>RI/Savings Plans utilization</b>, <b>RI/Savings Plans coverage</b> (báo khi % xuống dưới ngưỡng). Có template <b>zero spend budget</b> báo khi vượt Free Tier.", "Biết rõ mức ngân sách.", "Ngưỡng cố định do bạn đặt."],
            ["CloudWatch billing alarm", "Alarm trên metric EstimatedCharges (chỉ có ở us-east-1), gửi SNS.", "Cảnh báo đơn giản theo một con số.", "Ngưỡng tĩnh, không phát hiện được bất thường."],
            ["Pricing Calculator", "Ước tính chi phí trước khi triển khai.", "Lập dự toán.", "Không giám sát, không cảnh báo."]
          ]
        },
        {
          "label": "AWS Budgets actions",
          "text": "khi vượt ngưỡng thực tế hoặc dự báo, Budgets tự chạy action: gắn <b>IAM policy</b> (vd DenyAll) vào user/group/role, gắn <b>SCP</b> vào account/OU, hoặc <b>stop EC2/RDS</b>. Chạy tự động hoặc chờ phê duyệt. Đây là cách <b>chặn</b> chi tiêu, không chỉ cảnh báo."
        }
      ]
    }
  ],
  "tips": [
    {
      "q": "Tải ổn định trên EC2 + Fargate + Lambda + SageMaker, ít Savings Plan nhất",
      "a": "<b>Compute SP + SageMaker SP</b>. Loại EC2 Instance SP, RI, “hybrid discount plan”."
    },
    {
      "q": "Tải nền ổn định + có lúc tăng đột biến",
      "a": "<b>RI/Savings Plans cho nền + ASG mixed On-Demand/Spot cho phần vượt</b>. Loại Spot cho phần nền."
    },
    {
      "q": "Worker đọc SQS, tải nền + spike",
      "a": "<b>RI/Savings Plans cho nền + Spot cho spike</b>. Loại RI theo peak, Spot cho cả phần nền."
    },
    {
      "q": "Chi phí NAT Gateway cao vì traffic tới S3/DynamoDB",
      "a": "<b>Gateway VPC Endpoint</b>."
    },
    {
      "q": "Hai EC2 ở 2 AZ replicate qua public IP, cần giảm phí",
      "a": "<b>chuyển sang private IP</b>. Loại Elastic IP, PrivateLink, EFA."
    },
    {"q": "Tìm instance dùng thừa tài nguyên", "a": "<b>Compute Optimizer</b>."},
    {
      "q": "Tìm EC2 idle/ít dùng rồi chọn instance type phù hợp",
      "a": "<b>Cost Optimization Hub + Compute Optimizer</b>. Đáp án “Trusted Advisor tự gia hạn RI” → sai."
    },
    {"q": "Phân bổ chi phí theo phòng ban", "a": "<b>Cost Allocation Tags</b>."},
    {
      "q": "Chi tiêu bất thường, tăng đột biến không lường trước",
      "a": "<b>Cost Anomaly Detection</b>."
    },
    {"q": "Cảnh báo khi chi tiêu vượt ngưỡng", "a": "<b>AWS Budgets</b>."},
    {
      "q": "Cảnh báo coverage/utilization của Savings Plans hoặc RI dưới ngưỡng",
      "a": "<b>AWS Budgets (coverage/utilization budget)</b>. Loại CloudWatch metric math (CloudWatch không có sẵn metric coverage), Compute Optimizer (chỉ gợi ý rightsizing), script + QuickSight."
    },
    {
      "q": "Tự động chặn account dev khi vượt ngân sách, ít vận hành",
      "a": "<b>AWS Budgets actions</b> (DenyAll IAM policy / SCP). Loại Cost Explorer, Lambda tự tắt resource theo lịch."
    }
  ],
  "compare": []
});
