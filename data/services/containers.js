// ECS / EKS / Fargate — Elastic Container Service / Elastic Kubernetes Service / AWS Fargate. Schema: xem data/README.md
SAA.add("service", {
  "id": "containers",
  "name": "ECS / EKS / Fargate",
  "fullName": "Elastic Container Service / Elastic Kubernetes Service / AWS Fargate",
  "priority": 2,
  "summary": "Các dịch vụ chạy container. ECS là orchestrator riêng của AWS, EKS là Kubernetes managed, Fargate là chế độ chạy không cần server.",
  "sections": [
    {
      "title": "Chọn orchestrator và nơi chạy container",
      "items": [
        {
          "type": "table",
          "label": "Chọn orchestrator",
          "note": "Orchestrator quyết định container chạy ở đâu, chạy bao nhiêu bản, và thay bản bị lỗi.",
          "columns": ["Dịch vụ", "Cách hoạt động", "Dùng khi", "Phân biệt"],
          "rows": [
            ["ECS", "Orchestrator riêng của AWS, tích hợp sâu với ALB, IAM, CloudWatch.", "Muốn đơn giản, ít vận hành, chỉ chạy trên AWS.", "Không phí cho control plane, nhưng cấu hình không mang sang nền tảng khác được. Không chạy Kubernetes manifest: chuyển app Kubernetes sang ECS phải viết lại thành task definition."],
            ["EKS", "Kubernetes được AWS quản lý control plane.", "Đã dùng Kubernetes, hoặc cần chạy được cả ở nơi khác.", "Phức tạp hơn và có phí theo giờ cho mỗi cluster."]
          ]
        },
        {
          "type": "table",
          "label": "Nơi chạy container",
          "note": "Áp dụng cho cả ECS và EKS.",
          "columns": ["Kiểu", "Cách hoạt động", "Dùng khi", "Phân biệt"],
          "rows": [
            ["EC2", "Container chạy trên các EC2 trong account của bạn.", "Cần GPU, kiểm soát hệ điều hành, hoặc tải lớn và đều để tận dụng RI/Spot.", "Bạn tự patch và scale EC2. Trả tiền theo EC2, kể cả khi còn trống."],
            ["Fargate", "Khai báo CPU/RAM cho từng task, AWS lo máy chủ.", "Muốn ít vận hành nhất, tải không đều.", "Trả tiền theo CPU/RAM của task. Không truy cập được máy chủ bên dưới. Không hỗ trợ <b>GPU</b>; trên EKS không chạy được <b>DaemonSet</b>."]
          ]
        },
        {
          "label": "EKS managed node groups",
          "text": "vẫn là EC2 chạy trong account của bạn; AWS chỉ tự động hóa việc tạo và cập nhật node. Không phải serverless; muốn không quản lý node thì dùng Fargate. EKS với self-managed node thì phải tự patch node."
        },
        {
          "label": "Kubernetes ngoài Region",
          "list": [
            "<b>EKS on Outposts</b> chạy EKS ngay trong data center, dùng chung API/IAM của AWS, dữ liệu ở lại on-prem.",
            "<b>EKS Anywhere</b> chạy trên phần cứng của bạn, bạn tự lo hạ tầng nên vận hành nhiều hơn."
          ]
        }
      ]
    },
    {
      "title": "Thành phần ECS và lưu trữ",
      "items": [
        {
          "type": "table",
          "label": "Khái niệm ECS",
          "columns": ["Khái niệm", "Là gì", "Ghi nhớ"],
          "rows": [
            ["Task definition", "Bản mô tả dạng JSON: image nào, bao nhiêu CPU/RAM, port, biến môi trường, IAM role.", "Giống khuôn mẫu, tương tự Launch Template của EC2."],
            ["Task", "Một lần chạy của task definition, gồm một hoặc nhiều container.", "Hợp với việc chạy xong rồi dừng (batch)."],
            ["Service", "Giữ cho luôn có đủ N task chạy, tự thay task lỗi, gắn với load balancer và auto scaling.", "Hợp với web/API chạy liên tục, tương tự ASG của EC2."],
            ["Cluster", "Nhóm logic chứa các task và service.", "Có thể chạy trên EC2, Fargate hoặc cả hai."]
          ]
        },
        {"label": "ECR", "text": "registry lưu Docker image."},
        {
          "label": "Lưu trữ cho container",
          "list": [
            "Lưu trữ dùng chung giữa các task: gắn <b>EFS</b> (khai báo volume trong task definition). Container trên Fargate cần <b>persistent storage</b> → EFS.",
            "Fargate cũng gắn được EBS, nhưng volume theo vòng đời task và không dùng chung giữa các task.",
            "S3 là object storage, không khai báo làm volume trong task definition được."
          ]
        }
      ]
    },
    {
      "title": "Quyền IAM cho container",
      "items": [
        {
          "type": "table",
          "label": "Task Role vs Task Execution Role (ECS)",
          "columns": ["Role", "Cấp quyền cho", "Ví dụ"],
          "rows": [
            ["Task Role", "<b>code trong container</b>", "Đọc S3, ghi DynamoDB."],
            ["Task Execution Role", "<b>ECS</b> khi khởi động task", "Pull image từ ECR, ghi log, lấy secret để đưa vào container."]
          ]
        },
        {
          "label": "IRSA (IAM Roles for Service Accounts)",
          "list": [
            "Cách cấp quyền AWS theo từng Pod trên EKS, tương đương Task Role của ECS. Gán IAM role cho Kubernetes service account (qua OIDC provider của cluster); Pod dùng service account nào thì có quyền của role đó.",
            "<b>EKS Pod Identity</b> là cách mới hơn với cùng mục đích.",
            "Gắn policy vào instance profile của worker node thì <b>mọi Pod trên node</b> đều có quyền đó, vi phạm least privilege.",
            "Kubernetes RBAC chỉ kiểm soát quyền gọi Kubernetes API, không kiểm soát quyền vào S3/DynamoDB."
          ]
        }
      ]
    },
    {
      "title": "Scaling",
      "items": [
        {
          "label": "ECS Service Auto Scaling",
          "list": [
            "Dùng Application Auto Scaling: target tracking hoặc step scaling theo metric <b>của service</b>: ECSServiceAverageCPUUtilization, ECSServiceAverageMemoryUtilization, ALBRequestCountPerTarget. Khi vượt ngưỡng, service tăng <b>desired count</b> (số task).",
            "Với launch type EC2, dùng thêm <b>Capacity Provider</b> (cluster auto scaling) để thêm EC2 cho cluster.",
            "ALB và target group không có metric CPU utilization; metric CPU dùng để scale số task là của ECS service."
          ]
        },
        {
          "label": "Scale trên EKS có 2 tầng",
          "list": [
            "<b>HPA</b> (Horizontal Pod Autoscaler) chỉ tăng số Pod; node hết tài nguyên thì Pod mới bị <b>Pending</b>.",
            "Muốn tự thêm/bớt EC2 node cần <b>Kubernetes Cluster Autoscaler</b> (chỉnh desired capacity của ASG node group khi có Pod pending, bỏ node thừa khi scale in) hoặc <b>Karpenter</b> (tự launch node phù hợp).",
            "CloudWatch alarm theo CPU trên ASG của node group không thấy Pod Pending, nên không thêm node đúng lúc."
          ]
        }
      ]
    },
    {
      "title": "Lựa chọn khác: App Runner, AWS Batch",
      "items": [
        {
          "label": "App Runner",
          "text": "chạy web service/API từ container image hoặc source code, ít cấu hình nhất (tự lo load balancing, scaling, HTTPS). Không được S3 trigger trực tiếp và luôn giữ instance sẵn, nên không hợp cho job nền ngắn theo sự kiện (dùng Lambda)."
        },
        {
          "label": "AWS Batch",
          "text": "chạy batch job có job queue, job dependency và compute environment (EC2, Spot hoặc Fargate); hợp cho tính toán batch quy mô lớn. Cron script đơn giản thì dùng EventBridge Scheduler + ECS task trên Fargate, ít công setup hơn."
        }
      ]
    }
  ],
  "tips": [
    {"q": "Chạy container mà không muốn quản lý server", "a": "<b>Fargate</b>."},
    {"q": "Đang dùng Kubernetes on-premises, chuyển lên AWS", "a": "<b>EKS</b>."},
    {
      "q": "Kubernetes on-premises, ít sửa code <b>và</b> ít vận hành nhất",
      "a": "<b>EKS + Fargate</b>. Loại ECS, EKS/ECS trên EC2."
    },
    {
      "q": "Kubernetes managed nhưng dữ liệu phải nằm trong data center",
      "a": "<b>EKS on Outposts</b>."
    },
    {"q": "Các task ECS cần chia sẻ file", "a": "<b>EFS</b>."},
    {
      "q": "Container cần persistent storage, fully managed",
      "a": "<b>ECS on Fargate + EFS</b>. Loại EKS managed node groups + EBS, S3, Lambda /tmp."
    },
    {"q": "Container ECS bị từ chối truy cập S3", "a": "sửa <b>Task Role</b>."},
    {"q": "ECS task không pull được image từ ECR", "a": "<b>Task Execution Role</b>."},
    {
      "q": "Pod EKS cần quyền AWS khác nhau (least privilege)",
      "a": "service account riêng + <b>IRSA</b> hoặc <b>EKS Pod Identity</b>. Loại gắn policy vào instance profile của node."
    },
    {
      "q": "ECS service cần scale theo CPU",
      "a": "<b>Service Auto Scaling</b> theo CPU utilization của ECS service. Loại metric CPU của ALB/target group."
    },
    {
      "q": "EKS dùng HPA, Pod Pending vì node đã đầy, ít vận hành nhất",
      "a": "<b>Cluster Autoscaler</b> hoặc <b>Karpenter</b>. Loại CloudWatch alarm CPU trên ASG, Lambda + eksctl tự viết, chuyển sang Fargate."
    }
  ],
  "compare": [
    {
      "name": "Lambda",
      "diff": "Hàm ngắn hạn theo sự kiện, tối đa 15 phút. Container phù hợp service chạy liên tục."
    }
  ]
});
