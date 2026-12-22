// Service Catalog, Health, Artifact... — AWS Service Catalog / AWS Proton / AWS License Manager / AWS Health Dashboard / AWS Well-Architected Tool / AWS Artifact. Schema: xem data/README.md
SAA.add("service", {
  "id": "governance",
  "name": "Service Catalog, Health, Artifact...",
  "fullName": "AWS Service Catalog / AWS Proton / AWS License Manager / AWS Health Dashboard / AWS Well-Architected Tool / AWS Artifact",
  "priority": 1,
  "summary": "Nhóm dịch vụ quản trị và tuân thủ: chuẩn hóa những gì người dùng được phép triển khai (Service Catalog, Proton), quản lý license phần mềm (License Manager), theo dõi sự cố và bảo trì của AWS (Health Dashboard), tự đánh giá kiến trúc (Well-Architected Tool) và tải báo cáo compliance của AWS (Artifact).",
  "sections": [
    {
      "title": "Chuẩn hóa việc triển khai",
      "items": [
        {
          "label": "Service Catalog",
          "text": "Dịch vụ để admin tạo <b>danh mục sản phẩm IT đã được phê duyệt</b>, cho người dùng tự triển khai mà không cần quyền trực tiếp trên tài nguyên bên dưới.",
          "list": [
            "<b>Product</b>: một template CloudFormation hoặc Terraform đã được duyệt (ví dụ \"EC2 dev chuẩn\", \"RDS có mã hóa\").",
            "<b>Portfolio</b>: tập các product; admin cấp quyền dùng portfolio cho IAM user, group hoặc role.",
            "<b>Launch constraint</b>: IAM role mà Service Catalog dùng để tạo tài nguyên. Nhờ vậy người dùng cuối chỉ cần quyền dùng Service Catalog, không cần quyền EC2, RDS...",
            "Portfolio chia sẻ được sang account khác hoặc cả AWS Organizations."
          ]
        },
        {
          "label": "Proton",
          "text": "Dịch vụ để platform team (nhóm lo hạ tầng chung) định nghĩa <b>template môi trường và service</b> gồm cả hạ tầng lẫn pipeline CI/CD, để developer tự deploy ứng dụng container hoặc serverless theo chuẩn chung."
        },
        {
          "type": "table",
          "label": "So sánh Service Catalog và Proton",
          "columns": ["Tiêu chí", "Service Catalog", "Proton"],
          "rows": [
            ["Người dùng cuối", "Mọi người dùng trong công ty", "Developer"],
            ["Thứ được chuẩn hóa", "Bất kỳ tài nguyên nào mô tả được bằng template", "Hạ tầng và pipeline CI/CD cho ứng dụng container hoặc serverless"]
          ]
        }
      ]
    },
    {
      "title": "License và tình trạng dịch vụ AWS",
      "items": [
        {
          "label": "License Manager",
          "text": "Dịch vụ <b>quản lý license phần mềm</b> (Microsoft, Oracle, SAP...) trên AWS và on-premises: đặt rule theo vCPU, core, socket hoặc số instance, rồi cảnh báo hoặc chặn khi dùng vượt số license.",
          "list": [
            "Hay đi kèm <b>BYOL</b> (Bring Your Own License, mang license đã mua sang AWS) và <b>Dedicated Host</b> (EC2 trên server vật lý dành riêng, xem <a href=\"#ec2\">EC2</a>)."
          ]
        },
        {
          "label": "AWS Health Dashboard",
          "text": "Trang cho biết <b>tình trạng của các dịch vụ AWS</b>, gồm hai phần: tình trạng chung và tình trạng riêng của account bạn.",
          "children": [
            {
              "label": "Service health",
              "text": "Tình trạng <b>chung của mọi dịch vụ ở mọi Region</b>, công khai cho tất cả mọi người (trước đây gọi là Service Health Dashboard)."
            },
            {
              "label": "Your account health",
              "text": "Các sự kiện <b>ảnh hưởng đúng tài nguyên của bạn</b>: sự cố, bảo trì có lịch (ví dụ EC2 bị retirement vì phần cứng xuống cấp), thông báo cần xử lý. Trước đây gọi là Personal Health Dashboard.",
              "list": [
                "Sự kiện được đẩy sang <b>EventBridge</b>, nên có thể tự động xử lý (gọi Lambda, gửi SNS).",
                "Với AWS Organizations, xem gộp sự kiện của mọi account (organizational view)."
              ]
            },
            {
              "type": "table",
              "label": "So sánh Service health và Your account health",
              "columns": ["Tiêu chí", "Service health", "Your account health"],
              "rows": [
                ["Phạm vi", "Mọi dịch vụ, mọi Region", "Chỉ tài nguyên trong account của bạn"],
                ["Ai xem được", "Công khai", "Người có quyền trong account"],
                ["Tự động xử lý", "Không", "Có, qua EventBridge"]
              ]
            }
          ]
        }
      ]
    },
    {
      "title": "Đánh giá kiến trúc và compliance",
      "items": [
        {
          "label": "Well-Architected Framework",
          "text": "Bộ <b>nguyên tắc và best practice</b> của AWS để thiết kế hệ thống trên cloud, chia thành 6 pillar (trụ cột).",
          "list": [
            "<b>Operational Excellence</b>: vận hành và cải tiến liên tục.",
            "<b>Security</b>: bảo vệ dữ liệu, hệ thống và tài sản.",
            "<b>Reliability</b>: chạy đúng và tự phục hồi khi có lỗi.",
            "<b>Performance Efficiency</b>: dùng tài nguyên hiệu quả khi nhu cầu thay đổi.",
            "<b>Cost Optimization</b>: tránh chi phí không cần thiết.",
            "<b>Sustainability</b>: giảm tác động môi trường."
          ]
        },
        {
          "label": "Well-Architected Tool",
          "text": "Công cụ miễn phí để <b>tự đánh giá một workload</b> theo Well-Architected Framework: trả lời bộ câu hỏi theo từng pillar, nhận danh sách rủi ro (high risk, medium risk) và kế hoạch cải thiện.",
          "list": [
            "Có thêm <b>lens</b> (bộ câu hỏi chuyên biệt) cho serverless, SaaS... và chia sẻ được kết quả đánh giá với account khác."
          ]
        },
        {
          "label": "AWS Artifact",
          "text": "Cổng <b>tải tài liệu compliance của AWS</b> theo yêu cầu: báo cáo kiểm toán của bên thứ ba (SOC 1/2/3, PCI DSS, ISO 27001...) và các thỏa thuận như BAA (thỏa thuận bắt buộc khi xử lý dữ liệu y tế theo HIPAA).",
          "list": [
            "Artifact chứng minh <b>phần hạ tầng của AWS</b> tuân thủ chuẩn, tức phần AWS chịu trách nhiệm trong Shared Responsibility Model (mô hình chia trách nhiệm giữa AWS và khách hàng).",
            "Workload của bạn có tuân thủ hay không là phần của bạn, kiểm tra bằng Config, Security Hub hoặc Audit Manager."
          ]
        }
      ]
    }
  ],
  "tips": [
    {
      "q": "Cho người dùng tự tạo tài nguyên theo template đã duyệt, không cấp quyền rộng trên EC2/RDS",
      "a": "<b>Service Catalog</b> với <b>launch constraint</b>. Loại cấp IAM policy rộng cho từng người, chia sẻ template CloudFormation qua S3 (không kiểm soát được ai dùng và dùng với quyền gì)."
    },
    {
      "q": "Auditor cần báo cáo SOC, PCI hoặc ISO của AWS",
      "a": "<b>AWS Artifact</b>. Loại Config, Security Hub, Audit Manager (đánh giá tài nguyên của bạn, không phải báo cáo của AWS)."
    },
    {
      "q": "Tự động nhận thông báo và xử lý khi AWS lên lịch bảo trì ảnh hưởng EC2 của mình",
      "a": "<b>AWS Health</b> (Your account health) + <b>EventBridge rule</b> → Lambda hoặc SNS."
    },
    {
      "q": "Dùng BYOL cho Windows Server/Oracle, cần theo dõi và chặn dùng vượt số license",
      "a": "<b>License Manager</b>."
    },
    {
      "q": "Đánh giá workload theo best practice của AWS, ra danh sách rủi ro theo từng pillar",
      "a": "<b>Well-Architected Tool</b>."
    }
  ],
  "compare": [
    {
      "name": "Trusted Advisor",
      "diff": "Tự quét tài nguyên trong account và đưa khuyến nghị (chi phí, bảo mật, giới hạn service). Well-Architected Tool là bộ câu hỏi để đánh giá thiết kế của một workload."
    },
    {
      "name": "AWS Config",
      "diff": "Kiểm tra tài nguyên của bạn có tuân thủ rule không. Artifact là báo cáo compliance của chính AWS."
    },
    {
      "name": "CloudFormation",
      "diff": "Công cụ IaC (hạ tầng dạng code). Service Catalog dùng template CloudFormation nhưng thêm lớp quản trị: ai được dùng template nào, với quyền gì."
    }
  ]
});
