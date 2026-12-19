// CloudTrail, Config & SSM — AWS CloudTrail / AWS Config / AWS Systems Manager / Trusted Advisor / AWS CloudFormation. Schema: xem data/README.md
SAA.add("service", {
  "id": "cloudtrail-config",
  "name": "CloudTrail, Config & SSM",
  "fullName": "AWS CloudTrail / AWS Config / AWS Systems Manager / Trusted Advisor / AWS CloudFormation",
  "priority": 2,
  "summary": "Audit, kiểm tra tuân thủ cấu hình và quản lý vận hành.",
  "sections": [
    {
      "title": "CloudTrail: ghi lại lời gọi API",
      "items": [
        {
          "label": "CloudTrail",
          "list": [
            "Ghi lại mọi lời gọi API (ai, làm gì, khi nào, từ đâu).",
            "Event history 90 ngày; tạo <b>trail</b> để lưu lâu dài vào S3 (bật log file validation để chống sửa log).",
            "<b>Organization trail</b> cho mọi account: tạo từ management account (hoặc delegated admin); member account thấy nhưng không sửa hay xóa được."
          ]
        },
        {
          "label": "Đích của trail và cảnh báo",
          "text": "Trail gửi log tới <b>S3</b> và <b>CloudWatch Logs</b> (không stream thẳng sang Kinesis). Trên CloudWatch Logs tạo <b>metric filter</b> + alarm để cảnh báo gần real-time."
        },
        {
          "label": "CloudTrail Insights",
          "text": "tự phát hiện hoạt động write API bất thường so với mức bình thường (baseline) của account."
        }
      ]
    },
    {
      "title": "AWS Config: cấu hình và tuân thủ",
      "items": [
        {
          "label": "AWS Config",
          "text": "lịch sử cấu hình tài nguyên và rule kiểm tra tuân thủ (ví dụ phát hiện S3 bucket public); có thể tự khắc phục (remediation) bằng SSM Automation."
        },
        {
          "label": "Config managed rule",
          "text": "rule có sẵn do AWS viết (ví dụ acm-certificate-expiration-check), chỉ cần bật và chỉnh tham số; kết quả gửi qua EventBridge/SNS."
        }
      ]
    },
    {
      "title": "Systems Manager (SSM)",
      "items": [
        {
          "label": "Systems Manager (SSM)",
          "text": "Session Manager (truy cập shell không cần SSH), Patch Manager, Run Command, Parameter Store, Automation."
        },
        {
          "label": "SSM quản lý được EC2 khi có đủ 3 thứ",
          "list": [
            "SSM Agent (có sẵn trên AMI Amazon Linux/Windows).",
            "Đường mạng tới endpoint SSM (NAT hoặc Interface Endpoint).",
            "Quyền IAM: policy AmazonSSMManagedInstanceCore trong instance profile, <b>hoặc</b> bật <b>Default Host Management Configuration – DHMC</b>. DHMC trong <b>Quick Setup</b> cấp quyền SSM cho mọi EC2 trong account/region mà không phải sửa instance profile có sẵn.",
            "<b>Hybrid Activation</b> chỉ dành cho máy on-premises hoặc VM ngoài EC2."
          ]
        },
        {
          "label": "SSM Maintenance Windows",
          "text": "đặt lịch chạy task (Run Command, Automation, Lambda, Step Functions) theo khung giờ cố định cho nhóm instance."
        },
        {
          "label": "Automation runbook AWSEC2-PatchLoadBalancerInstance",
          "text": "tự gỡ instance khỏi target group, chờ connection draining, patch, reboot nếu cần, rồi đăng ký lại."
        }
      ]
    },
    {
      "title": "Công cụ quản lý khác: CloudFormation, Trusted Advisor",
      "items": [
        {
          "label": "CloudFormation",
          "list": [
            "Hạ tầng dạng code (IaC).",
            "<b>CloudFormation miễn phí</b> (với resource type của AWS), chỉ trả tiền tài nguyên stack tạo ra.",
            "Đưa best practice vào template giúp tạo đúng ngay từ đầu, khác với Trusted Advisor hay script quét chỉ phát hiện sau."
          ]
        },
        {
          "type": "table",
          "label": "Template, Stack, StackSet",
          "columns": ["Khái niệm", "Là gì"],
          "rows": [
            ["Template", "File JSON/YAML (blueprint)."],
            ["Stack", "Tập tài nguyên tạo từ template ở 1 account, 1 region."],
            ["StackSet", "Triển khai một template thành nhiều stack trên nhiều account + region bằng một thao tác; tích hợp Organizations (service-managed permissions, tự triển khai vào account mới trong OU)."]
          ]
        },
        {
          "label": "Trusted Advisor",
          "text": "khuyến nghị về chi phí, bảo mật, hiệu năng, giới hạn dịch vụ. Chỉ khuyến nghị và cảnh báo, không tự sửa: ví dụ check RI sắp/vừa hết hạn chỉ báo, <b>không tự gia hạn RI</b>."
        }
      ]
    }
  ],
  "tips": [
    {"q": "Ai đã xóa EC2 instance?", "a": "<b>CloudTrail</b>."},
    {
      "q": "Cảnh báo gần real-time khi có nhiều API call trái phép/lỗi (AccessDenied...)",
      "a": "<b>CloudTrail → CloudWatch Logs → metric filter → Alarm → SNS</b>. Loại Athena + QuickSight (trên log CloudTrail chỉ làm báo cáo, không cảnh báo)."
    },
    {
      "q": "Kiểm tra tài nguyên tuân thủ cấu hình, xem lịch sử thay đổi",
      "a": "<b>AWS Config</b>."
    },
    {"q": "Patch hàng loạt EC2", "a": "<b>SSM Patch Manager</b>."},
    {
      "q": "Patch toàn bộ EC2, instance đã có IAM role riêng, không gián đoạn, ít công nhất",
      "a": "<b>DHMC (Quick Setup) + Patch Manager</b>. Loại Hybrid Activation, cron tự viết, thay instance profile."
    },
    {
      "q": "Patch EC2 sau ALB, phải gỡ khỏi traffic khi patch, tự động",
      "a": "<b>SSM Automation AWSEC2-PatchLoadBalancerInstance + Maintenance Windows</b> (instance trong ASG: đưa vào Standby). Loại đổi target type, Lambda tắt ENI (tắt ENI thì instance mất kết nối tới SSM), sửa target group bằng tay."
    },
    {
      "q": "Triển khai hạ tầng/cấu hình chuẩn lặp lại ở nhiều region, nhiều account trong Organizations",
      "a": "<b>CloudFormation StackSets</b>. Loại RAM (chỉ chia sẻ tài nguyên, không triển khai template), template/stack đơn lẻ."
    },
    {"q": "Đáp án “bỏ CloudFormation để giảm chi phí”", "a": "sai (CloudFormation miễn phí)."},
    {
      "q": "Đưa best practice (ví dụ cấu hình RDS) vào template dùng lại",
      "a": "<b>CloudFormation</b>. Loại Trusted Advisor, Lambda quét rồi gửi email, IAM deny."
    }
  ],
  "compare": [
    {
      "name": "CloudWatch vs CloudTrail vs Config",
      "diff": "CloudWatch: hiệu năng, metric, alarm. CloudTrail: \"ai đã gọi API nào?\". Config: \"tài nguyên trông như thế nào tại thời điểm X?\" + kiểm tra tuân thủ. SSM không lưu lịch sử cấu hình."
    }
  ]
});
