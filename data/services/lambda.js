// Lambda — AWS Lambda. Schema: xem data/README.md
SAA.add("service", {
  "id": "lambda",
  "name": "Lambda",
  "fullName": "AWS Lambda",
  "priority": 3,
  "summary": "Chạy code không cần quản lý server, kích hoạt bởi sự kiện, trả tiền theo số request và thời gian chạy.",
  "sections": [
    {
      "title": "Nền tảng: giới hạn, trigger, đóng gói",
      "items": [
        {
          "label": "Giới hạn",
          "text": "thời gian chạy tối đa <b>15 phút</b>. Memory 128 MB – 10 GB (CPU tăng theo memory)."
        },
        {
          "label": "Trigger",
          "text": "kích hoạt bởi S3, DynamoDB Streams, SQS, SNS, EventBridge, API Gateway, Kinesis..."
        },
        {"label": "Đóng gói", "text": "bằng file zip hoặc container image (tối đa 10 GB)."},
        {
          "label": "Lambda layer",
          "list": [
            "Đóng gói thư viện/code dùng chung giữa nhiều function (tổng code + layer tối đa 250 MB khi giải nén, không đổi được sau khi publish; tối đa 5 layer mỗi function).",
            "Không dùng để chia sẻ dữ liệu."
          ]
        },
        {
          "label": "Ephemeral storage /tmp",
          "text": "mặc định 512 MB, cấu hình được tới 10 GB. Dữ liệu chỉ là tạm thời, <b>không persistent</b>: mất khi môi trường chạy bị thu hồi. Cần lưu bền thì dùng S3, EFS hoặc DynamoDB."
        }
      ]
    },
    {
      "title": "Concurrency và cold start",
      "items": [
        {
          "label": "Cold start",
          "text": "độ trễ thêm vào khi Lambda phải tạo môi trường chạy mới (tải code, khởi tạo runtime) trước khi xử lý request. Xảy ra khi lâu không có request hoặc khi số request đồng thời tăng."
        },
        {
          "type": "table",
          "label": "Concurrency",
          "note": "Concurrency là số request được xử lý cùng lúc. Vượt giới hạn thì request bị throttle (lỗi 429).",
          "columns": ["Loại", "Cách hoạt động", "Dùng khi", "Phân biệt"],
          "rows": [
            ["Mặc định (không đặt gì)", "Mọi function trong account dùng chung một hạn mức mỗi region (mặc định 1.000, xin tăng được).", "Tải bình thường, ít function.", "Một function tăng đột biến có thể chiếm hết phần của function khác."],
            ["Reserved Concurrency", "Cắt riêng một phần hạn mức cho một function. Phần này vừa là mức đảm bảo, vừa là mức trần.", "Function quan trọng phải luôn có chỗ chạy; hoặc giới hạn để không làm quá tải database.", "Miễn phí. <b>Không</b> giúp giảm cold start."],
            ["Provisioned Concurrency", "Khởi tạo sẵn một số môi trường chạy, luôn sẵn sàng nhận request.", "API cần độ trễ thấp và ổn định.", "Có phí kể cả khi không có request. Đây là lựa chọn để <b>tránh cold start</b>."]
          ]
        }
      ]
    },
    {
      "title": "Lambda trong VPC: truy cập tài nguyên private",
      "items": [
        {
          "label": "Lambda và VPC",
          "list": [
            "Mặc định Lambda ra được internet và public AWS API. Chỉ gắn vào VPC của bạn khi cần truy cập tài nguyên private (RDS, ElastiCache...).",
            "Sau khi gắn VPC, Lambda cần <b>NAT Gateway</b> (ở public subnet) để ra internet, hoặc VPC Endpoint để gọi dịch vụ AWS.",
            "Truy cập RDS: dùng <b>RDS Proxy</b> để tránh quá nhiều kết nối DB."
          ]
        },
        {
          "label": "Mount EFS",
          "list": [
            "Lambda chạy trong VPC mount được EFS qua <b>EFS Access Point</b>, dùng cho file lớn hoặc dữ liệu dùng chung.",
            "EFS ở account khác: thêm EFS file system policy cho phép account đó, kết nối mạng bằng VPC peering hoặc shared VPC."
          ]
        }
      ]
    },
    {
      "title": "Vận hành và chạy tại edge",
      "items": [
        {
          "label": "Best practices",
          "list": [
            "Đặt CloudWatch Alarm cho <b>ConcurrentExecutions</b>/<b>Invocations</b> (Lambda scale rất nhanh, chi phí dễ vọt).",
            "Không đặt timeout dư quá nhiều: đo thời gian chạy thực tế rồi đặt phù hợp.",
            "Code dùng chung giữa nhiều function → <b>Lambda Layer</b>."
          ]
        },
        {
          "label": "Chạy code tại edge",
          "text": "CloudFront Functions cho xử lý rất nhẹ (sửa header, redirect), Lambda@Edge cho xử lý nặng hơn hoặc cần gọi dịch vụ khác. Xem bảng so sánh ở mục CloudFront."
        }
      ]
    }
  ],
  "tips": [
    {
      "q": "Đề có “serverless”, “ít vận hành nhất”",
      "a": "thường là <b>Lambda + API Gateway + DynamoDB</b>."
    },
    {
      "q": "API mới/microservice, request ngắn, tự scale, ít vận hành nhất",
      "a": "<b>Lambda + API Gateway</b>. Loại App Runner, Spot."
    },
    {
      "q": "Job chạy lâu hơn 15 phút",
      "a": "không dùng Lambda; chọn <b>ECS/Fargate, Batch hoặc EC2</b>."
    },
    {
      "text": "Chỉ chọn Fargate thay Lambda khi đề nói đã có container, job dài hơn 15 phút hoặc cần runtime tùy biến."
    },
    {
      "q": "File vừa upload lên S3 cần xử lý ngay (tạo thumbnail...)",
      "a": "<b>S3 Event Notification + Lambda</b>."
    },
    {
      "q": "Script ngắn chạy theo lịch",
      "a": "<b>EventBridge schedule + Lambda</b>. Loại Glue job."
    },
    {"q": "Đáp án “Lambda không deploy được bằng container image”", "a": "sai."},
    {"q": "Cần lưu dữ liệu bền", "a": "không dùng <b>/tmp</b> của Lambda."},
    {
      "q": "API dùng Lambda chậm ở những request đầu (cold start)",
      "a": "<b>Provisioned Concurrency</b>."
    },
    {
      "q": "Giới hạn một Lambda để không chiếm hết concurrency của function khác",
      "a": "<b>Reserved Concurrency</b>."
    },
    {"q": "Lambda trong VPC cần ra internet", "a": "<b>NAT Gateway</b>."},
    {"q": "Nhiều Lambda mở quá nhiều kết nối tới RDS", "a": "<b>RDS Proxy</b>."},
    {
      "q": "Lambda đọc dữ liệu lớn trên EFS ở account khác, ít vận hành",
      "a": "mount qua <b>EFS Access Point</b> + EFS file system policy + VPC peering. Loại DataSync sang S3, Lambda layer."
    }
  ],
  "compare": [
    {
      "name": "Fargate",
      "diff": "Container serverless, không giới hạn 15 phút, phù hợp service chạy lâu dài. Nhưng phải build image, quản lý Dockerfile và cấu hình scaling, nên vận hành nhiều hơn Lambda."
    },
    {
      "name": "Step Functions",
      "diff": "Điều phối nhiều Lambda thành workflow nhiều bước, có retry và nhánh logic."
    }
  ]
});
