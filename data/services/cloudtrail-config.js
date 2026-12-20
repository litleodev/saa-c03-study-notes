// CloudTrail, Config & SSM — AWS CloudTrail / AWS Config / AWS Systems Manager / Trusted Advisor / AWS CloudFormation. Schema: xem data/README.md
SAA.add("service", {
  "id": "cloudtrail-config",
  "name": "CloudTrail, Config & SSM",
  "fullName": "AWS CloudTrail / AWS Config / AWS Systems Manager / Trusted Advisor / AWS CloudFormation",
  "priority": 2,
  "summary": "Nhóm dịch vụ quản trị account: CloudTrail ghi lại ai đã gọi API nào, AWS Config ghi lại cấu hình tài nguyên và kiểm tra tuân thủ, Systems Manager vận hành máy chủ tập trung, CloudFormation dựng hạ tầng từ template, Trusted Advisor đưa khuyến nghị theo best practice.",
  "sections": [
    {
      "title": "CloudTrail",
      "items": [
        {
          "label": "CloudTrail",
          "text": "Dịch vụ <b>ghi lại mọi lời gọi API</b> trong account AWS: ai gọi, làm gì, khi nào, từ đâu. Mọi thao tác trên AWS (qua Console, CLI, SDK hay do dịch vụ khác thực hiện) đều là lời gọi API, nên CloudTrail là nhật ký audit (kiểm tra, truy vết) của account."
        },
        {
          "label": "Event",
          "text": "Một <b>bản ghi về một hoạt động</b> trong account, gồm danh tính người gọi, tên API, thời điểm, IP nguồn và tham số. CloudTrail chia event thành các loại sau.",
          "children": [
            {
              "label": "Management event",
              "text": "Event về <b>thao tác quản lý tài nguyên</b> (control plane), ví dụ tạo hoặc xóa EC2 instance, sửa Security Group, tạo IAM user. CloudTrail ghi loại này theo mặc định."
            },
            {
              "label": "Data event",
              "text": "Event về <b>thao tác trên dữ liệu bên trong tài nguyên</b> (data plane), ví dụ đọc/ghi object S3 (GetObject, PutObject), invoke Lambda function. Số lượng rất lớn nên mặc định không ghi, phải bật riêng trong trail."
            },
            {
              "label": "CloudTrail Insights",
              "text": "Tính năng <b>tự phát hiện hoạt động write API bất thường</b> so với mức bình thường (baseline) của account, ví dụ số lần gọi API tạo tài nguyên tăng đột biến. Kết quả được ghi thành Insights event."
            }
          ]
        },
        {
          "label": "Event history",
          "text": "Danh sách event <b>có sẵn trong console CloudTrail</b>, không cần cấu hình gì, giữ trong <b>90 ngày</b>. Muốn lưu lâu hơn phải tạo trail."
        },
        {
          "label": "Trail",
          "text": "Một <b>cấu hình gửi event liên tục ra nơi lưu trữ</b> của bạn, dùng để giữ log lâu dài (quá 90 ngày) và để phân tích hoặc cảnh báo.",
          "children": [
            {
              "label": "Đích của trail",
              "text": "Trail gửi log tới <b>S3</b> (lưu trữ lâu dài) và <b>CloudWatch Logs</b>. Trail không stream thẳng sang Kinesis. Trên CloudWatch Logs tạo được <b>metric filter</b> (bộ lọc đếm dòng log khớp mẫu thành metric) cộng alarm để cảnh báo gần real-time."
            },
            {
              "label": "Log file validation",
              "text": "Tùy chọn của trail để <b>chống sửa log</b>: CloudTrail tạo thêm digest file chứa mã hash của các log file, nhờ đó kiểm tra được log có bị sửa hay xóa sau khi ghi hay không."
            },
            {
              "label": "Organization trail",
              "text": "Trail <b>áp dụng cho mọi account trong AWS Organizations</b>. Trail này tạo từ management account (hoặc delegated admin); member account thấy trail nhưng không sửa hay xóa được."
            }
          ]
        }
      ]
    },
    {
      "title": "AWS Config",
      "items": [
        {
          "label": "AWS Config",
          "text": "Dịch vụ <b>ghi lại cấu hình của tài nguyên và lịch sử thay đổi cấu hình</b> theo thời gian, đồng thời đánh giá cấu hình đó theo các rule để kiểm tra tuân thủ. AWS Config chỉ phát hiện và báo cáo, không chặn thay đổi."
        },
        {
          "label": "Configuration item",
          "text": "Một <b>bản ghi cấu hình của một tài nguyên tại một thời điểm</b> (các thuộc tính, quan hệ với tài nguyên khác). Mỗi lần tài nguyên thay đổi, AWS Config tạo một configuration item mới; chuỗi các bản ghi này là lịch sử cấu hình của tài nguyên."
        },
        {
          "label": "Config rule",
          "text": "Một <b>quy tắc mô tả cấu hình mong muốn</b>, ví dụ \"S3 bucket không được public\". AWS Config đánh giá tài nguyên theo rule và đánh dấu compliant hoặc non-compliant.",
          "children": [
            {
              "label": "Managed rule",
              "text": "Rule <b>có sẵn do AWS viết</b> (ví dụ acm-certificate-expiration-check), chỉ cần bật và chỉnh tham số. Kết quả đánh giá gửi được qua EventBridge/SNS."
            },
            {
              "label": "Custom rule",
              "text": "Rule <b>do bạn tự viết</b> logic đánh giá, thường bằng một Lambda function, dùng khi không có managed rule phù hợp."
            },
            {
              "label": "Remediation",
              "text": "Hành động <b>tự khắc phục</b> tài nguyên non-compliant, thực hiện bằng SSM Automation (xem mục Automation của Systems Manager)."
            }
          ]
        }
      ]
    },
    {
      "title": "Systems Manager (SSM)",
      "items": [
        {
          "label": "Systems Manager (SSM)",
          "text": "Dịch vụ <b>quản lý vận hành máy chủ tập trung</b> cho EC2 và máy on-premises: truy cập shell, chạy lệnh, cài bản vá, lưu tham số cấu hình và tự động hóa quy trình. Gồm nhiều tính năng, chính là Session Manager, Run Command, Patch Manager, Parameter Store, Automation.",
          "children": [
            {
              "label": "Session Manager",
              "text": "Tính năng của Systems Manager cho phép <b>mở shell vào instance mà không cần SSH</b>: không mở port 22, không cần public IP, không cần key pair. Instance cần <b>SSM Agent</b> và <b>IAM role</b> cho phép SSM. Session được log vào S3/CloudWatch."
            },
            {
              "label": "Run Command",
              "text": "Tính năng <b>chạy lệnh hoặc script từ xa</b> trên nhiều instance cùng lúc, không cần SSH vào từng máy."
            },
            {
              "label": "Patch Manager",
              "text": "Tính năng <b>tự động quét và cài bản vá</b> (patch) hệ điều hành cho hàng loạt instance."
            },
            {
              "label": "Parameter Store",
              "text": "Kho <b>lưu tham số cấu hình và secret</b> (chuỗi kết nối, mật khẩu...) dạng tên/giá trị, để ứng dụng đọc lúc chạy thay vì ghi cứng trong code. Chi tiết và so sánh với Secrets Manager ở <a href=\"#kms\">KMS, CloudHSM & Secrets</a>."
            }
          ]
        },
        {
          "label": "Managed node",
          "text": "Một máy (EC2 instance, máy on-premises hoặc VM ngoài AWS) <b>đã được Systems Manager quản lý</b>. EC2 trở thành managed node khi có đủ 3 thứ.",
          "list": [
            "<b>SSM Agent</b> chạy trên máy.",
            "<b>Đường mạng</b> tới endpoint SSM (qua NAT hoặc Interface Endpoint).",
            "<b>Quyền IAM</b>: policy AmazonSSMManagedInstanceCore trong instance profile, <b>hoặc</b> bật Default Host Management Configuration."
          ],
          "children": [
            {
              "label": "SSM Agent",
              "text": "<b>Phần mềm chạy trên máy</b>, nhận yêu cầu từ Systems Manager và thực thi trên máy đó. Agent có sẵn trên AMI Amazon Linux và Windows."
            },
            {
              "label": "Default Host Management Configuration (DHMC)",
              "text": "Thiết lập ở mức account/Region, <b>cấp quyền SSM cho mọi EC2</b> trong account/Region đó mà không phải sửa instance profile có sẵn của từng instance. Bật trong <b>Quick Setup</b> của Systems Manager."
            },
            {
              "label": "Hybrid Activation",
              "text": "Cách <b>đăng ký máy ngoài EC2</b> vào Systems Manager. Chỉ dành cho máy on-premises hoặc VM ngoài EC2."
            }
          ]
        },
        {
          "label": "Automation",
          "text": "Tính năng <b>tự động hóa một quy trình vận hành nhiều bước</b> trên tài nguyên AWS (ví dụ patch, tạo AMI, khắc phục cấu hình sai), chạy theo runbook.",
          "children": [
            {
              "label": "Runbook",
              "text": "Một <b>tài liệu định nghĩa chuỗi bước</b> mà Automation sẽ thực hiện theo thứ tự. AWS cung cấp sẵn nhiều runbook, và bạn tự viết được runbook riêng."
            },
            {
              "label": "AWSEC2-PatchLoadBalancerInstance",
              "text": "Runbook có sẵn để <b>patch instance nằm sau load balancer</b>: tự gỡ instance khỏi target group, chờ connection draining (chờ các kết nối đang xử lý kết thúc), patch, reboot nếu cần, rồi đăng ký lại."
            }
          ]
        },
        {
          "label": "Maintenance Windows",
          "text": "Tính năng <b>đặt lịch chạy task theo khung giờ cố định</b> cho một nhóm instance. Task có thể là Run Command, Automation, Lambda, Step Functions."
        }
      ]
    },
    {
      "title": "CloudFormation",
      "items": [
        {
          "label": "Infrastructure as code (IaC)",
          "text": "Cách làm <b>mô tả hạ tầng bằng file văn bản</b> (code) thay vì bấm tay trên console. File này lưu được trong version control, review được, và chạy lại nhiều lần cho ra hạ tầng giống hệt nhau."
        },
        {
          "label": "CloudFormation",
          "text": "<b>Dịch vụ IaC của AWS</b>: bạn mô tả các tài nguyên cần có trong một template, CloudFormation tự tạo, cập nhật và xóa tài nguyên theo đúng mô tả và đúng thứ tự phụ thuộc.",
          "list": [
            "<b>CloudFormation miễn phí</b> (với resource type của AWS), chỉ trả tiền cho tài nguyên mà stack tạo ra.",
            "Đưa best practice vào template giúp tài nguyên được tạo đúng ngay từ đầu, khác với Trusted Advisor hay script quét chỉ phát hiện sau khi đã tạo."
          ],
          "children": [
            {
              "label": "Template",
              "text": "<b>File JSON/YAML</b> mô tả các tài nguyên cần tạo và cấu hình của chúng. Template là bản thiết kế (blueprint), tự nó chưa tạo ra gì."
            },
            {
              "label": "Stack",
              "text": "<b>Tập tài nguyên được tạo từ một template</b>, ở 1 account và 1 Region. Các tài nguyên trong stack được quản lý như một khối: cập nhật hoặc xóa stack thì áp dụng cho tất cả."
            },
            {
              "label": "StackSet",
              "text": "Cách <b>triển khai một template thành nhiều stack trên nhiều account và nhiều Region</b> bằng một thao tác. StackSet tích hợp với Organizations: dùng service-managed permissions và tự triển khai vào account mới gia nhập OU (organizational unit, nhóm account trong Organizations)."
            },
            {
              "type": "table",
              "label": "So sánh Template, Stack và StackSet",
              "columns": ["Khái niệm", "Bản chất", "Phạm vi"],
              "rows": [
                ["Template", "File JSON/YAML (blueprint)", "Chưa tạo tài nguyên nào"],
                ["Stack", "Tập tài nguyên tạo từ template", "1 account, 1 Region"],
                ["StackSet", "Một template triển khai thành nhiều stack bằng một thao tác", "Nhiều account + nhiều Region; tích hợp Organizations"]
              ]
            }
          ]
        }
      ]
    },
    {
      "title": "Trusted Advisor",
      "items": [
        {
          "label": "Trusted Advisor",
          "text": "Dịch vụ <b>tự quét account và đưa khuyến nghị</b> theo best practice của AWS về chi phí, bảo mật, hiệu năng và giới hạn dịch vụ (service limits).",
          "list": [
            "Chỉ <b>khuyến nghị và cảnh báo</b>, không tự sửa tài nguyên.",
            "Ví dụ: check về RI (Reserved Instance) sắp hoặc vừa hết hạn chỉ báo cho bạn biết, <b>không tự gia hạn RI</b>."
          ]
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
