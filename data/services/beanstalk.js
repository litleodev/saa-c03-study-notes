// Elastic Beanstalk — AWS Elastic Beanstalk. Schema: xem data/README.md
SAA.add("service", {
  "id": "beanstalk",
  "name": "Elastic Beanstalk",
  "fullName": "AWS Elastic Beanstalk",
  "priority": 1,
  "summary": "Dịch vụ triển khai ứng dụng web theo kiểu \"đưa code lên là chạy\": bạn upload code, Beanstalk tự tạo và vận hành EC2, Auto Scaling Group, load balancer cho ứng dụng đó. Nó giúp chạy ứng dụng web mà không phải tự cấu hình hạ tầng.",
  "sections": [
    {
      "title": "Cách hoạt động",
      "items": [
        {
          "label": "Elastic Beanstalk",
          "text": "Dịch vụ <b>tự dựng và vận hành hạ tầng</b> cho ứng dụng web: bạn upload code và chọn platform, Beanstalk tạo EC2, ASG (Auto Scaling Group, nhóm EC2 tự tăng giảm số lượng), ELB (load balancer), theo dõi health (tình trạng hoạt động) và lo việc deploy.",
          "list": [
            "Beanstalk <b>không phải serverless</b>: tài nguyên vẫn nằm trong account của bạn và bạn vẫn chỉnh được, ví dụ đổi instance type hoặc SSH vào máy.",
            "Beanstalk <b>không tính phí riêng</b>; bạn chỉ trả tiền cho các tài nguyên đã được tạo."
          ],
          "children": [
            {
              "label": "Platform",
              "text": "<b>Nền tảng chạy ứng dụng</b> mà Beanstalk chuẩn bị sẵn trên EC2 (hệ điều hành, runtime của ngôn ngữ, web server). Các platform có sẵn: Java, .NET, Node.js, Python, PHP, Ruby, Go, Docker."
            }
          ]
        },
        {
          "label": "Environment",
          "text": "<b>Tập tài nguyên AWS</b> mà Beanstalk tạo ra để chạy một phiên bản của ứng dụng. Có hai loại environment, khác nhau ở cách nhận việc.",
          "children": [
            {
              "label": "Web server environment",
              "text": "Environment <b>nhận request HTTP</b>, thường đứng sau load balancer. Dùng cho website, API."
            },
            {
              "label": "Worker environment",
              "text": "Environment <b>lấy việc từ một SQS queue</b> (hàng đợi tin nhắn) để xử lý nền. Dùng cho việc chạy lâu như gửi email, xử lý ảnh."
            },
            {
              "type": "table",
              "label": "So sánh Web server environment và Worker environment",
              "columns": ["Tiêu chí", "Web server", "Worker"],
              "rows": [
                ["Cách hoạt động", "Nhận request HTTP, thường đứng sau load balancer", "Lấy việc từ một SQS queue để xử lý nền"],
                ["Thường dùng cho", "Website, API", "Việc chạy lâu: gửi email, xử lý ảnh"]
              ]
            }
          ]
        }
      ]
    },
    {
      "title": "Deployment",
      "items": [
        {
          "label": "Deployment policy",
          "text": "Cách Beanstalk <b>đưa phiên bản code mới lên các instance</b> của environment. Các policy khác nhau ở sự đánh đổi giữa tốc độ, chi phí và mức độ an toàn.",
          "children": [
            {
              "label": "All at once",
              "text": "Cập nhật <b>mọi instance cùng lúc</b>. Nhanh nhất, nhưng <b>có downtime</b> (thời gian ứng dụng ngừng phục vụ). Thường dùng cho môi trường dev/test."
            },
            {
              "label": "Rolling",
              "text": "Cập nhật <b>lần lượt từng nhóm instance</b> (batch). Không thêm chi phí, nhưng thiếu công suất trong lúc deploy vì nhóm đang cập nhật không phục vụ được. Dùng cho production chấp nhận giảm công suất tạm thời."
            },
            {
              "label": "Rolling with additional batch",
              "text": "<b>Thêm một nhóm instance mới trước</b>, rồi mới cập nhật lần lượt như Rolling, nên công suất luôn được giữ đủ. Tốn thêm một chút chi phí và lâu hơn. Dùng cho production phải giữ đủ công suất."
            },
            {
              "label": "Immutable",
              "text": "Tạo <b>một bộ instance mới trong ASG riêng</b>; khi bộ mới khỏe mới thay bộ cũ. Nếu lỗi thì chỉ cần xóa bộ mới, nên rollback (quay về bản cũ) nhanh và an toàn. Tạm thời tốn gấp đôi số instance."
            },
            {
              "label": "Traffic splitting",
              "text": "Đưa <b>một phần trăm traffic</b> sang phiên bản mới để thử trước, tức canary test (thử bản mới trên một phần nhỏ người dùng). Cần có <b>ALB</b>."
            },
            {
              "type": "table",
              "label": "So sánh các deployment policy",
              "columns": ["Policy", "Cách hoạt động", "Thường dùng cho", "Đặc điểm"],
              "rows": [
                ["All at once", "Cập nhật mọi instance cùng lúc.", "Dev/test.", "Nhanh nhất, nhưng <b>có downtime</b>."],
                ["Rolling", "Cập nhật từng nhóm instance.", "Production chấp nhận giảm công suất tạm thời.", "Không thêm chi phí, nhưng thiếu công suất trong lúc deploy."],
                ["Rolling with additional batch", "Thêm một nhóm instance mới trước rồi mới cập nhật lần lượt.", "Production phải giữ đủ công suất.", "Tốn thêm một chút chi phí, lâu hơn."],
                ["Immutable", "Tạo bộ instance mới trong ASG riêng, khỏe mới thay bộ cũ.", "Cần rollback nhanh và an toàn.", "Lỗi thì chỉ cần xóa bộ mới. Tạm thời tốn gấp đôi instance."],
                ["Traffic splitting", "Đưa một phần trăm traffic sang phiên bản mới để thử.", "Canary test.", "Cần có ALB."]
              ]
            }
          ]
        }
      ]
    },
    {
      "title": "Database và AMI",
      "items": [
        {
          "label": "Database của environment",
          "text": "Database RDS mà ứng dụng trên Beanstalk dùng có thể được tạo ở hai chỗ: bên trong environment hoặc bên ngoài environment.",
          "children": [
            {
              "label": "RDS tạo bên trong environment",
              "text": "RDS do Beanstalk tạo như một phần của environment. Nó bị <b>gắn với vòng đời của environment</b>: xóa environment có thể mất luôn database."
            },
            {
              "label": "RDS tạo bên ngoài environment",
              "text": "RDS do bạn tạo riêng, ứng dụng chỉ kết nối tới. Database không phụ thuộc vào vòng đời của environment, nên đây là cách <b>nên dùng</b>."
            }
          ]
        },
        {
          "label": "Custom AMI",
          "text": "<b>AMI</b> (Amazon Machine Image, bản mẫu ổ đĩa dùng để khởi tạo EC2) <b>do bạn tự tạo</b>, mà Beanstalk cho dùng thay AMI chuẩn của platform.",
          "list": [
            "Thường là <b>Golden AMI</b> (AMI đã cài sẵn phần mềm, thư viện, agent) để instance mới sẵn sàng nhanh hơn; phần cấu hình động để cho <b>EC2 User Data</b> (script chạy lúc boot). Chi tiết hai khái niệm này ở <a href=\"#ec2\">EC2</a>."
          ]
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
