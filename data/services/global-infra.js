// Hạ tầng toàn cầu & HA — Region, Availability Zone, Edge Location. Schema: xem data/README.md
SAA.add("service", {
  "id": "global-infra",
  "name": "Hạ tầng toàn cầu & HA",
  "fullName": "Region, Availability Zone, Edge Location",
  "priority": 3,
  "summary": "Nền tảng để thiết kế hệ thống chịu lỗi (Resilient Architectures, 26% đề thi).",
  "sections": [
    {
      "title": "Region, AZ và hạ tầng biên",
      "items": [
        {
          "label": "Region",
          "text": "khu vực địa lý, gồm nhiều AZ. Chọn region theo yêu cầu pháp lý, độ trễ, dịch vụ có sẵn và giá."
        },
        {
          "label": "Availability Zone",
          "list": [
            "Một hoặc nhiều data center độc lập trong region, kết nối độ trễ thấp.",
            "<b>AZ ID vs tên AZ</b>: tên AZ (us-east-1a) được AWS map ngẫu nhiên theo từng account, nên cùng tên ở 2 account có thể là 2 AZ vật lý khác nhau. <b>AZ ID</b> (use1-az1, usw2-az2) là định danh cố định, giống nhau ở mọi account."
          ]
        },
        {"label": "Edge Location", "text": "dùng cho CloudFront, Route 53, Global Accelerator."},
        {
          "type": "table",
          "label": "Đưa AWS tới gần hơn",
          "note": "Dùng khi region gần nhất vẫn quá xa hoặc dữ liệu phải nằm tại chỗ.",
          "columns": ["Loại", "Là gì", "Dùng khi", "Từ khóa trong đề"],
          "rows": [
            ["Local Zones", "Phần mở rộng của region, đặt gần thành phố lớn; vẫn là hạ tầng của AWS, không nằm trong data center của bạn. Chạy được EC2, EBS và một số dịch vụ.", "Người dùng ở một thành phố cần độ trễ vài mili giây: game, dựng video.", "single-digit millisecond latency, metro area"],
            ["Wavelength", "Hạ tầng AWS đặt trong mạng <b>5G</b> của nhà mạng.", "Ứng dụng di động cần độ trễ cực thấp: AR/VR, xe tự lái.", "5G, mobile edge"],
            ["Outposts", "Tủ máy chủ AWS đặt <b>tại data center của bạn</b>, dùng cùng API với AWS.", "Dữ liệu bắt buộc ở tại chỗ, hoặc cần độ trễ thấp tới hệ thống on-premises.", "on-premises, data residency"]
          ]
        }
      ]
    },
    {
      "title": "Nguyên tắc thiết kế",
      "items": [
        {
          "label": "High Availability",
          "text": "chạy trên nhiều AZ (ELB + ASG nhiều AZ, RDS Multi-AZ)."
        },
        {"label": "Scaling", "text": "vertical (instance to hơn) và horizontal (thêm instance)."},
        {
          "label": "Stateless application",
          "text": "đưa session ra ElastiCache hoặc DynamoDB để scale ngang dễ dàng."
        },
        {
          "label": "Loose coupling",
          "text": "dùng SQS, SNS, EventBridge giữa các thành phần (bất đồng bộ). ELB chỉ tách client khỏi server theo kiểu <b>đồng bộ</b> (request/response), không đệm request."
        },
        {
          "label": "Least operational overhead",
          "text": "ưu tiên dịch vụ managed hoặc serverless (AWS lo server, patch, scale) thay vì tự dựng trên EC2."
        }
      ]
    }
  ],
  "tips": [
    {
      "q": "Dữ liệu không được rời khỏi quốc gia",
      "a": "<b>chọn region phù hợp</b> (+ SCP chặn region khác)."
    },
    {
      "q": "Đặt tài nguyên của nhiều account vào cùng AZ vật lý, hoặc chia sẻ subnet giữa các account",
      "a": "<b>AZ ID</b>, không dùng tên AZ."
    },
    {
      "q": "Người dùng ở một thành phố xa region cần độ trễ vài mili giây",
      "a": "<b>Local Zones</b>."
    },
    {"q": "Ứng dụng di động cần độ trễ cực thấp qua mạng 5G", "a": "<b>Wavelength</b>."},
    {
      "q": "Dùng dịch vụ AWS nhưng dữ liệu phải nằm trong data center của công ty",
      "a": "<b>Outposts</b>. Loại Local Zones."
    },
    {"q": "Yêu cầu “highly available”", "a": "<b>ít nhất 2 AZ</b>."},
    {"q": "Câu hỏi “LEAST operational overhead”", "a": "<b>dịch vụ managed / serverless</b>."}
  ],
  "compare": []
});
