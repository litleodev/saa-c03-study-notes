// Elastic Beanstalk — AWS Elastic Beanstalk. Schema: xem data/README.md
SAA.add("service", {
  "id": "beanstalk",
  "name": "Elastic Beanstalk",
  "fullName": "AWS Elastic Beanstalk",
  "priority": 1,
  "summary": "Đưa code lên, AWS tự dựng và vận hành EC2, ASG, load balancer. Dành cho ứng dụng web khi không muốn tự cấu hình hạ tầng.",
  "sections": [
    {
      "title": "Cách hoạt động và loại environment",
      "items": [
        {
          "label": "Cách hoạt động",
          "text": "bạn upload code và chọn nền tảng (Java, .NET, Node.js, Python, PHP, Ruby, Go, Docker). Beanstalk tạo EC2, ASG, ELB, theo dõi health và lo việc deploy."
        },
        {
          "label": "Khác với serverless",
          "text": "tài nguyên vẫn nằm trong account và bạn vẫn chỉnh được (instance type, SSH vào máy). Beanstalk không tính phí riêng, chỉ trả tiền tài nguyên đã tạo."
        },
        {
          "type": "table",
          "label": "Loại environment",
          "columns": ["Loại", "Cách hoạt động", "Dùng khi"],
          "rows": [
            ["Web server", "Nhận request HTTP, thường đứng sau load balancer.", "Website, API."],
            ["Worker", "Lấy việc từ một SQS queue để xử lý nền.", "Việc chạy lâu: gửi email, xử lý ảnh."]
          ]
        }
      ]
    },
    {
      "title": "Deploy, database và tăng tốc khởi động",
      "items": [
        {
          "type": "table",
          "label": "Cách deploy",
          "note": "Đánh đổi giữa tốc độ, chi phí và mức độ an toàn.",
          "columns": ["Cách", "Cách hoạt động", "Dùng khi", "Phân biệt"],
          "rows": [
            ["All at once", "Cập nhật mọi instance cùng lúc.", "Dev/test.", "Nhanh nhất, nhưng <b>có downtime</b>."],
            ["Rolling", "Cập nhật từng nhóm instance.", "Production chấp nhận giảm công suất tạm thời.", "Không thêm chi phí, nhưng thiếu công suất trong lúc deploy."],
            ["Rolling with additional batch", "Thêm một nhóm instance mới trước rồi mới cập nhật lần lượt.", "Production phải giữ đủ công suất.", "Tốn thêm một chút chi phí, lâu hơn."],
            ["Immutable", "Tạo bộ instance mới trong ASG riêng, khỏe mới thay bộ cũ.", "Cần rollback nhanh và an toàn.", "Lỗi thì chỉ cần xóa bộ mới. Tạm thời tốn gấp đôi instance."],
            ["Traffic splitting", "Đưa một phần trăm traffic sang phiên bản mới để thử.", "Canary test.", "Cần có ALB."]
          ]
        },
        {
          "label": "Database",
          "text": "nên tạo RDS bên ngoài environment. RDS tạo bên trong bị gắn với vòng đời environment, xóa environment có thể mất luôn database."
        },
        {
          "label": "Custom AMI / Golden AMI",
          "text": "Beanstalk cho dùng AMI riêng thay AMI chuẩn của platform. Cài sẵn phần tĩnh (phần mềm, thư viện, agent) vào <b>Golden AMI</b>, phần động (cấu hình theo môi trường, file sinh lúc chạy) để <b>EC2 User Data</b> làm lúc boot → instance mới sẵn sàng nhanh hơn nhiều."
        }
      ]
    }
  ],
  "tips": [
    {
      "q": "Chỉ muốn upload code web, không tự cấu hình EC2, ELB, ASG",
      "a": "<b>Elastic Beanstalk</b>."
    },
    {"q": "Beanstalk deploy không downtime, rollback nhanh", "a": "<b>Immutable</b>."},
    {
      "q": "Cài đặt mất hàng chục phút, cần instance mới sẵn sàng trong vài phút",
      "a": "<b>Golden AMI + User Data</b>. Loại User Data cài toàn bộ, để file cài trên S3, “Beanstalk deployment caching” (Beanstalk không có tính năng “deployment caching” nào giúp tăng tốc cài đặt)."
    }
  ],
  "compare": [
    {
      "name": "CloudFormation",
      "diff": "Mô tả được mọi loại hạ tầng bằng template, nhưng bạn phải tự viết. Beanstalk chỉ cho ứng dụng web và làm sẵn."
    },
    {
      "name": "Fargate",
      "diff": "Chạy container, không có EC2 để quản lý. Beanstalk vẫn chạy trên EC2 trong account của bạn."
    },
    {"name": "Lambda", "diff": "Chạy theo sự kiện, tối đa 15 phút, trả tiền theo lần chạy."}
  ]
});
