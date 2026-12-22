// X-Ray, Managed Grafana & Prometheus — AWS X-Ray / Amazon Managed Grafana / Amazon Managed Service for Prometheus. Schema: xem data/README.md
SAA.add("service", {
  "id": "xray",
  "name": "X-Ray, Grafana & Prometheus",
  "fullName": "AWS X-Ray / Amazon Managed Grafana / Amazon Managed Service for Prometheus",
  "priority": 1,
  "summary": "Nhóm dịch vụ observability (quan sát hệ thống) bổ sung cho CloudWatch: X-Ray theo dõi một request đi qua nhiều service để tìm chỗ chậm hoặc lỗi; Managed Prometheus và Managed Grafana là bản được AWS quản lý của hai công cụ giám sát mã nguồn mở phổ biến.",
  "sections": [
    {
      "title": "Tracing phân tán",
      "items": [
        {
          "label": "Distributed tracing",
          "text": "Kỹ thuật <b>theo dõi một request trên suốt đường đi qua nhiều service</b> (API Gateway → Lambda → DynamoDB...), ghi lại thời gian và lỗi ở từng bước.",
          "list": [
            "Cần thiết với microservices: log của từng service riêng lẻ không cho thấy request bị chậm ở bước nào."
          ]
        },
        {
          "label": "X-Ray",
          "text": "Dịch vụ <b>distributed tracing</b> của AWS: thu thập trace từ ứng dụng, vẽ service map và chỉ ra service nào gây độ trễ hoặc lỗi.",
          "list": [
            "Ứng dụng gửi dữ liệu qua <b>X-Ray SDK</b> hoặc ADOT (AWS Distro for OpenTelemetry, bộ thu thập theo chuẩn mở OpenTelemetry), thông qua <b>X-Ray daemon</b> (tiến trình nhận và chuyển trace lên X-Ray).",
            "<b>Lambda</b> và <b>API Gateway</b>: chỉ cần bật tracing (Lambda gọi là <b>Active tracing</b>), không phải chạy daemon.",
            "<b>EC2</b>: cài daemon lên instance. <b>ECS/EKS</b>: chạy daemon dạng <b>sidecar</b> (container chạy kèm container ứng dụng).",
            "Execution role hoặc instance role cần quyền ghi lên X-Ray (ví dụ policy AWSXRayDaemonWriteAccess)."
          ],
          "children": [
            {
              "label": "Trace",
              "text": "Toàn bộ <b>hành trình của một request</b>, được nối lại bằng một trace ID truyền qua các service."
            },
            {
              "label": "Segment và subsegment",
              "text": "<b>Segment</b> là phần việc một service làm cho request. <b>Subsegment</b> là chi tiết bên trong segment, ví dụ một lời gọi xuống DynamoDB hay một HTTP API bên ngoài."
            },
            {
              "label": "Service map",
              "text": "<b>Sơ đồ tự sinh</b> từ trace, cho thấy các service gọi nhau thế nào, kèm độ trễ trung bình và tỷ lệ lỗi của từng service."
            },
            {
              "label": "Sampling",
              "text": "Cơ chế <b>chỉ ghi trace cho một phần request</b> để giảm chi phí và overhead. Mặc định: request đầu tiên mỗi giây và 5% số request còn lại."
            },
            {
              "label": "Annotation",
              "text": "Cặp key-value bạn gắn vào trace (ví dụ user_id, game_id) và <b>được index</b>, nên dùng để lọc và tìm trace. Metadata cũng là key-value nhưng không được index."
            }
          ]
        }
      ]
    },
    {
      "title": "Giám sát theo chuẩn mã nguồn mở",
      "items": [
        {
          "label": "Amazon Managed Service for Prometheus",
          "text": "Dịch vụ <b>Prometheus được AWS quản lý</b>. Prometheus là hệ thống mã nguồn mở thu thập và lưu metric, rất phổ biến trong môi trường Kubernetes.",
          "list": [
            "Dùng cùng ngôn ngữ truy vấn <b>PromQL</b> và cách thu thập metric như Prometheus tự cài, nên chuyển sang không phải sửa ứng dụng.",
            "Tự scale và lưu trữ, bạn không phải vận hành server Prometheus. Thường lấy metric từ EKS, ECS hoặc on-premises."
          ]
        },
        {
          "label": "Amazon Managed Grafana",
          "text": "Dịch vụ <b>Grafana được AWS quản lý</b>. Grafana là công cụ mã nguồn mở dựng dashboard từ nhiều nguồn dữ liệu.",
          "list": [
            "Kết nối sẵn tới CloudWatch, Managed Prometheus, X-Ray, OpenSearch, Athena, Redshift và cả nguồn ngoài AWS.",
            "Người dùng đăng nhập qua <b>IAM Identity Center</b> hoặc SAML (chuẩn đăng nhập một lần với hệ thống danh tính của công ty)."
          ]
        },
        {
          "type": "table",
          "label": "So sánh các dịch vụ giám sát",
          "columns": ["Dịch vụ", "Làm gì", "Chọn khi"],
          "rows": [
            ["CloudWatch", "Metric, log, alarm, dashboard của tài nguyên AWS.", "Mặc định cho giám sát trên AWS."],
            ["X-Ray", "Trace một request qua nhiều service.", "Cần tìm service gây chậm hoặc lỗi trong microservices."],
            ["Managed Prometheus", "Lưu và truy vấn metric theo chuẩn Prometheus.", "Đã dùng Prometheus (thường với Kubernetes) và muốn bỏ việc tự vận hành."],
            ["Managed Grafana", "Dashboard gộp nhiều nguồn dữ liệu.", "Đã quen Grafana hoặc cần một dashboard chung cho nhiều nguồn."]
          ]
        }
      ]
    }
  ],
  "tips": [
    {
      "q": "Ứng dụng microservices bị chậm, cần biết service nào gây độ trễ",
      "a": "<b>X-Ray</b> (trace và service map). Loại CloudWatch Logs (log từng service riêng lẻ, khó nối thành một request), CloudTrail (ghi API call tới AWS, không phải request của ứng dụng)."
    },
    {
      "q": "Cần trace các request đi qua API Gateway và Lambda",
      "a": "Bật <b>X-Ray tracing</b> trên API Gateway stage và <b>Active tracing</b> trên Lambda, cấp quyền ghi X-Ray cho execution role."
    },
    {
      "q": "Lọc trace theo user hoặc mã đơn hàng",
      "a": "Gắn <b>annotation</b> (được index). Metadata không dùng để lọc được."
    },
    {
      "q": "Đang tự chạy Prometheus trên Kubernetes, muốn bớt công vận hành mà không đổi cách thu thập metric",
      "a": "<b>Amazon Managed Service for Prometheus</b>, thường kèm <b>Amazon Managed Grafana</b> để xem dashboard."
    }
  ],
  "compare": [
    {
      "name": "CloudWatch",
      "diff": "Metric, log và alarm của từng tài nguyên. X-Ray nối các bước của <b>một request</b> qua nhiều service."
    },
    {
      "name": "CloudTrail",
      "diff": "Ghi lại API call tới AWS (ai làm gì với tài nguyên). X-Ray theo dõi request của ứng dụng."
    }
  ]
});
