// Tối ưu chi phí — Cost Optimization (20% đề thi). Schema: xem data/README.md
SAA.add("service", {
  "id": "cost",
  "name": "Tối ưu chi phí",
  "fullName": "Cost Optimization (20% đề thi)",
  "priority": 3,
  "summary": "Cách AWS tính tiền và các cách giảm chi phí: mô hình mua compute (On-Demand, Reserved Instances, Savings Plans, Spot), giảm lãng phí ở compute và storage, phí truyền dữ liệu, cùng các công cụ phân tích, lập ngân sách và cảnh báo chi phí.",
  "sections": [
    {
      "title": "Mô hình mua compute",
      "items": [
        {
          "label": "On-Demand",
          "text": "Mô hình <b>trả theo thời gian chạy thực tế, không cam kết</b>: bật thì tính tiền, tắt thì thôi. Đây là giá chuẩn, cao nhất trong các mô hình, và là mốc để tính mức giảm giá của các mô hình còn lại. Chi tiết On-Demand, Reserved Instances, Spot và bảng so sánh các hình thức mua EC2 nằm ở trang <a href=\"#ec2\">EC2</a>."
        },
        {
          "label": "Reserved Instances (RI)",
          "text": "Mô hình <b>cam kết dùng một cấu hình instance cụ thể trong 1 hoặc 3 năm</b> để được giá thấp hơn On-Demand. Thiết kế cho tải ổn định, chạy liên tục. Đã cam kết thì trả tiền dù có dùng hay không. Các loại RI (Standard, Convertible, Zonal, Regional) xem ở <a href=\"#ec2\">EC2</a>."
        },
        {
          "label": "Savings Plans (SP)",
          "text": "Mô hình <b>cam kết một mức chi tiêu compute mỗi giờ trong 1 hoặc 3 năm</b> để được giá thấp hơn On-Demand. Savings Plans linh hoạt hơn RI vì cam kết theo số tiền chứ không theo một cấu hình instance cụ thể. Thiết kế cho tải ổn định. Savings Plans <b>không giữ capacity</b>.",
          "children": [
            {
              "label": "Compute Savings Plans",
              "text": "Loại linh hoạt nhất: áp dụng cho EC2 thuộc mọi họ instance và mọi Region, cùng với Fargate và Lambda. Loại này <b>không</b> phủ SageMaker. Mức giảm tới 66%. Hợp khi mức dùng ổn định nhưng hay đổi họ instance, đổi Region, hoặc chuyển sang container/serverless."
            },
            {
              "label": "EC2 Instance Savings Plans",
              "text": "Loại cam kết vào <b>một họ instance trong một Region</b>, chỉ áp dụng cho EC2, không phủ Fargate và Lambda. Trong họ đó vẫn đổi được kích cỡ (size) và hệ điều hành. Đổi lại sự kém linh hoạt là mức giảm cao nhất, tới 72%. Hợp khi biết chắc họ instance và Region, muốn giảm nhiều nhất."
            },
            {
              "label": "SageMaker Savings Plans",
              "text": "Loại dành riêng cho instance của SageMaker (dịch vụ machine learning): notebook, training, inference... Mức giảm tới 64%."
            },
            {
              "label": "Database Savings Plans",
              "text": "Loại ra mắt 12/2025, dành cho <b>database</b>: Aurora, RDS, DynamoDB, ElastiCache, DocumentDB, Neptune, Keyspaces, Timestream, DMS (từ 03/2026 thêm OpenSearch). Chỉ có kỳ hạn <b>1 năm</b>; giảm tới 35% với serverless và tới 20% với instance provisioned. Áp dụng không phụ thuộc engine, họ instance, kích thước hay Region. Không cộng dồn với RDS Reserved Instances hay DynamoDB reserved capacity cho cùng một workload."
            },
            {
              "type": "table",
              "label": "So sánh các loại Savings Plans",
              "note": "Tài liệu và đề SAA-C03 chỉ nói 3 loại (Compute, EC2 Instance, SageMaker). Từ 12/2025 có thêm Database Savings Plans.",
              "columns": ["Loại", "Phủ", "Giảm tới"],
              "rows": [
                ["Compute SP", "EC2 mọi họ/region, Fargate, Lambda. <b>Không</b> phủ SageMaker.", "66%"],
                ["EC2 Instance SP", "Một họ trong một region, chỉ EC2. Không phủ Fargate/Lambda.", "72%"],
                ["SageMaker SP", "Instance SageMaker: notebook, training, inference...", "64%"],
                ["Database SP", "Database: Aurora, RDS, DynamoDB, ElastiCache... Chỉ kỳ hạn 1 năm.", "35% (serverless), 20% (provisioned)"]
              ]
            }
          ]
        },
        {
          "label": "Spot Instances",
          "text": "Mô hình <b>dùng dung lượng EC2 đang dư của AWS</b> với giá thấp hơn nhiều so với On-Demand. Đổi lại, AWS <b>có thể thu hồi instance bất cứ lúc nào</b> khi cần lại dung lượng đó. Thiết kế cho tải <b>chịu được gián đoạn</b>; chi tiết (interruption, Spot Fleet...) ở <a href=\"#ec2\">EC2</a>."
        },
        {
          "label": "Tải nền và tải đột biến",
          "text": "Hai phần của một tải thay đổi theo thời gian: <b>tải nền (baseline)</b> là mức luôn có, ổn định; <b>tải đột biến (spike)</b> là phần vượt lên trên mức nền ở một số thời điểm. Mỗi phần hợp với một mô hình mua khác nhau.",
          "list": [
            "Phần nền ổn định hợp với RI/Savings Plans. Mức cam kết tính theo phần nền, không theo đỉnh (peak), vì phần cam kết dư ra khi tải thấp bị lãng phí.",
            "Phần vượt nền hợp với Auto Scaling Group dùng kết hợp (mixed) On-Demand + Spot.",
            "Spot không hợp với phần nền vì Spot có thể bị thu hồi bất cứ lúc nào."
          ]
        }
      ]
    },
    {
      "title": "Giảm lãng phí compute",
      "items": [
        {
          "label": "Right-sizing",
          "text": "Việc <b>chọn lại loại và kích thước tài nguyên cho khớp với mức dùng thực tế</b>, ví dụ hạ một instance đang dùng rất ít CPU xuống kích thước nhỏ hơn."
        },
        {
          "label": "Graviton",
          "text": "Dòng <b>CPU kiến trúc ARM do AWS thiết kế</b>. Instance chạy Graviton cho tỷ lệ giá/hiệu năng tốt hơn instance x86 tương đương."
        },
        {
          "label": "Serverless",
          "text": "Nhóm dịch vụ <b>tính tiền theo mức dùng thực tế và tự scale</b>, không có server chạy chờ: Lambda, Fargate, DynamoDB on-demand, Aurora Serverless. Thiết kế cho tải không đều, vì lúc không có tải thì gần như không tốn tiền."
        },
        {
          "label": "Tắt tài nguyên theo lịch",
          "text": "Cách giảm chi phí cho môi trường không cần chạy 24/7, như dev/test: tắt ngoài giờ làm việc và bật lại khi cần. Công cụ: <b>Instance Scheduler</b> (giải pháp của AWS để bật/tắt EC2 và RDS theo lịch) hoặc <b>scheduled scaling</b> của Auto Scaling Group."
        }
      ]
    },
    {
      "title": "Storage",
      "items": [
        {
          "label": "S3 Lifecycle",
          "text": "Rule của bucket <b>tự động chuyển object sang storage class rẻ hơn hoặc xóa object</b> sau một số ngày do bạn đặt. Xem <a href=\"#s3-classes\">S3 Storage Classes & Lifecycle</a>."
        },
        {
          "label": "S3 Intelligent-Tiering",
          "text": "Storage class của S3 <b>tự chuyển object giữa các tầng lưu trữ theo tần suất truy cập</b> thực tế, dùng khi không đoán trước được object nào sẽ được truy cập. Xem <a href=\"#s3-classes\">S3 Storage Classes & Lifecycle</a>."
        },
        {
          "label": "gp2 và gp3",
          "text": "Hai thế hệ EBS volume loại General Purpose SSD. <b>gp3</b> là thế hệ mới, giá mỗi GB thấp hơn gp2, nên chuyển gp2 → gp3 giảm được chi phí. Xem <a href=\"#ebs\">EBS</a>."
        },
        {
          "label": "Snapshot và EBS volume không dùng",
          "text": "Snapshot cũ và EBS volume không còn gắn vào instance nào <b>vẫn bị tính phí lưu trữ</b>. Xóa chúng là một cách giảm chi phí."
        }
      ]
    },
    {
      "title": "Phí truyền dữ liệu",
      "items": [
        {
          "label": "Data transfer",
          "text": "<b>Phí AWS tính theo GB dữ liệu đi qua mạng</b>, tùy theo hướng đi và đường đi của dữ liệu.",
          "list": [
            "Truyền dữ liệu <b>vào</b> AWS từ internet: miễn phí.",
            "Truyền <b>ra internet</b>: có phí.",
            "Truyền <b>giữa các AZ</b>: có phí."
          ]
        },
        {
          "label": "Truyền dữ liệu giữa các EC2",
          "text": "Phí phụ thuộc vào vị trí của hai instance và loại IP dùng để kết nối.",
          "list": [
            "Cùng AZ qua <b>private IP</b>: miễn phí.",
            "Khác AZ qua private IP: khoảng $0,01/GB mỗi chiều.",
            "Qua <b>public IP/Elastic IP</b>: bị tính phí kể cả khi hai instance cùng AZ. Kết nối qua private IP là cách rẻ hơn."
          ]
        },
        {
          "label": "NAT Gateway và Gateway Endpoint",
          "text": "Hai đường để tài nguyên trong private subnet tới S3/DynamoDB, khác nhau về phí. NAT Gateway tính phí theo từng GB dữ liệu đi qua nó; <b>Gateway Endpoint</b> miễn phí. Vì vậy dùng Gateway Endpoint thay NAT Gateway cho traffic S3/DynamoDB thì giảm được chi phí. Chi tiết xem <a href=\"#vpc\">VPC</a>."
        },
        {
          "label": "CloudFront",
          "text": "CDN (mạng phân phối nội dung) của AWS. Đặt <a href=\"#cloudfront\">CloudFront</a> trước origin làm giảm chi phí truyền dữ liệu ra ngoài, vì nội dung được cache tại Edge Location và trả cho người dùng từ đó."
        }
      ]
    },
    {
      "title": "Công cụ phân tích chi phí",
      "items": [
        {
          "label": "Cost Explorer",
          "text": "Công cụ <b>xem và phân tích chi phí</b> theo thời gian, theo dịch vụ, account hoặc tag, và <b>dự báo</b> chi phí sắp tới."
        },
        {
          "label": "Cost and Usage Report",
          "text": "Báo cáo <b>chi tiết nhất</b> về chi phí và mức sử dụng, ở mức từng tài nguyên, từng dòng tính phí."
        },
        {
          "label": "Cost Allocation Tags",
          "text": "Các tag được dùng để <b>phân nhóm chi phí</b> trong báo cáo, ví dụ theo phòng ban hoặc dự án."
        },
        {
          "label": "Compute Optimizer",
          "text": "Dịch vụ <b>gợi ý right-sizing</b>: dùng ML trên metric sử dụng để gợi ý type/size cho EC2, Auto Scaling Group, EBS, Lambda. Compute Optimizer <b>không</b> gợi ý hình thức mua."
        },
        {
          "label": "Cost Optimization Hub",
          "text": "Tính năng trong Billing and Cost Management <b>gom và xếp ưu tiên các khuyến nghị tiết kiệm</b> (rightsizing, xóa tài nguyên idle, Savings Plans, RI) trên nhiều account và Region."
        },
        {
          "label": "Pricing Calculator",
          "text": "Công cụ <b>ước tính chi phí trước khi triển khai</b>, dùng để lập dự toán. Pricing Calculator không giám sát và không cảnh báo."
        }
      ]
    },
    {
      "title": "Ngân sách và cảnh báo",
      "items": [
        {
          "label": "AWS Budgets",
          "text": "Dịch vụ cho bạn <b>đặt ngân sách</b> và nhận cảnh báo khi chi tiêu <b>thực tế</b> hoặc <b>dự báo</b> vượt ngưỡng do bạn đặt.",
          "children": [
            {
              "label": "Loại budget",
              "list": [
                "<b>Cost budget</b>: theo số tiền chi tiêu.",
                "<b>Usage budget</b>: theo lượng sử dụng.",
                "<b>RI/Savings Plans utilization budget</b>: báo khi tỷ lệ phần cam kết đang được dùng xuống dưới ngưỡng.",
                "<b>RI/Savings Plans coverage budget</b>: báo khi tỷ lệ mức sử dụng được phần cam kết phủ xuống dưới ngưỡng.",
                "Template <b>zero spend budget</b>: báo khi chi tiêu vượt Free Tier."
              ]
            },
            {
              "label": "AWS Budgets actions",
              "text": "Hành động Budgets <b>tự chạy khi vượt ngưỡng</b> thực tế hoặc dự báo: gắn <b>IAM policy</b> (ví dụ DenyAll) vào user/group/role, gắn <b>SCP</b> vào account/OU, hoặc <b>stop EC2/RDS</b>. Action chạy tự động hoặc chờ phê duyệt. Đây là cách <b>chặn</b> chi tiêu, không chỉ cảnh báo."
            }
          ]
        },
        {
          "label": "Cost Anomaly Detection",
          "text": "Dịch vụ dùng ML học pattern chi tiêu để <b>phát hiện chi tiêu bất thường</b>, không cần đặt sẵn ngưỡng. Cấu hình gồm một <b>cost monitor</b> và một <b>alert subscription</b> (email tóm tắt hoặc SNS)."
        },
        {
          "label": "CloudWatch billing alarm",
          "text": "Alarm của CloudWatch đặt trên metric chi phí ước tính, gửi thông báo khi chi phí vượt một con số. Chi tiết ở <a href=\"#cloudwatch\">CloudWatch</a>."
        },
        {
          "type": "table",
          "label": "So sánh các công cụ cảnh báo chi phí",
          "columns": ["Công cụ", "Cách hoạt động", "Thường dùng cho", "Phân biệt"],
          "rows": [
            ["Cost Anomaly Detection", "Dùng ML học pattern chi tiêu để phát hiện chi tiêu <b>bất thường</b>. Tạo cost monitor + alert subscription (email tóm tắt hoặc SNS).", "Biết sớm khi chi phí tăng đột biến mà không biết trước ngưỡng.", "Không cần đặt sẵn con số."],
            ["AWS Budgets", "Đặt ngân sách, cảnh báo khi chi tiêu thực tế hoặc dự báo vượt ngưỡng. Loại budget: <b>cost</b>, <b>usage</b>, <b>RI/Savings Plans utilization</b>, <b>RI/Savings Plans coverage</b> (báo khi % xuống dưới ngưỡng). Có template <b>zero spend budget</b> báo khi vượt Free Tier.", "Đã biết rõ mức ngân sách.", "Ngưỡng cố định do bạn đặt."],
            ["CloudWatch billing alarm", "Alarm trên metric EstimatedCharges (chỉ có ở us-east-1), gửi SNS.", "Cảnh báo đơn giản theo một con số.", "Ngưỡng tĩnh, không phát hiện được bất thường."],
            ["Pricing Calculator", "Ước tính chi phí trước khi triển khai.", "Lập dự toán.", "Không giám sát, không cảnh báo."]
          ]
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
      "q": "Môi trường dev/test chỉ dùng trong giờ làm việc, cần giảm chi phí",
      "a": "<b>tắt ngoài giờ</b> bằng Instance Scheduler hoặc scheduled scaling."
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
